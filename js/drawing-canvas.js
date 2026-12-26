/**
 * iPad & Apple Pencil Optimize Çizim Motoru
 * - Pointer Events + getCoalescedEvents() (120Hz/240Hz Apple Pencil desteği)
 * - Basınç duyarlı (pressure-sensitive) değişken kalınlıklı mürekkep
 * - Avuç içi reddi (Palm Rejection — Sadece Kalem modu)
 * - Kalem, Fosforlu Kalem, Lazer İşaretçi (sönen iz), Ok, Silgi
 * - Vektörel Geri Al / İleri Al ve Hücre bazlı ayrı çizim katmanları
 */

export class PencilDrawingEngine {
  constructor(canvas, laserCanvas, container, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.laserCanvas = laserCanvas;
    this.laserCtx = laserCanvas.getContext('2d');
    this.container = container;
    this.callbacks = callbacks;

    this.mode = 'navigate'; // 'navigate' | 'draw'
    this.tool = 'pen'; // 'pen' | 'highlighter' | 'laser' | 'arrow' | 'eraser'
    this.color = '#D92D20';
    this.size = 4;
    this.pencilOnly = false; // Palm rejection toggle (iPad'de aktif edilebilir)
    this.autoPencilInNavigate = true; // Gezinme modunda Apple Pencil değince otomatik çiz

    this.activeLayer = 'animal'; // 'animal' | 'plant'
    this.layers = {
      animal: { strokes: [], redoStack: [] },
      plant: { strokes: [], redoStack: [] }
    };

    this.isDrawing = false;
    this.activePointerId = null;
    this.currentStroke = null;
    this.tempDrawFromPen = false;

    // Laser trail points: { x, y, time, color }
    this.laserPoints = [];
    this.laserAnimId = null;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = 0;
    this.height = 0;

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    this.canvas.addEventListener('pointermove', (e) => this._onPointerMove(e));
    this.canvas.addEventListener('pointerup', (e) => this._onPointerUp(e));
    this.canvas.addEventListener('pointercancel', (e) => this._onPointerUp(e));

    // Prevent iOS Safari long-press callout / text selection on canvas
    this.canvas.addEventListener('touchstart', (e) => {
      if (this.mode === 'draw') {
        if (!this.pencilOnly) {
          e.preventDefault();
        }
      }
    }, { passive: false });

    // Auto-detect Apple Pencil on stage even when in navigate mode!
    this.container.addEventListener('pointerdown', (e) => {
      if (this.mode === 'navigate' && this.autoPencilInNavigate && e.pointerType === 'pen') {
        e.preventDefault();
        e.stopPropagation();
        this.tempDrawFromPen = true;
        this.canvas.style.pointerEvents = 'auto';
        this._startStroke(e);
        if (this.callbacks.onPencilDetected) {
          this.callbacks.onPencilDetected();
        }
      }
    }, true);

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = rect.width;
    this.height = rect.height;

    [this.canvas, this.laserCanvas].forEach((c) => {
      c.width = Math.round(this.width * this.dpr);
      c.height = Math.round(this.height * this.dpr);
      c.style.width = `${this.width}px`;
      c.style.height = `${this.height}px`;
      const context = c.getContext('2d');
      context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    });

    this.redraw();
  }

  setMode(mode) {
    this.mode = mode;
    this.canvas.style.pointerEvents = mode === 'draw' ? 'auto' : 'none';
    this.canvas.classList.toggle('is-drawing-mode', mode === 'draw');
  }

  setTool(tool) {
    this.tool = tool;
    if (this.mode !== 'draw') {
      this.setMode('draw');
    }
  }

  setColor(color) {
    this.color = color;
  }

  setSize(size) {
    this.size = Number(size);
  }

  setPencilOnly(enabled) {
    this.pencilOnly = Boolean(enabled);
  }

  setLayer(layerName) {
    if (!this.layers[layerName]) {
      this.layers[layerName] = { strokes: [], redoStack: [] };
    }
    this.activeLayer = layerName;
    this.redraw();
    this._notifyHistory();
  }

  _getCurrentLayer() {
    return this.layers[this.activeLayer];
  }

