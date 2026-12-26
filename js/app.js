/**
 * HücreLab 3D · TYT Biyoloji Ana Uygulama Denetleyicisi
 */

import { ORGANELLES, COMPARISON_ROWS, SIMULATIONS } from './organelles-data.js';
import { Cell3DScene } from './cell-3d.js';
import { PencilDrawingEngine } from './drawing-canvas.js';

const state = {
  cellType: 'animal', // 'animal' | 'plant' | 'compare'
  selectedOrganelleId: null,
  showLabels: true,
  simOpen: false,
  activeSimId: null,
  drawerOpen: true,
  drawerTab: 'card',
  theme: 'light',
  autoRotate: false
};

// DOM References
const viewport3D = document.getElementById('viewport-3d');
const labelsLayer = document.getElementById('labels-3d-layer');
const stageSection = document.getElementById('stage-section');
const compareSection = document.getElementById('compare-section');
const drawingCanvas = document.getElementById('drawing-canvas');
const laserCanvas = document.getElementById('laser-canvas');

const stepCountEl = document.getElementById('step-count');
const stepNameEl = document.getElementById('step-name');
const lessonStepper = document.getElementById('lesson-stepper');
const drawerEl = document.getElementById('info-drawer');
const drawerCardView = document.getElementById('drawer-card-view');
const drawerListView = document.getElementById('drawer-list-view');
const modeStatusPill = document.getElementById('mode-status-pill');
const modeStatusText = document.getElementById('mode-status-text');
const simBar = document.getElementById('sim-bar');
const simTabs = document.getElementById('sim-tabs');
const simNarration = document.getElementById('sim-narration');

// Helpers
function getActiveCellOrganelles() {
  const type = state.cellType === 'compare' ? 'animal' : state.cellType;
  return ORGANELLES.filter((o) => o.cells.includes(type)).sort((a, b) => a.order - b.order);
}

// 1. Initialize 3D Scene
const cell3D = new Cell3DScene(viewport3D, labelsLayer, {
  onSelectOrganelle: (id) => {
    selectOrganelle(id, true);
  }
});

// 2. Initialize Apple Pencil Drawing Engine
const pencil = new PencilDrawingEngine(drawingCanvas, laserCanvas, stageSection, {
  onHistoryChange: ({ canUndo, canRedo }) => {
    document.getElementById('btn-undo').disabled = !canUndo;
    document.getElementById('btn-redo').disabled = !canRedo;
  },
  onPencilDetected: () => {
    modeStatusText.textContent = 'Apple Pencil algılandı · Basınç duyarlı çizim aktif';
  }
});

// 3. Cell Switching
function switchCell(type) {
  state.cellType = type;

  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.cell === type);
  });

  if (type === 'compare') {
    stageSection.classList.add('is-hidden');
    drawerEl.classList.add('is-hidden');
    lessonStepper.classList.add('is-hidden');
    compareSection.classList.remove('is-hidden');
    return;
  }

  compareSection.classList.add('is-hidden');
  stageSection.classList.remove('is-hidden');
  drawerEl.classList.remove('is-hidden');
  lessonStepper.classList.remove('is-hidden');

  cell3D.loadCell(type);
  cell3D.setShowLabels(state.showLabels);
  cell3D.setAutoRotate(state.autoRotate);
  pencil.setLayer(type);

  // Stop simulation if incompatible with new cell
  if (state.simOpen) {
    renderSimBar();
  }

  // Select first organelle or overview
  const list = getActiveCellOrganelles();
  selectOrganelle(list[0].id, false);
  renderOrganelleList();
  requestAnimationFrame(() => {
    cell3D.resize();
    pencil.resize();
  });
}

// 4. Organelle Selection & Sequential Stepper
function selectOrganelle(id, focusCamera = true) {
  const list = getActiveCellOrganelles();
  const idx = list.findIndex((o) => o.id === id);
  if (idx === -1) return;

  const org = list[idx];
  state.selectedOrganelleId = org.id;

  cell3D.selectOrganelle(org.id, focusCamera);

  // Update Top Stepper
  stepCountEl.textContent = `${idx + 1} / ${list.length} · ${org.membraneBadge}`;
  stepNameEl.textContent = org.name;

  renderOrganelleCard(org, idx, list.length);
  updateListActiveState();
}

