/**
 * Three.js 3D İnteraktif Bitki ve Hayvan Hücresi Motoru
 * - iPad Safari / WebGL2 uyumlu, 60fps akıcı 3D kesit modeller
 * - Organele tıklama (Raycasting) + yumuşak kamera odaklanma (smooth lerp)
 * - 3D'den 2D'ye gerçek zamanlı yansıtılan organel etiketleri
 * - 3D biyolojik süreç simülasyonu (CatmullRomCurve3 boyunca akan parçacıklar)
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class Cell3DScene {
  constructor(container, labelLayer, callbacks = {}) {
    this.container = container;
    this.labelLayer = labelLayer;
    this.callbacks = callbacks;

    this.cellType = 'animal';
    this.selectedId = null;
    this.showLabels = true;
    this.autoRotate = false;
    this.isDark = false;

    this.organelleGroups = new Map(); // id -> THREE.Group
    this.organelleAnchors = new Map(); // id -> { localPos: Vector3, label: string, camOffset: Vector3 }
    this.pickableMeshes = [];
    this.animatedItems = [];
    this.simObjects = [];

    this.cameraTargetPos = null;
    this.controlsTargetPos = null;
    this.isLerpingCamera = false;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this.clock = new THREE.Clock();

    this._initScene();
    this._bindEvents();
    this._animate();
  }

  _initScene() {
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 120);
    this.camera.position.set(0, 5.2, 13.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true // PNG ekran görüntüsü alabilmek için
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 24;
    this.controls.maxPolarAngle = Math.PI * 0.88;
    this.controls.enablePan = true;

    // Cancel camera lerp when user manually drags
    this.controls.addEventListener('start', () => {
      this.isLerpingCamera = false;
    });

    // Studio biological lighting
    const hemi = new THREE.HemisphereLight(0xfffdf8, 0x89a8b2, 1.15);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.5);
    keyLight.position.set(9, 14, 11);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa5d8ff, 0.75);
    rimLight.position.set(-10, 6, -9);
    this.scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffe6cc, 0.5, 30);
    fillLight.position.set(0, -6, 8);
    this.scene.add(fillLight);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.simGroup = new THREE.Group();
    this.scene.add(this.simGroup);
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    dom.addEventListener('pointerup', (e) => {
      // Ignore if it was a drag/orbit or Apple Pencil draw
      if (e.pointerType === 'pen') return;
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 8) return;

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.pickableMeshes, false);
      if (hits.length > 0) {
        // Prefer inner organelles over outer membrane/wall unless membrane was directly clicked
        let chosen = hits.find(
          (h) =>
            h.object.userData.organelleId &&
            h.object.userData.organelleId !== 'hucre-zari' &&
            h.object.userData.organelleId !== 'hucre-ceperi' &&
            h.object.userData.organelleId !== 'sitoplazma'
        );
        if (!chosen) chosen = hits[0];
        const id = chosen.object.userData.organelleId;
        if (id && this.callbacks.onSelectOrganelle) {
          this.callbacks.onSelectOrganelle(id);
        }
      }
    });

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setControlsEnabled(enabled) {
    this.controls.enabled = enabled;
  }

  setAutoRotate(enabled) {
    this.autoRotate = enabled;
    this.controls.autoRotate = enabled;
    this.controls.autoRotateSpeed = 1.2;
  }

  setShowLabels(show) {
    this.showLabels = show;
    if (this.labelLayer) {
      this.labelLayer.style.display = show ? 'block' : 'none';
    }
  }

  setDark(dark) {
    this.isDark = dark;
  }

  _clearRoot() {
    while (this.rootGroup.children.length > 0) {
      const child = this.rootGroup.children[0];
      this.rootGroup.remove(child);
    }
    this.organelleGroups.clear();
    this.organelleAnchors.clear();
    this.pickableMeshes = [];
    this.animatedItems = [];
    this.clearSimulation();
    if (this.labelLayer) this.labelLayer.innerHTML = '';
  }

  _registerOrganelle(id, label, group, anchorPos, camOffset) {
    this.organelleGroups.set(id, group);
    this.organelleAnchors.set(id, {
      localPos: anchorPos.clone(),
      label,
      camOffset: camOffset.clone()
    });
    group.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.organelleId = id;
        this.pickableMeshes.push(obj);
      }
    });
    this.rootGroup.add(group);
  }

  loadCell(type) {
    this.cellType = type;
    this.selectedId = null;
    this._clearRoot();

    if (type === 'animal') {
      this._buildAnimalCell();
    } else {
      this._buildPlantCell();
    }

    this._createLabelElements();
    this.resetCamera(false);
  }

  // =========================================================================
  // 3D HAYVAN HÜCRESİ
  // =========================================================================
  _buildAnimalCell() {
    // 1. HÜCRE ZARI (Yarı kesit şeffaf küre kabuğu)
    const membraneGroup = new THREE.Group();
    // Bottom/back cutaway hemisphere (phiLength open on front-top for clear interior view)
    const outerGeo = new THREE.SphereGeometry(5.1, 48, 36, 0, Math.PI * 2, Math.PI * 0.28, Math.PI * 0.72);
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: 0x2b7a78,
      roughness: 0.25,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    outerMesh.scale.set(1.06, 0.88, 1.0);
    membraneGroup.add(outerMesh);

    // Cutaway rim ring (fosfolipit çift tabaka kenarı)
    const rimRadius = 5.1 * Math.sin(Math.PI * 0.28);
    const rimY = 5.1 * Math.cos(Math.PI * 0.28) * 0.88;
    const rimGeo = new THREE.TorusGeometry(rimRadius, 0.12, 16, 64);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x2b7a78,
      roughness: 0.35,
      metalness: 0.1
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.scale.set(1.06, 1.0, 1.0);
    rimMesh.position.y = rimY;
    membraneGroup.add(rimMesh);

    // Inner cytoplasm floor gel
    const gelGeo = new THREE.SphereGeometry(4.92, 40, 28, 0, Math.PI * 2, Math.PI * 0.34, Math.PI * 0.66);
    const gelMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7e7c8,
      roughness: 0.6,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const gelMesh = new THREE.Mesh(gelGeo, gelMat);
    gelMesh.scale.set(1.05, 0.86, 0.99);
    membraneGroup.add(gelMesh);

    this._registerOrganelle(
      'hucre-zari',
      'Hücre Zarı',
      membraneGroup,
      new THREE.Vector3(-4.5, 1.4, 2.2),
      new THREE.Vector3(0, 5.2, 13.5)
    );

    // 2. SİTOPLAZMA & HÜCRE İSKELETİ
    const cytoGroup = this._createCytoskeleton(4.2, 0x5c9ead);
    this._registerOrganelle(
      'sitoplazma',
      'Sitoplazma',
      cytoGroup,
      new THREE.Vector3(-1.4, -2.5, 2.8),
      new THREE.Vector3(-3, 2, 10.5)
    );

    // 3. ÇEKİRDEK (Merkezde, kesitli çift zar + çekirdekçik + kromatin)
    const nucGroup = this._createNucleus(1.48);
    nucGroup.position.set(0, 0.15, -0.2);
    this._registerOrganelle(
      'cekirdek',
      'Çekirdek',
      nucGroup,
      new THREE.Vector3(0, 1.7, -0.2),
      new THREE.Vector3(2.2, 3.0, 6.2)
    );

    // 4. ENDOPLAZMİK RETİKULUM (Çekirdek çevresinde kıvrımlı katmanlar)
    const erGroup = this._createER();
    erGroup.position.set(-1.35, -0.1, 0.35);
    this._registerOrganelle(
      'endoplazmik-retikulum',
      'Endoplazmik Retikulum',
      erGroup,
      new THREE.Vector3(-2.35, 0.85, 0.85),
      new THREE.Vector3(-5.2, 3.2, 6.2)
    );

    // 5. RİBOZOMLAR (ER üstünde + serbest polizom)
    const riboGroup = this._createRibosomes('animal');
    this._registerOrganelle(
      'ribozom',
      'Ribozom',
      riboGroup,
      new THREE.Vector3(-1.55, 1.65, 1.35),
      new THREE.Vector3(-3.2, 3.6, 5.8)
    );

    // 6. SENTROZOM (İki dik sentriyol + iğ iplikleri)
    const centroGroup = this._createCentrosome();
    centroGroup.position.set(2.1, 1.65, -0.5);
    this._registerOrganelle(
      'sentrozom',
      'Sentrozom',
      centroGroup,
      new THREE.Vector3(2.1, 2.55, -0.5),
      new THREE.Vector3(4.8, 4.0, 5.5)
    );

    // 7. GOLGİ AYGITI
    const golgiGroup = this._createGolgi();
    golgiGroup.position.set(2.35, -0.55, 1.45);
    golgiGroup.rotation.set(0.25, -0.5, -0.15);
    this._registerOrganelle(
      'golgi',
      'Golgi Aygıtı',
      golgiGroup,
      new THREE.Vector3(2.65, 0.45, 1.65),
      new THREE.Vector3(5.8, 2.2, 6.4)
    );

    // 8. MİTOKONDRİ (2 adet, kristalı kesit)
    const mitoGroup = new THREE.Group();
    const m1 = this._createMitochondrion();
    m1.position.set(-2.65, -1.1, 1.65);
    m1.rotation.set(0.3, 0.65, 0.35);
    mitoGroup.add(m1);

    const m2 = this._createMitochondrion();
    m2.position.set(2.4, -1.65, -1.35);
    m2.rotation.set(-0.2, -0.7, -0.3);
    m2.scale.setScalar(0.86);
    mitoGroup.add(m2);

    this._registerOrganelle(
      'mitokondri',
      'Mitokondri',
      mitoGroup,
      new THREE.Vector3(-2.65, -0.35, 1.75),
      new THREE.Vector3(-5.8, 1.8, 6.4)
    );

    // 9. LİZOZOM
    const lysoGroup = new THREE.Group();
    const l1 = this._createLysosome(0.62);
    l1.position.set(0.95, -1.95, 2.25);
    lysoGroup.add(l1);

    const l2 = this._createLysosome(0.45);
    l2.position.set(2.35, -2.05, 0.85);
    lysoGroup.add(l2);

    this._registerOrganelle(
      'lizozom',
      'Lizozom',
      lysoGroup,
      new THREE.Vector3(0.95, -1.25, 2.35),
      new THREE.Vector3(2.5, 0.8, 6.8)
    );

    // 10. KOFUL (Küçük ve çok sayıda)
    const vacGroup = new THREE.Group();
    [
      { pos: [-1.45, -1.85, 2.35], r: 0.56 },
      { pos: [3.15, 0.55, -0.25], r: 0.42 },
      { pos: [-3.1, 0.35, -1.2], r: 0.38 }
    ].forEach(({ pos, r }) => {
      const v = this._createSmallVacuole(r);
      v.position.set(...pos);
      vacGroup.add(v);
    });
    this._registerOrganelle(
      'koful',
      'Koful',
      vacGroup,
      new THREE.Vector3(-1.45, -1.15, 2.45),
      new THREE.Vector3(-3.2, 0.8, 6.8)
    );

    // 11. PEROKSİZOM
    const peroxGroup = new THREE.Group();
    const p1 = this._createPeroxisome(0.48);
    p1.position.set(2.85, 0.7, 1.35);
    peroxGroup.add(p1);

    const p2 = this._createPeroxisome(0.38);
    p2.position.set(-0.2, -2.35, -1.6);
    peroxGroup.add(p2);

    this._registerOrganelle(
      'peroksizom',
      'Peroksizom',
      peroxGroup,
      new THREE.Vector3(2.85, 1.35, 1.35),
      new THREE.Vector3(5.6, 2.8, 5.5)
    );
  }

  // =========================================================================
  // 3D BİTKİ HÜCRESİ
  // =========================================================================
  _buildPlantCell() {
    // 1. HÜCRE ÇEPERİ (Köşeli altıgen 3D selüloz duvar — üstten kesitli açık kasa)
    const wallGroup = new THREE.Group();
    const hexOuter = this._createHexShape(5.5);
    const hexHole = this._createHexShape(4.92);
    hexOuter.holes.push(hexHole);

    const wallGeo = new THREE.ExtrudeGeometry(hexOuter, {
      depth: 2.8,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 3
    });
    wallGeo.rotateX(Math.PI / 2);
    wallGeo.translate(0, 0.45, 0);

    const wallMat = new THREE.MeshPhysicalMaterial({
      color: 0x357a40,
      roughness: 0.42,
      metalness: 0.04,
      transparent: true,
      opacity: 0.58
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallGroup.add(wallMesh);

    // Bottom wall floor
    const floorShape = this._createHexShape(5.45);
    const floorGeo = new THREE.ExtrudeGeometry(floorShape, { depth: 0.28, bevelEnabled: false });
    floorGeo.rotateX(Math.PI / 2);
    floorGeo.translate(0, -2.35, 0);
    const floorMesh = new THREE.Mesh(
      floorGeo,
      new THREE.MeshStandardMaterial({ color: 0x2c6635, roughness: 0.55, transparent: true, opacity: 0.65 })
    );
    wallGroup.add(floorMesh);

    this._registerOrganelle(
      'hucre-ceperi',
      'Hücre Çeperi',
      wallGroup,
      new THREE.Vector3(-4.8, 0.85, 2.0),
      new THREE.Vector3(0, 7.6, 13.8)
    );

    // 2. HÜCRE ZARI (Çeperin hemen içinde ince zar)
    const memGroup = new THREE.Group();
    const memOuter = this._createHexShape(4.85);
    const memHole = this._createHexShape(4.65);
    memOuter.holes.push(memHole);
    const memGeo = new THREE.ExtrudeGeometry(memOuter, { depth: 2.6, bevelEnabled: false });
    memGeo.rotateX(Math.PI / 2);
    memGeo.translate(0, 0.35, 0);
    const memMesh = new THREE.Mesh(
      memGeo,
      new THREE.MeshPhysicalMaterial({ color: 0x2b7a78, roughness: 0.25, transparent: true, opacity: 0.48 })
    );
    memGroup.add(memMesh);

    // Cytoplasm translucent base
    const cytoBaseGeo = new THREE.ExtrudeGeometry(this._createHexShape(4.62), { depth: 2.3, bevelEnabled: false });
    cytoBaseGeo.rotateX(Math.PI / 2);
    cytoBaseGeo.translate(0, 0.1, 0);
    const cytoBase = new THREE.Mesh(
      cytoBaseGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xdff2be,
        roughness: 0.5,
        transparent: true,
        opacity: 0.22,
        depthWrite: false
      })
    );
    memGroup.add(cytoBase);

    this._registerOrganelle(
      'hucre-zari',
      'Hücre Zarı',
      memGroup,
      new THREE.Vector3(-3.9, 1.25, 2.7),
      new THREE.Vector3(-6.2, 4.5, 11.5)
    );

    // 3. SİTOPLAZMA
    const cytoGroup = this._createCytoskeleton(3.9, 0x5c9ead);
    this._registerOrganelle(
      'sitoplazma',
      'Sitoplazma',
      cytoGroup,
      new THREE.Vector3(-1.9, -2.0, 2.8),
      new THREE.Vector3(-3.5, 3.0, 10.5)
    );

    // 4. MERKEZİ KOFUL (Büyük, turgorlu, şeffaf mavi kütle)
    const vacGroup = new THREE.Group();
    const vGeo = new THREE.SphereGeometry(2.15, 40, 32);
    const vMat = new THREE.MeshPhysicalMaterial({
      color: 0x66c4dc,
      roughness: 0.12,
      metalness: 0.0,
      transmission: 0.45,
      transparent: true,
      opacity: 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });
    const vMesh = new THREE.Mesh(vGeo, vMat);
    vMesh.scale.set(1.22, 0.78, 1.08);
    vMesh.position.set(0.75, -0.55, 0.15);
    vacGroup.add(vMesh);
    this.animatedItems.push({ type: 'breathe', mesh: vMesh, baseScale: vMesh.scale.clone() });

    this._registerOrganelle(
      'koful',
      'Merkezi Koful',
      vacGroup,
      new THREE.Vector3(0.75, 1.1, 0.15),
      new THREE.Vector3(2.8, 4.8, 9.2)
    );

    // 5. ÇEKİRDEK (Merkezi koful nedeniyle kenara itilmiş!)
    const nucGroup = this._createNucleus(1.18);
    nucGroup.position.set(-2.35, -0.35, -1.1);
    this._registerOrganelle(
      'cekirdek',
      'Çekirdek',
      nucGroup,
      new THREE.Vector3(-2.35, 1.0, -1.1),
      new THREE.Vector3(-5.2, 3.6, 5.2)
    );

    // 6. ENDOPLAZMİK RETİKULUM
    const erGroup = this._createER();
    erGroup.scale.setScalar(0.8);
    erGroup.position.set(-3.1, -0.5, 0.25);
    this._registerOrganelle(
      'endoplazmik-retikulum',
      'Endoplazmik Retikulum',
      erGroup,
      new THREE.Vector3(-3.3, 0.55, 0.55),
      new THREE.Vector3(-6.2, 3.0, 5.8)
    );

    // 7. RİBOZOMLAR
    const riboGroup = this._createRibosomes('plant');
    this._registerOrganelle(
      'ribozom',
      'Ribozom',
      riboGroup,
      new THREE.Vector3(-2.6, 0.85, 1.45),
      new THREE.Vector3(-5.0, 3.2, 6.2)
    );

    // 8. GOLGİ AYGITI
    const golgiGroup = this._createGolgi();
    golgiGroup.scale.setScalar(0.84);
    golgiGroup.position.set(-1.35, -1.25, 2.35);
    golgiGroup.rotation.set(0.2, 0.4, 0.1);
    this._registerOrganelle(
      'golgi',
      'Golgi Aygıtı',
      golgiGroup,
      new THREE.Vector3(-1.35, -0.3, 2.55),
      new THREE.Vector3(-2.8, 2.2, 7.2)
    );

    // 9. MİTOKONDRİ (Bitkide de VAR!)
    const mitoGroup = new THREE.Group();
    const m1 = this._createMitochondrion();
    m1.position.set(-2.4, -1.35, 1.5);
    m1.rotation.set(0.2, 0.5, 0.2);
    m1.scale.setScalar(0.82);
    mitoGroup.add(m1);

    const m2 = this._createMitochondrion();
    m2.position.set(1.2, -1.65, 2.65);
    m2.rotation.set(0.1, -0.3, -0.15);
    m2.scale.setScalar(0.75);
    mitoGroup.add(m2);

    this._registerOrganelle(
      'mitokondri',
      'Mitokondri',
      mitoGroup,
      new THREE.Vector3(-2.4, -0.6, 1.5),
      new THREE.Vector3(-5.2, 2.0, 6.4)
    );

    // 10. KLOROPLAST (3 adet — Grana & Tilakoit kesitli!)
    const chloroGroup = new THREE.Group();
    [
      { pos: [2.85, -0.35, -1.45], rot: [0.25, -0.45, 0.18], s: 1.0 },
      { pos: [3.2, -0.95, 1.35], rot: [0.18, 0.6, -0.12], s: 0.92 },
      { pos: [0.35, -0.55, -2.95], rot: [0.2, 0.2, 0.08], s: 0.88 }
    ].forEach(({ pos, rot, s }) => {
      const c = this._createChloroplast();
      c.position.set(...pos);
      c.rotation.set(...rot);
      c.scale.setScalar(s);
      chloroGroup.add(c);
    });

    this._registerOrganelle(
      'kloroplast',
      'Kloroplast',
      chloroGroup,
      new THREE.Vector3(2.95, 0.55, -1.35),
      new THREE.Vector3(6.4, 3.2, 4.8)
    );

    // 11. PEROKSİZOM
    const peroxGroup = new THREE.Group();
    const p1 = this._createPeroxisome(0.45);
    p1.position.set(3.45, -1.25, -0.1);
    peroxGroup.add(p1);
    this._registerOrganelle(
      'peroksizom',
      'Peroksizom',
      peroxGroup,
      new THREE.Vector3(3.45, -0.55, -0.1),
      new THREE.Vector3(6.6, 2.2, 5.2)
    );
  }

  // =========================================================================
  // ORGANEL 3D GEOMETRİ OLUŞTURUCULARI
  // =========================================================================
  _createHexShape(r) {
    const shape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }

  _createNucleus(radius) {
    const g = new THREE.Group();

    // 3/4 sphere cutaway outer envelope
    const envGeo = new THREE.SphereGeometry(radius, 36, 28, Math.PI * 0.45, Math.PI * 1.55);
    const envMat = new THREE.MeshPhysicalMaterial({
      color: 0x5664a8,
      roughness: 0.35,
      metalness: 0.08,
      side: THREE.DoubleSide
    });
    g.add(new THREE.Mesh(envGeo, envMat));

    // Inner nucleoplasm sphere (translucent)
    const innerGeo = new THREE.SphereGeometry(radius * 0.92, 28, 22);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b98db,
      roughness: 0.25,
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });
    g.add(new THREE.Mesh(innerGeo, innerMat));

    // Nucleolus (Çekirdekçik)
    const nGeo = new THREE.SphereGeometry(radius * 0.36, 24, 20);
    const nMat = new THREE.MeshStandardMaterial({
      color: 0x2e2559,
      roughness: 0.3,
      emissive: 0x1b1440,
      emissiveIntensity: 0.4
    });
    const nucleolus = new THREE.Mesh(nGeo, nMat);
    nucleolus.position.set(0.15, 0.1, 0.12);
    g.add(nucleolus);

    // Chromatin 3D coils
    const coilMat = new THREE.MeshStandardMaterial({ color: 0xdce2ff, roughness: 0.4 });
    for (let i = 0; i < 3; i++) {
      const pts = [];
      for (let t = 0; t <= 12; t++) {
        const ang = t * 0.6 + i * 2.1;
        const rad = radius * (0.52 + (t % 3) * 0.08);
        pts.push(new THREE.Vector3(Math.cos(ang) * rad, Math.sin(ang * 0.7) * rad * 0.65, Math.sin(ang) * rad));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.04, 6, false), coilMat));
    }

    // Nuclear pores on outer shell
    const poreMat = new THREE.MeshStandardMaterial({ color: 0x242c54, roughness: 0.7 });
    const poreGeo = new THREE.SphereGeometry(0.075, 8, 8);
    for (let i = 0; i < 24; i++) {
      const phi = Math.acos(-1 + (2 * i) / 24);
      const theta = Math.sqrt(24 * Math.PI) * phi;
      // Keep on visible shell part
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.cos(phi);
      const z = radius * Math.sin(phi) * Math.sin(theta);
      if (x > 0 && z > 0 && y > -0.3) continue; // cutaway opening
      const p = new THREE.Mesh(poreGeo, poreMat);
      p.position.set(x, y, z);
      g.add(p);
    }

    this.animatedItems.push({ type: 'slowSpin', mesh: g, speed: 0.08 });
    return g;
  }

  _createER() {
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x2e86ab,
      roughness: 0.35,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    // Stacked curved cisternae sheets
    for (let i = 0; i < 4; i++) {
      const r = 0.85 + i * 0.28;
      const geo = new THREE.TorusGeometry(r, 0.09, 12, 28, Math.PI * 1.15);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(Math.PI * 0.35, Math.PI * 0.5 + i * 0.14, i * 0.2);
      mesh.position.set(-i * 0.14, (i - 1.5) * 0.22, i * 0.08);
      g.add(mesh);
    }

    // Smooth ER tubules
    const smoothMat = new THREE.MeshStandardMaterial({ color: 0x4db5db, roughness: 0.3 });
    for (let i = 0; i < 3; i++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.7, -0.3 + i * 0.35, 0.3),
        new THREE.Vector3(-1.3, 0.1 + i * 0.25, 0.65),
        new THREE.Vector3(-1.6, 0.55 + i * 0.18, 0.2)
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.085, 8, false), smoothMat));
    }
    return g;
  }

  _createRibosomes(cellType) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xd95d39, roughness: 0.35 });
    const bigGeo = new THREE.SphereGeometry(0.11, 12, 10);
    const smallGeo = new THREE.SphereGeometry(0.075, 10, 8);

    const coords =
      cellType === 'animal'
        ? [
            [-1.7, 0.4, 0.9], [-1.95, 0.05, 0.8], [-1.6, -0.45, 0.95], [-1.25, -0.65, 1.1],
            [-1.55, 1.45, 1.1], [-1.3, 1.55, 1.25], [-1.05, 1.48, 1.4], [-0.8, 1.38, 1.5],
            [0.8, 1.4, 1.8], [1.1, 1.25, 1.9], [-2.2, 0.75, 0.2], [-2.05, -0.3, -0.4]
          ]
        : [
            [-3.0, 0.1, 0.6], [-2.85, -0.35, 0.9], [-2.6, 0.55, 1.2], [-2.35, 0.62, 1.35],
            [-2.1, 0.5, 1.5], [-1.85, 0.42, 1.6], [0.2, -1.1, 2.7], [0.5, -1.05, 2.85]
          ];

    coords.forEach(([x, y, z]) => {
      const rGroup = new THREE.Group();
      const b = new THREE.Mesh(bigGeo, mat);
      const s = new THREE.Mesh(smallGeo, mat);
      s.position.set(0.08, 0.09, 0.04);
      rGroup.add(b, s);
      rGroup.position.set(x, y, z);
      g.add(rGroup);
    });

    return g;
  }

  _createCentrosome() {
    const g = new THREE.Group();
    const rodMat = new THREE.MeshStandardMaterial({ color: 0xe8a838, roughness: 0.3, metalness: 0.15 });
    const rodGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.95, 8);

    const makeCentriole = () => {
      const c = new THREE.Group();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const rod = new THREE.Mesh(rodGeo, rodMat);
        rod.position.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22);
        c.add(rod);
      }
      return c;
    };

    const c1 = makeCentriole();
    c1.position.set(-0.2, 0.15, 0);
    g.add(c1);

    const c2 = makeCentriole();
    c2.rotation.z = Math.PI / 2;
    c2.position.set(0.35, -0.22, 0.2);
    g.add(c2);

    // Radiating spindle rays
    const rayMat = new THREE.MeshBasicMaterial({ color: 0xf4c462, transparent: true, opacity: 0.5 });
    const rayGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.65, 6);
    for (let i = 0; i < 8; i++) {
      const r = new THREE.Mesh(rayGeo, rayMat);
      r.rotation.set(i * 0.7, i * 1.1, i * 0.45);
      g.add(r);
    }

    this.animatedItems.push({ type: 'slowSpin', mesh: g, speed: 0.25 });
    return g;
  }

  _createGolgi() {
    const g = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xd98429, roughness: 0.32, metalness: 0.05 });

    for (let i = 0; i < 5; i++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.9 + i * 0.06, -0.35 + i * 0.22, -0.25),
        new THREE.Vector3(-0.3, -0.2 + i * 0.22, 0.15),
        new THREE.Vector3(0.35, -0.2 + i * 0.22, 0.15),
        new THREE.Vector3(0.95 - i * 0.06, -0.35 + i * 0.22, -0.25)
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.11, 10, false), mat);
      tube.scale.set(1, 0.65, 1.35);
      g.add(tube);
    }

    // Budding secretory vesicles
    const vesMat = new THREE.MeshStandardMaterial({ color: 0xf5bd4f, roughness: 0.25 });
    [
      [1.15, 0.25, 0.1, 0.18],
      [1.35, -0.15, 0.35, 0.14],
      [-1.12, 0.1, 0.2, 0.15]
    ].forEach(([x, y, z, r]) => {
      const v = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), vesMat);
      v.position.set(x, y, z);
      g.add(v);
      this.animatedItems.push({ type: 'float', mesh: v, baseY: y, phase: x * 3 });
    });

    return g;
  }

  _createMitochondrion() {
    const g = new THREE.Group();

    // Outer bean capsule (half cutaway on top to reveal cristae)
    const outerMat = new THREE.MeshPhysicalMaterial({
      color: 0xc93b4b,
      roughness: 0.3,
      metalness: 0.06,
      transparent: true,
      opacity: 0.78
    });
    const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 1.15, 12, 24), outerMat);
    outer.rotation.z = Math.PI / 2;
    g.add(outer);

    // Inner cristae folds (zigzag ribbon inside)
    const cristaPts = [];
    for (let i = -5; i <= 5; i++) {
      cristaPts.push(new THREE.Vector3(i * 0.15, i % 2 === 0 ? 0.18 : -0.18, 0.16));
    }
    const cristaCurve = new THREE.CatmullRomCurve3(cristaPts);
    const cristaMat = new THREE.MeshStandardMaterial({ color: 0xffc4ca, roughness: 0.35 });
    g.add(new THREE.Mesh(new THREE.TubeGeometry(cristaCurve, 36, 0.055, 8, false), cristaMat));

    // Glowing ATP sparks
    const atpMat = new THREE.MeshBasicMaterial({ color: 0xfff176 });
    [-0.35, 0.35].forEach((x, idx) => {
      const spark = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), atpMat);
      spark.position.set(x, 0.12, 0.25);
      g.add(spark);
      this.animatedItems.push({ type: 'pulse', mesh: spark, phase: idx * 2.1 });
    });

    return g;
  }

  _createChloroplast() {
    const g = new THREE.Group();

    // Outer biconvex green shell (translucent so grana stacks are clearly visible!)
    const shellGeo = new THREE.SphereGeometry(0.95, 28, 22);
    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x268c54,
      roughness: 0.22,
      transparent: true,
      opacity: 0.56,
      clearcoat: 0.8
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    shell.scale.set(1.22, 0.55, 0.78);
    g.add(shell);

    // Grana stacks (coin-like thylakoid discs)
    const discGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.075, 16);
    const discMat = new THREE.MeshStandardMaterial({ color: 0x166138, roughness: 0.35 });
    [
      [-0.5, 0, 0, 4],
      [0, 0, 0.08, 5],
      [0.5, 0, -0.05, 4]
    ].forEach(([x, y, z, count]) => {
      for (let i = 0; i < count; i++) {
        const d = new THREE.Mesh(discGeo, discMat);
        d.position.set(x, (i - (count - 1) / 2) * 0.095 + y, z);
        g.add(d);
      }
    });

    // Stroma lamella connecting grana
    const lam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 1.15, 8),
      new THREE.MeshStandardMaterial({ color: 0x52c484 })
    );
    lam.rotation.z = Math.PI / 2;
    g.add(lam);

    return g;
  }

  _createLysosome(r) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(r, 24, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xb5446e,
        roughness: 0.2,
        transparent: true,
        opacity: 0.76,
        clearcoat: 0.7
      })
    );
    g.add(shell);

    const granMat = new THREE.MeshStandardMaterial({ color: 0xffd6e4, emissive: 0x802044, emissiveIntensity: 0.3 });
    for (let i = 0; i < 6; i++) {
      const gr = new THREE.Mesh(new THREE.SphereGeometry(r * 0.16, 10, 8), granMat);
      gr.position.set(Math.sin(i * 1.7) * r * 0.42, Math.cos(i * 2.1) * r * 0.42, Math.sin(i * 2.7) * r * 0.42);
      g.add(gr);
    }
    return g;
  }

  _createSmallVacuole(r) {
    return new THREE.Mesh(
      new THREE.SphereGeometry(r, 24, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0x5bc0de,
        roughness: 0.12,
        transparent: true,
        opacity: 0.65,
        clearcoat: 1.0
      })
    );
  }

  _createPeroxisome(r) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(r, 22, 18),
      new THREE.MeshPhysicalMaterial({
        color: 0x7a68a6,
        roughness: 0.25,
        transparent: true,
        opacity: 0.72
      })
    );
    g.add(shell);

    // Crystalline catalase core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(r * 0.45),
      new THREE.MeshStandardMaterial({ color: 0xf1ecff, roughness: 0.2, metalness: 0.2 })
    );
    g.add(core);
    this.animatedItems.push({ type: 'slowSpin', mesh: core, speed: 0.45 });
    return g;
  }

  _createCytoskeleton(radius, color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.34 });
    const curves = [
      [[-3.2, -1.6, 1.5], [-0.8, -2.5, 2.2], [2.4, -1.8, 1.4]],
      [[-2.8, -0.8, -2.2], [0.2, -2.2, -1.5], [2.9, -1.1, -1.8]],
      [[-2.4, -1.9, 0.2], [0.0, -2.7, 0.4], [2.2, -1.4, 2.4]]
    ];
    curves.forEach((pts) => {
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.032, 6, false), mat));
    });
    return g;
  }

  // =========================================================================
  // SEÇİM, KAMERA ODAKLANMA VE ETİKETLER
  // =========================================================================
  selectOrganelle(id, focusCamera = true) {
    this.selectedId = id;

    // Highlight selected organelle, softly dim others
    this.organelleGroups.forEach((group, key) => {
      const isSelected = key === id;
      group.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const m = obj.material;
        if (m.emissive) {
          if (isSelected) {
            m.emissive.setHex(0x3a6b7c);
            m.emissiveIntensity = 0.45;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        }
      });
    });

    // Update label active state
    if (this.labelLayer) {
      this.labelLayer.querySelectorAll('.label-3d').forEach((el) => {
        el.classList.toggle('is-active', el.dataset.organelle === id);
      });
    }

    if (focusCamera && id && this.organelleAnchors.has(id)) {
      const anchor = this.organelleAnchors.get(id);
      this.controlsTargetPos = anchor.localPos.clone();
      this.cameraTargetPos = anchor.camOffset.clone();
      this.isLerpingCamera = true;
    }
  }

  resetCamera(animate = true) {
    const defaultPos = this.cellType === 'plant' ? new THREE.Vector3(0, 6.2, 14.5) : new THREE.Vector3(0, 5.2, 13.5);
    const defaultTarget = new THREE.Vector3(0, -0.2, 0);
    if (animate) {
      this.cameraTargetPos = defaultPos;
      this.controlsTargetPos = defaultTarget;
      this.isLerpingCamera = true;
    } else {
      this.camera.position.copy(defaultPos);
      this.controls.target.copy(defaultTarget);
      this.controls.update();
      this.isLerpingCamera = false;
    }
  }

  zoomBy(factor) {
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target);
    const len = THREE.MathUtils.clamp(dir.length() * factor, this.controls.minDistance, this.controls.maxDistance);
    dir.setLength(len);
    this.cameraTargetPos = new THREE.Vector3().addVectors(this.controls.target, dir);
    this.controlsTargetPos = this.controls.target.clone();
    this.isLerpingCamera = true;
  }

  _createLabelElements() {
    if (!this.labelLayer) return;
    this.labelLayer.innerHTML = '';
    this.organelleAnchors.forEach((info, id) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'label-3d';
      btn.dataset.organelle = id;
      btn.textContent = info.label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.callbacks.onSelectOrganelle) {
          this.callbacks.onSelectOrganelle(id);
        }
      });
      this.labelLayer.appendChild(btn);
    });
  }

  _updateLabels() {
    if (!this.labelLayer || !this.showLabels) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;

    const tempV = new THREE.Vector3();
    this.labelLayer.querySelectorAll('.label-3d').forEach((el) => {
      const id = el.dataset.organelle;
      const anchor = this.organelleAnchors.get(id);
      if (!anchor) return;

      tempV.copy(anchor.localPos);
      tempV.project(this.camera);

      // Hide if behind camera
      if (tempV.z > 1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      const x = (tempV.x * 0.5 + 0.5) * w;
      const y = (-tempV.y * 0.5 + 0.5) * h;

      el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
    });
  }

  // =========================================================================
  // 3D SÜREÇ SİMÜLASYONLARI
  // =========================================================================
  clearSimulation() {
    while (this.simGroup.children.length > 0) {
      this.simGroup.remove(this.simGroup.children[0]);
    }
    this.simObjects = [];
  }

  setSimulation(simId) {
    this.clearSimulation();
    if (!simId) return;

    const routes = this._getSimRoutes(simId);
    routes.forEach(({ points, color }) => {
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.055, 8, false),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.72 })
      );
      this.simGroup.add(tube);

      // Two moving glowing spheres per route
      [0, 0.5].forEach((offset) => {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 12, 12),
          new THREE.MeshBasicMaterial({ color })
        );
        this.simGroup.add(orb);
        this.simObjects.push({ curve, orb, offset, speed: 0.28 });
      });
    });
  }

  _getSimRoutes(simId) {
    if (this.cellType === 'animal') {
      if (simId === 'protein-pathway') {
        return [
          { points: [[0, 0.2, -0.2], [-0.9, 0.3, 0.3], [-1.5, 0.1, 0.6]], color: 0xff7043 },
          { points: [[-1.5, 0.1, 0.6], [0.4, -0.4, 1.4], [2.35, -0.55, 1.45]], color: 0x42a5f5 },
          { points: [[2.35, -0.55, 1.45], [3.6, -0.2, 2.2], [4.6, 0.2, 2.6]], color: 0xffca28 }
        ];
      }
      if (simId === 'energy-cycle') {
        return [
          { points: [[-4.2, -1.0, 2.4], [-3.2, -1.1, 2.0], [-2.65, -1.1, 1.65]], color: 0x66bb6a },
          { points: [[-2.65, -1.1, 1.65], [-1.2, 0.3, 1.5], [0, 0.5, 0.5]], color: 0xffd54f },
          { points: [[-2.65, -1.1, 1.65], [0.2, -0.9, 1.6], [2.35, -0.55, 1.45]], color: 0xffd54f }
        ];
      }
      if (simId === 'digestion') {
        return [
          { points: [[-3.8, -1.8, 3.2], [-2.5, -1.9, 2.7], [-1.45, -1.85, 2.35]], color: 0x26c6da },
          { points: [[0.95, -1.95, 2.25], [-0.2, -1.9, 2.3], [-1.45, -1.85, 2.35]], color: 0xec407a }
        ];
      }
    } else {
      if (simId === 'protein-pathway') {
        return [
          { points: [[-2.35, -0.35, -1.1], [-2.8, -0.4, -0.3], [-3.1, -0.5, 0.25]], color: 0xff7043 },
          { points: [[-3.1, -0.5, 0.25], [-2.3, -0.9, 1.4], [-1.35, -1.25, 2.35]], color: 0x42a5f5 },
          { points: [[-1.35, -1.25, 2.35], [-2.1, -0.6, 3.6], [-2.8, 0.2, 4.2]], color: 0xffca28 }
        ];
      }
      if (simId === 'energy-cycle') {
        return [
          { points: [[4.8, 2.2, -2.2], [3.8, 0.9, -1.8], [2.85, -0.35, -1.45]], color: 0xfff176 },
          { points: [[2.85, -0.35, -1.45], [2.2, -1.2, 0.9], [1.2, -1.65, 2.65]], color: 0x66bb6a },
          { points: [[1.2, -1.65, 2.65], [-0.8, -1.5, 2.2], [-2.4, -1.35, 1.5]], color: 0xffd54f }
        ];
      }
    }
    return [];
  }

  // =========================================================================
  // ANİMASYON DÖNGÜSÜ
  // =========================================================================
  _animate() {
    requestAnimationFrame(() => this._animate());

    const t = this.clock.getElapsedTime();

    // Smooth camera focus transition
    if (this.isLerpingCamera && this.cameraTargetPos && this.controlsTargetPos) {
      this.camera.position.lerp(this.cameraTargetPos, 0.085);
      this.controls.target.lerp(this.controlsTargetPos, 0.085);
      if (
        this.camera.position.distanceTo(this.cameraTargetPos) < 0.05 &&
        this.controls.target.distanceTo(this.controlsTargetPos) < 0.05
      ) {
        this.isLerpingCamera = false;
      }
    }

    // Subtle organic animations
    for (const item of this.animatedItems) {
      if (item.type === 'slowSpin') {
        item.mesh.rotation.y += item.speed * 0.01;
      } else if (item.type === 'float') {
        item.mesh.position.y = item.baseY + Math.sin(t * 2.2 + item.phase) * 0.07;
      } else if (item.type === 'pulse') {
        const s = 0.75 + Math.sin(t * 3.5 + item.phase) * 0.35;
        item.mesh.scale.setScalar(s);
      } else if (item.type === 'breathe') {
        const s = 1 + Math.sin(t * 1.4) * 0.018;
        item.mesh.scale.set(item.baseScale.x * s, item.baseScale.y * s, item.baseScale.z * s);
      }
    }

    // 3D simulation moving particles
    for (const s of this.simObjects) {
      const u = (t * s.speed + s.offset) % 1;
      s.curve.getPointAt(u, s.orb.position);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this._updateLabels();
  }
}