  _getPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // Normalized 0..1 for resize safety!
    const y = (e.clientY - rect.top) / rect.height;
    const isPen = e.pointerType === 'pen';
    const pressure = isPen && e.pressure > 0 ? e.pressure : 0.5;
    return { x, y, px: e.clientX - rect.left, py: e.clientY - rect.top, pressure, isPen };
  }

  _onPointerDown(e) {
    if (this.mode !== 'draw' && !this.tempDrawFromPen) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    // Palm rejection: ignore finger/palm touches when pencilOnly is enabled
    if (this.pencilOnly && e.pointerType === 'touch') {
      return;
    }

    // Auto-notify when an Apple Pencil is used
    if (e.pointerType === 'pen' && this.callbacks.onPencilDetected) {
      this.callbacks.onPencilDetected();
    }

    e.preventDefault();
    this._startStroke(e);
  }

  _startStroke(e) {
    this.isDrawing = true;
    this.activePointerId = e.pointerId;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch (_) {
      // Ignore if capture is unsupported
    }

    const pt = this._getPoint(e);

    if (this.tool === 'laser') {
      this._addLaserPoint(pt.px, pt.py);
      return;
    }

    this.currentStroke = {
      tool: this.tool,
      color: this.color,
      size: this.size,
      points: [pt]
    };

    if (this.tool !== 'arrow') {
      this._drawDot(this.ctx, this.currentStroke, pt);
    }
  }

  _onPointerMove(e) {
    if (!this.isDrawing || e.pointerId !== this.activePointerId) return;
    if (this.pencilOnly && e.pointerType === 'touch') return;

    e.preventDefault();

    // Use coalesced events for ultra-smooth 120Hz/240Hz Apple Pencil capture
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
    const batch = events.length > 0 ? events : [e];

    if (this.tool === 'laser') {
      for (const ev of batch) {
        const pt = this._getPoint(ev);
        this._addLaserPoint(pt.px, pt.py);
      }
      return;
    }

    if (!this.currentStroke) return;

    if (this.tool === 'arrow') {
      const pt = this._getPoint(e);
      this.currentStroke.points = [this.currentStroke.points[0], pt];
      this.redraw();
      this._renderStroke(this.ctx, this.currentStroke);
      return;
    }

    for (const ev of batch) {
      const pt = this._getPoint(ev);
      const pts = this.currentStroke.points;
      const last = pts[pts.length - 1];
      const dist = Math.hypot((pt.x - last.x) * this.width, (pt.y - last.y) * this.height);
      if (dist < 1.2) continue;
      pts.push(pt);
      this._drawSegment(this.ctx, this.currentStroke, pts.length - 1);
    }
  }

  _onPointerUp(e) {
    if (!this.isDrawing || (this.activePointerId !== null && e.pointerId !== this.activePointerId)) {
      return;
    }

    try {
      this.canvas.releasePointerCapture(e.pointerId);
    } catch (_) {
      // ignore
    }

    this.isDrawing = false;
    this.activePointerId = null;

    if (this.currentStroke && this.tool !== 'laser') {
      const layer = this._getCurrentLayer();
      layer.strokes.push(this.currentStroke);
      layer.redoStack = [];
      this.currentStroke = null;
      this.redraw();
      this._notifyHistory();
    }

    if (this.tempDrawFromPen) {
      this.tempDrawFromPen = false;
      if (this.mode === 'navigate') {
        this.canvas.style.pointerEvents = 'none';
      }
    }
  }

  _strokeWidth(stroke, pt) {
    if (stroke.tool === 'highlighter') return stroke.size * 4.2;
    if (stroke.tool === 'eraser') return stroke.size * 5.2;
    const base = stroke.size;
    if (pt.isPen) {
      return Math.max(1.2, base * (0.45 + pt.pressure * 1.15));
    }
    return base;
  }

  _applyStyle(ctx, stroke) {
    ctx.lineCap = stroke.tool === 'highlighter' ? 'butt' : 'round';
    ctx.lineJoin = 'round';
    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.fillStyle = 'rgba(0,0,0,1)';
    } else if (stroke.tool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
    }
  }

  _drawDot(ctx, stroke, pt) {
    ctx.save();
    this._applyStyle(ctx, stroke);
    const r = this._strokeWidth(stroke, pt) / 2;
    ctx.beginPath();
    ctx.arc(pt.x * this.width, pt.y * this.height, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawSegment(ctx, stroke, index) {
    const pts = stroke.points;
    if (index < 1) return;

    const p0 = pts[Math.max(0, index - 2)];
    const p1 = pts[index - 1];
    const p2 = pts[index];

    const x0 = p0.x * this.width;
    const y0 = p0.y * this.height;
    const x1 = p1.x * this.width;
    const y1 = p1.y * this.height;
    const x2 = p2.x * this.width;
    const y2 = p2.y * this.height;

    const mid1x = (x0 + x1) / 2;
    const mid1y = (y0 + y1) / 2;
    const mid2x = (x1 + x2) / 2;
    const mid2y = (y1 + y2) / 2;

    ctx.save();
    this._applyStyle(ctx, stroke);
    ctx.lineWidth = this._strokeWidth(stroke, p2);
    ctx.beginPath();
    ctx.moveTo(mid1x, mid1y);
    ctx.quadraticCurveTo(x1, y1, mid2x, mid2y);
    ctx.stroke();
    ctx.restore();
  }

  _renderStroke(ctx, stroke) {
    const pts = stroke.points;
    if (!pts || pts.length === 0) return;

    if (stroke.tool === 'arrow') {
      if (pts.length < 2) return;
      const start = pts[0];
      const end = pts[pts.length - 1];
      const sx = start.x * this.width;
      const sy = start.y * this.height;
      const ex = end.x * this.width;
      const ey = end.y * this.height;
      const angle = Math.atan2(ey - sy, ex - sx);
      const headLen = Math.max(14, stroke.size * 3.8);

      ctx.save();
      this._applyStyle(ctx, stroke);
      ctx.lineWidth = Math.max(2.5, stroke.size * 0.95);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - headLen * Math.cos(angle - Math.PI / 6), ey - headLen * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - headLen * Math.cos(angle + Math.PI / 6), ey - headLen * Math.sin(angle + Math.PI / 6));
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (pts.length === 1) {
      this._drawDot(ctx, stroke, pts[0]);
      return;
    }

    // For highlighter, draw as single continuous path to avoid alpha overlap banding
    if (stroke.tool === 'highlighter') {
      ctx.save();
      this._applyStyle(ctx, stroke);
      ctx.lineWidth = this._strokeWidth(stroke, pts[0]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x * this.width, pts[0].y * this.height);
      for (let i = 1; i < pts.length - 1; i++) {
        const cx = pts[i].x * this.width;
        const cy = pts[i].y * this.height;
        const nx = (cx + pts[i + 1].x * this.width) / 2;
        const ny = (cy + pts[i + 1].y * this.height) / 2;
        ctx.quadraticCurveTo(cx, cy, nx, ny);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * this.width, last.y * this.height);
      ctx.stroke();
      ctx.restore();
      return;
    }

    for (let i = 1; i < pts.length; i++) {
      this._drawSegment(ctx, stroke, i);
    }
  }

  redraw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    const layer = this._getCurrentLayer();
    for (const stroke of layer.strokes) {
      this._renderStroke(this.ctx, stroke);
    }
  }

  undo() {
    const layer = this._getCurrentLayer();
    if (layer.strokes.length === 0) return;
    layer.redoStack.push(layer.strokes.pop());
    this.redraw();
    this._notifyHistory();
  }

  redo() {
    const layer = this._getCurrentLayer();
    if (layer.redoStack.length === 0) return;
    layer.strokes.push(layer.redoStack.pop());
    this.redraw();
    this._notifyHistory();
  }

  clear() {
    const layer = this._getCurrentLayer();
    if (layer.strokes.length === 0) return;
    layer.strokes = [];
    layer.redoStack = [];
    this.redraw();
    this._notifyHistory();
  }

  _notifyHistory() {
    if (!this.callbacks.onHistoryChange) return;
    const layer = this._getCurrentLayer();
    this.callbacks.onHistoryChange({
      canUndo: layer.strokes.length > 0,
      canRedo: layer.redoStack.length > 0,
      count: layer.strokes.length
    });
  }

  // --- LASER POINTER (Fades out smoothly after 1.4s) ---
  _addLaserPoint(px, py) {
    this.laserPoints.push({ x: px, y: py, time: performance.now() });
    if (!this.laserAnimId) {
      this._animateLaser();
    }
  }

  _animateLaser() {
    const now = performance.now();
    const ttl = 1400;
    this.laserPoints = this.laserPoints.filter((p) => now - p.time < ttl);

    const ctx = this.laserCtx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.laserPoints.length > 1) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < this.laserPoints.length; i++) {
        const p1 = this.laserPoints[i - 1];
        const p2 = this.laserPoints[i];
        const age = (now - p2.time) / ttl;
        const alpha = Math.max(0, 1 - age);

        // Outer red glow
        ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.45})`;
        ctx.lineWidth = 14 * alpha + 3;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        // Bright core
        ctx.strokeStyle = `rgba(255, 240, 240, ${alpha * 0.95})`;
        ctx.lineWidth = 4 * alpha + 1;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Glowing tip dot
      const tip = this.laserPoints[this.laserPoints.length - 1];
      const tipAlpha = Math.max(0, 1 - (now - tip.time) / ttl);
      ctx.fillStyle = `rgba(239, 68, 68, ${tipAlpha})`;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.laserPoints.length > 0) {
      this.laserAnimId = requestAnimationFrame(() => this._animateLaser());
    } else {
      this.laserAnimId = null;
    }
  }
}