function stepOrganelle(delta) {
  const list = getActiveCellOrganelles();
  if (list.length === 0) return;
  const currentIdx = list.findIndex((o) => o.id === state.selectedOrganelleId);
  const nextIdx = currentIdx === -1 ? 0 : (currentIdx + delta + list.length) % list.length;
  selectOrganelle(list[nextIdx].id, true);
}

// 5. Render TYT Organelle Info Card
function renderOrganelleCard(org, idx, total) {
  const eqHtml = org.equation
    ? `<div class="equation-box">${org.equation}</div>`
    : '';

  drawerCardView.innerHTML = `
    <div class="org-header">
      <div class="org-badges">
        <span class="badge order">${idx + 1} / ${total}</span>
        <span class="badge membrane">${org.categoryLabel}</span>
      </div>
      <h2 class="org-title">${org.name}</h2>
      <p class="org-subtitle">${org.subtitle}</p>
    </div>

    <p class="org-summary">${org.summary}</p>

    <div class="presence-grid">
      <div class="presence-box">
        <small>Hayvan</small>
        <strong>${org.presence.animal}</strong>
      </div>
      <div class="presence-box">
        <small>Bitki</small>
        <strong>${org.presence.plant}</strong>
      </div>
      <div class="presence-box">
        <small>Prokaryot</small>
        <strong>${org.presence.prokaryote}</strong>
      </div>
    </div>

    ${eqHtml}

    <div class="info-block">
      <h3>Yapısal Özellikler</h3>
      <ul>
        ${org.structure.map((s) => `<li>${s}</li>`).join('')}
      </ul>
    </div>

    <div class="info-block">
      <h3>Temel Görevleri</h3>
      <ul>
        ${org.functions.map((f) => `<li>${f}</li>`).join('')}
      </ul>
    </div>

    <div class="tyt-tip-box">
      <h3>TYT / ÖSYM Dikkat Notları</h3>
      <ul>
        ${org.tytTips.map((t) => `<li>${t}</li>`).join('')}
      </ul>
    </div>
  `;
  drawerCardView.scrollTop = 0;
}

// 6. Render Grouped Organelle List
function renderOrganelleList() {
  const list = getActiveCellOrganelles();
  const categories = [
    { key: 'temel', title: 'Temel Yapılar' },
    { key: 'zarsiz', title: 'Zarsız Organeller' },
    { key: 'tek-zarli', title: 'Tek Zarlı Organeller' },
    { key: 'cift-zarli', title: 'Çift Zarlı Organeller ve Çekirdek' }
  ];

  drawerListView.innerHTML = categories
    .map((cat) => {
      const items = list.filter((o) => o.category === cat.key);
      if (items.length === 0) return '';
      return `
        <div class="cat-group">
          <h3 class="cat-title">${cat.title}</h3>
          ${items
            .map(
              (o) => `
            <button type="button" class="org-list-item ${o.id === state.selectedOrganelleId ? 'is-active' : ''}" data-org-id="${o.id}">
              <div class="org-list-left">
                <span class="org-color-dot" style="background:${o.color}"></span>
                <div>
                  <span class="org-list-name">${o.name}</span>
                  <span class="org-list-sub">${o.subtitle}</span>
                </div>
              </div>
              <span class="badge order">${o.membraneBadge}</span>
            </button>`
            )
            .join('')}
        </div>`;
    })
    .join('');

  drawerListView.querySelectorAll('.org-list-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectOrganelle(btn.dataset.orgId, true);
      switchDrawerTab('card');
    });
  });
}

function updateListActiveState() {
  drawerListView.querySelectorAll('.org-list-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.orgId === state.selectedOrganelleId);
  });
}

function switchDrawerTab(tab) {
  state.drawerTab = tab;
  document.querySelectorAll('.drawer-tab').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === tab));
  drawerCardView.classList.toggle('is-hidden', tab !== 'card');
  drawerListView.classList.toggle('is-hidden', tab !== 'list');
}

// 7. Render TYT Comparison Table
function renderComparisonTable() {
  const tbody = document.getElementById('compare-tbody');
  tbody.innerHTML = COMPARISON_ROWS.map(
    (row) => `
    <tr class="${row.keyPoint ? 'is-key' : ''}">
      <td>${row.feature}</td>
      <td>${row.animal}</td>
      <td>${row.plant}</td>
    </tr>`
  ).join('');
}

// 8. Biological Process Simulation Bar
function renderSimBar() {
  const available = SIMULATIONS.filter((s) => s.cells.includes(state.cellType));
  if (!state.activeSimId || !available.some((s) => s.id === state.activeSimId)) {
    state.activeSimId = available[0]?.id || null;
  }

  simTabs.innerHTML = available
    .map(
      (s) => `
      <button type="button" class="sim-tab-btn ${s.id === state.activeSimId ? 'is-active' : ''}" data-sim="${s.id}">
        ${s.title}
      </button>`
    )
    .join('');

  simTabs.querySelectorAll('.sim-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSimId = btn.dataset.sim;
      renderSimBar();
    });
  });

  const activeSim = available.find((s) => s.id === state.activeSimId);
  if (activeSim) {
    const steps = activeSim.steps.filter((st) => !st.plantOnly || state.cellType === 'plant');
    simNarration.innerHTML = `<ol>${steps.map((st) => `<li>${st.text}</li>`).join('')}</ol>`;
    cell3D.setSimulation(activeSim.id);
  } else {
    simNarration.innerHTML = '';
    cell3D.clearSimulation();
  }
}

// 9. Drawing Dock Mode & Tool Controls
function setInteractionMode(mode, toolName = null) {
  document.querySelectorAll('#pencil-dock .dock-btn[data-mode], #pencil-dock .dock-btn[data-tool]').forEach((b) => {
    b.classList.remove('is-active');
  });

  if (mode === 'navigate') {
    pencil.setMode('navigate');
    cell3D.setControlsEnabled(true);
    document.getElementById('tool-navigate').classList.add('is-active');
    modeStatusPill.classList.remove('is-draw');
    modeStatusText.textContent = '3D Gezinme · Apple Pencil değince otomatik çizer';
  } else {
    pencil.setTool(toolName || 'pen');
    cell3D.setControlsEnabled(false); // Lock 3D orbit while drawing with finger/pencil
    const activeBtn = document.querySelector(`#pencil-dock .dock-btn[data-tool="${toolName || 'pen'}"]`);
    if (activeBtn) activeBtn.classList.add('is-active');
    modeStatusPill.classList.add('is-draw');
    const labels = {
      pen: 'Çizim Modu (Kalem) · 3D kamera sabitlendi',
      highlighter: 'Fosforlu Kalem Modu · 3D kamera sabitlendi',
      arrow: 'Ok Çizim Modu · Sürükleyip bırakın',
      laser: 'Lazer İşaretçi · İz 1.4 sn sonra kaybolur',
      eraser: 'Silgi Modu · Yalnızca çizimleri siler'
    };
    modeStatusText.textContent = labels[toolName] || 'Çizim Modu';
  }
}

// 10. Export Annotated 3D Screenshot as PNG
function exportAnnotatedPNG() {
  const glCanvas = viewport3D.querySelector('canvas');
  if (!glCanvas) return;

  const out = document.createElement('canvas');
  out.width = glCanvas.width;
  out.height = glCanvas.height;
  const ctx = out.getContext('2d');

  // Fill background
  ctx.fillStyle = state.theme === 'dark' ? '#141d22' : '#eef3ed';
  ctx.fillRect(0, 0, out.width, out.height);

  // Draw 3D scene
  ctx.drawImage(glCanvas, 0, 0, out.width, out.height);

  // Overlay Apple Pencil drawings
  ctx.drawImage(drawingCanvas, 0, 0, out.width, out.height);

  const link = document.createElement('a');
  const cellLabel = state.cellType === 'plant' ? 'bitki' : 'hayvan';
  link.download = `hucrelab-3d-${cellLabel}-notlar.png`;
  link.href = out.toDataURL('image/png');
  link.click();
}

// =========================================================================
// EVENT LISTENERS
// =========================================================================
document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchCell(btn.dataset.cell));
});

document.getElementById('btn-back-animal').addEventListener('click', () => switchCell('animal'));
document.getElementById('btn-back-plant').addEventListener('click', () => switchCell('plant'));

// Sequential Lesson Navigation
document.getElementById('btn-prev-org').addEventListener('click', () => stepOrganelle(-1));
document.getElementById('btn-next-org').addEventListener('click', () => stepOrganelle(1));
document.getElementById('drawer-prev-btn').addEventListener('click', () => stepOrganelle(-1));
document.getElementById('drawer-next-btn').addEventListener('click', () => stepOrganelle(1));

// Keyboard arrow support
window.addEventListener('keydown', (e) => {
  if (state.cellType === 'compare') return;
  if (e.key === 'ArrowRight') stepOrganelle(1);
  if (e.key === 'ArrowLeft') stepOrganelle(-1);
});

// Topbar Toggles
document.getElementById('btn-toggle-labels').addEventListener('click', (e) => {
  state.showLabels = !state.showLabels;
  e.currentTarget.classList.toggle('is-active', state.showLabels);
  cell3D.setShowLabels(state.showLabels);
});

document.getElementById('btn-toggle-sim').addEventListener('click', (e) => {
  state.simOpen = !state.simOpen;
  e.currentTarget.classList.toggle('is-active', state.simOpen);
  simBar.classList.toggle('is-hidden', !state.simOpen);
  if (state.simOpen) {
    renderSimBar();
  } else {
    cell3D.clearSimulation();
  }
});

document.getElementById('btn-toggle-theme').addEventListener('click', (e) => {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = state.theme;
  e.currentTarget.classList.toggle('is-active', state.theme === 'dark');
  cell3D.setDark(state.theme === 'dark');
});

document.getElementById('btn-toggle-drawer').addEventListener('click', (e) => {
  state.drawerOpen = !state.drawerOpen;
  e.currentTarget.classList.toggle('is-active', state.drawerOpen);
  drawerEl.classList.toggle('is-collapsed', !state.drawerOpen);
  setTimeout(() => {
    cell3D.resize();
    pencil.resize();
  }, 240);
});

// Drawer Tabs
document.querySelectorAll('.drawer-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchDrawerTab(btn.dataset.tab));
});

// 3D Camera Controls
document.getElementById('btn-cam-rotate').addEventListener('click', (e) => {
  state.autoRotate = !state.autoRotate;
  e.currentTarget.classList.toggle('is-active', state.autoRotate);
  cell3D.setAutoRotate(state.autoRotate);
});
document.getElementById('btn-cam-zoom-in').addEventListener('click', () => cell3D.zoomBy(0.8));
document.getElementById('btn-cam-zoom-out').addEventListener('click', () => cell3D.zoomBy(1.25));
document.getElementById('btn-cam-reset').addEventListener('click', () => cell3D.resetCamera(true));

// Pencil Dock Tools
document.getElementById('tool-navigate').addEventListener('click', () => setInteractionMode('navigate'));
document.querySelectorAll('#pencil-dock .dock-btn[data-tool]').forEach((btn) => {
  btn.addEventListener('click', () => setInteractionMode('draw', btn.dataset.tool));
});

document.querySelectorAll('.swatch').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('is-active'));
    btn.classList.add('is-active');
    pencil.setColor(btn.dataset.color);
  });
});

document.querySelectorAll('.size-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.size-btn').forEach((s) => s.classList.remove('is-active'));
    btn.classList.add('is-active');
    pencil.setSize(btn.dataset.size);
  });
});

document.getElementById('btn-palm-rejection').addEventListener('click', (e) => {
  const next = !pencil.pencilOnly;
  pencil.setPencilOnly(next);
  e.currentTarget.classList.toggle('is-active', next);
  modeStatusText.textContent = next
    ? 'Avuç İçi Reddi AÇIK · Sadece Apple Pencil çizer'
    : 'Avuç İçi Reddi kapalı · Kalem ve parmakla çizilebilir';
});

document.getElementById('btn-undo').addEventListener('click', () => pencil.undo());
document.getElementById('btn-redo').addEventListener('click', () => pencil.redo());
document.getElementById('btn-clear').addEventListener('click', () => pencil.clear());
document.getElementById('btn-export-png').addEventListener('click', () => exportAnnotatedPNG());

// =========================================================================
// BOOTSTRAP
// =========================================================================
renderComparisonTable();
switchCell('animal');
