/* Benutzeroberfläche und Darstellung des Parabel-Labors. */
(() => {
  'use strict';
  const M = window.ParabolaMath;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const GRAPH = { cx: 450, cy: 300, unit: 43, xMin: -9, xMax: 9, yMin: -6, yMax: 6 };
  const state = {
    screen: 'explore', form: 'vertex', params: { a: 1, d: 0, e: 0 }, poly: { a: 1, b: 0, c: 0 },
    lastChanged: null, showReference: false, practiceForm: 'vertex', exercise: null, checked: false
  };

  const examples = [
    { a: 1, d: 2, e: 3, label: 'Verschoben' },
    { a: 2, d: -1, e: -2, label: 'Gestreckt' },
    { a: -0.5, d: 2, e: 1, label: 'Nach unten geöffnet' },
    { a: 1, d: 2, e: -1, label: 'Normalform', form: 'standard' }
  ];

  const controlMeta = {
    vertex: [
      { key: 'a', symbol: 'a', name: 'Streckfaktor', min: -3, max: 3, step: 0.1, description: 'Öffnung und Breite der Parabel' },
      { key: 'd', symbol: 'd', name: 'Links / rechts', min: -5, max: 5, step: 0.1, description: 'Verschiebung des Scheitelpunkts auf der x-Achse' },
      { key: 'e', symbol: 'e', name: 'Oben / unten', min: -5, max: 5, step: 0.1, description: 'Verschiebung des Scheitelpunkts auf der y-Achse' }
    ],
    standard: [
      { key: 'a', symbol: 'a', name: 'Streckfaktor', min: -3, max: 3, step: 0.1, description: 'Öffnung und Krümmung der Parabel' },
      { key: 'b', symbol: 'b', name: 'Linearer Koeffizient', min: -5, max: 5, step: 0.1, description: 'Beeinflusst die x-Koordinate des Scheitelpunkts' },
      { key: 'c', symbol: 'c', name: 'Konstanter Term', min: -5, max: 5, step: 0.1, description: 'Schnittpunkt mit der y-Achse' }
    ]
  };

  function svgEl(tag, attrs, content = '') {
    const a = Object.entries(attrs).map(([k, v]) => `${k}="${String(v)}"`).join(' ');
    return `<${tag} ${a}>${content}</${tag}>`;
  }
  function pxX(x) { return GRAPH.cx + x * GRAPH.unit; }
  function pxY(y) { return GRAPH.cy - y * GRAPH.unit; }
  function visibleCoordinate(value, min, max) { return value >= min && value <= max; }

  function buildGrid(prefix = '') {
    let grid = '';
    for (let x = GRAPH.xMin; x <= GRAPH.xMax; x += 1) {
      const sx = pxX(x);
      grid += svgEl('line', { x1: sx, y1: 42, x2: sx, y2: 558, class: x === 0 ? 'grid-line major' : 'grid-line' });
      if (x !== 0) grid += svgEl('text', { x: sx, y: 318, 'text-anchor': 'middle', class: 'tick-label' }, x);
    }
    for (let y = GRAPH.yMin; y <= GRAPH.yMax; y += 1) {
      const sy = pxY(y);
      grid += svgEl('line', { x1: 63, y1: sy, x2: 837, y2: sy, class: y === 0 ? 'grid-line major' : 'grid-line' });
      if (y !== 0) grid += svgEl('text', { x: 49, y: sy + 4, 'text-anchor': 'end', class: 'tick-label' }, y);
    }
    return grid;
  }

  function buildAxes() {
    let axes = '';
    axes += svgEl('line', { x1: 63, y1: 300, x2: 843, y2: 300, class: 'axis-line' });
    axes += svgEl('path', { d: 'M 843 300 l -8 -4 v 8 z', class: 'axis-arrow' });
    axes += svgEl('line', { x1: 450, y1: 558, x2: 450, y2: 35, class: 'axis-line' });
    axes += svgEl('path', { d: 'M 450 35 l -4 8 h 8 z', class: 'axis-arrow' });
    axes += svgEl('text', { x: 858, y: 305, class: 'axis-name' }, 'x');
    axes += svgEl('text', { x: 461, y: 28, class: 'axis-name' }, 'y');
    axes += svgEl('text', { x: 436, y: 318, 'text-anchor': 'end', class: 'tick-label' }, '0');
    return axes;
  }

  function graphPath(poly) {
    const parts = [];
    const sampleCount = 720;
    let penDown = false;
    for (let i = 0; i <= sampleCount; i++) {
      const x = GRAPH.xMin + (GRAPH.xMax - GRAPH.xMin) * i / sampleCount;
      const y = M.evaluate(poly, x);
      if (!Number.isFinite(y) || Math.abs(y) > 1e5) { penDown = false; continue; }
      const sx = pxX(x), sy = pxY(y);
      if (sy < -10000 || sy > 10000) { penDown = false; continue; }
      parts.push(`${penDown ? 'L' : 'M'}${sx.toFixed(2)},${sy.toFixed(2)}`);
      penDown = true;
    }
    return parts.join(' ');
  }

  function drawGraph(svgPrefix, poly, vertex, options = {}) {
    const ids = svgPrefix
      ? { grid: `${svgPrefix}GridLayer`, axes: `${svgPrefix}AxesLayer`, curve: `${svgPrefix}CurveLayer`, point: `${svgPrefix}PointLayer` }
      : { grid: 'gridLayer', axes: 'axesLayer', curve: 'curveLayer', point: 'pointLayer' };
    const grid = $(`#${ids.grid}`);
    const axes = $(`#${ids.axes}`);
    const curve = $(`#${ids.curve}`);
    const point = $(`#${ids.point}`);
    if (!grid || !axes || !curve || !point) return;
    grid.innerHTML = buildGrid();
    axes.innerHTML = buildAxes();
    let curveMarkup = '';
    if (options.reference) {
      const refPath = graphPath({ a: 1, b: 0, c: 0 });
      curveMarkup += svgEl('path', { d: refPath, class: 'reference-path' });
    }
    curveMarkup += svgEl('path', { d: graphPath(poly), class: 'curve-path' });
    curve.innerHTML = curveMarkup;
    point.innerHTML = '';
    if (vertex && visibleCoordinate(vertex.x, -9, 9) && visibleCoordinate(vertex.y, -6, 6)) {
      const x = pxX(vertex.x), y = pxY(vertex.y);
      let label = '';
      if (options.label !== false) {
        const dx = vertex.x > 5.5 ? -10 : 10;
        const anchor = dx < 0 ? 'end' : 'start';
        const dy = vertex.y > 4.5 ? 23 : -12;
        label = svgEl('text', { x: x + dx, y: y + dy, 'text-anchor': anchor, class: 'vertex-label' }, `S (${M.formatNumber(vertex.x)} | ${M.formatNumber(vertex.y)})`);
      }
      point.innerHTML = svgEl('circle', { cx: x, cy: y, r: 6, class: 'vertex-dot' }) + label;
    }
  }

  function polynomialFromState() {
    if (state.form === 'vertex') return M.vertexToStandard(state.params);
    return { ...state.poly };
  }

  function setForm(nextForm) {
    if (nextForm === state.form) return;
    if (state.form === 'vertex' && nextForm === 'standard') {
      state.poly = M.vertexToStandard(state.params);
      state.form = 'standard';
    } else {
      const converted = M.standardToVertex(state.poly);
      if (!converted.ok) {
        setExplanation(converted.message);
        return;
      }
      state.params = { a: converted.a, d: converted.d, e: converted.e };
      state.form = 'vertex';
      if (converted.degenerate) setExplanation(converted.message);
    }
    renderControls();
    renderExplorer();
    updateSwitches();
  }

  function updateSwitches() {
    $$('[data-form]').forEach(button => {
      const active = button.dataset.form === state.form;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function renderControls() {
    const config = controlMeta[state.form];
    $('#formExpression').textContent = state.form === 'vertex' ? 'f(x) = a(x − d)² + e' : 'f(x) = ax² + bx + c';
    $('#controlsHint').textContent = state.form === 'vertex'
      ? 'Hier kannst du den Streckfaktor und die Lage des Scheitelpunkts verändern.'
      : 'Hier veränderst du die Koeffizienten der Normalform. Der Scheitelpunkt wird berechnet.';
    const values = state.form === 'vertex' ? state.params : state.poly;
    $('#parameterControls').innerHTML = config.map(item => {
      const value = values[item.key];
      const percentage = ((value - item.min) / (item.max - item.min)) * 100;
      return `<div class="parameter-row">
        <div class="parameter-head"><label class="parameter-name" for="slider-${item.key}"><strong>${item.symbol}</strong> ${item.name}</label><output class="parameter-value" id="value-${item.key}">${M.formatNumber(value, 1)}</output></div>
        <input id="slider-${item.key}" type="range" min="${item.min}" max="${item.max}" step="${item.step}" value="${value}" style="background:linear-gradient(to right,#776ce1 0%,#776ce1 ${percentage}%,#e8eaf2 ${percentage}%,#e8eaf2 100%)" aria-describedby="desc-${item.key}">
        <div class="parameter-description" id="desc-${item.key}">${item.description}</div>
      </div>`;
    }).join('');
    config.forEach(item => {
      const slider = $(`#slider-${item.key}`);
      slider.addEventListener('input', () => {
        const value = Number(slider.value);
        if (state.form === 'vertex') {
          state.params[item.key] = value;
          state.poly = M.vertexToStandard(state.params);
        } else {
          state.poly[item.key] = value;
        }
        state.lastChanged = item.key;
        if (state.form === 'vertex' && item.key === 'a') updateVertexDControl();
        const percentage = ((value - item.min) / (item.max - item.min)) * 100;
        slider.style.background = `linear-gradient(to right,#776ce1 0%,#776ce1 ${percentage}%,#e8eaf2 ${percentage}%,#e8eaf2 100%)`;
        $(`#value-${item.key}`).textContent = M.formatNumber(value, 1);
        renderExplorer();
      });
    });
  }

  function setExplanation(text) { $('#liveExplanation').textContent = text; }

  function updateVertexDControl() {
    if (state.form !== 'vertex') return;
    const slider = $('#slider-d');
    const description = $('#desc-d');
    if (!slider || !description) return;
    const inactive = Math.abs(state.params.a) < M.EPSILON;
    slider.disabled = inactive;
    description.textContent = inactive
      ? 'Bei a = 0 hat d keinen Einfluss: Die Funktion ist konstant.'
      : 'Verschiebung des Scheitelpunkts auf der x-Achse';
  }

  function explanationForChange() {
    const key = state.lastChanged;
    if (!key) return 'Verändere einen Regler: Die Parabel und ihre Eigenschaften werden sofort aktualisiert.';
    const value = state.form === 'vertex' ? state.params[key] : state.poly[key];
    if (key === 'a') {
      if (Math.abs(value) < M.EPSILON) return 'a = 0: Der quadratische Anteil verschwindet. Es bleibt eine Gerade oder eine konstante Funktion übrig – keine Parabel.';
      const opening = value > 0 ? 'nach oben' : 'nach unten';
      const width = Math.abs(value) > 1.05 ? 'schmaler' : (Math.abs(value) < .95 ? 'breiter' : 'normal breit');
      return `Die Parabel ist ${opening} geöffnet. Mit |a| = ${M.formatNumber(Math.abs(value), 1)} ist sie ${width} als die Normalparabel.`;
    }
    if (state.form === 'vertex' && key === 'd') {
      return value > 0 ? `d = ${M.formatNumber(value, 1)}: Der Scheitelpunkt liegt ${M.formatNumber(value, 1)} Einheiten rechts von der y-Achse.`
        : value < 0 ? `d = ${M.formatNumber(value, 1)}: Der Scheitelpunkt liegt ${M.formatNumber(Math.abs(value), 1)} Einheiten links von der y-Achse.`
        : 'd = 0: Der Scheitelpunkt liegt auf der y-Achse.';
    }
    if (state.form === 'vertex' && key === 'e') {
      return value > 0 ? `e = ${M.formatNumber(value, 1)}: Der Scheitelpunkt wird um ${M.formatNumber(value, 1)} Einheiten nach oben verschoben.`
        : value < 0 ? `e = ${M.formatNumber(value, 1)}: Der Scheitelpunkt wird um ${M.formatNumber(Math.abs(value), 1)} Einheiten nach unten verschoben.`
        : 'e = 0: Der Scheitelpunkt liegt auf der x-Achse.';
    }
    if (state.form === 'standard' && key === 'b') {
      const vertex = M.getVertex(state.poly);
      return vertex ? `b verändert die Lage des Scheitelpunkts. Bei den aktuellen Werten liegt er bei S (${M.formatNumber(vertex.x)} | ${M.formatNumber(vertex.y)}).` : 'Da a = 0 ist, beschreibt die Funktion aktuell eine Gerade. b ist ihre Steigung.';
    }
    if (state.form === 'standard' && key === 'c') return `c = ${M.formatNumber(value, 1)}: Der Graph schneidet die y-Achse bei (0 | ${M.formatNumber(value, 1)}).`;
    return 'Die Parabel und ihre Eigenschaften wurden aktualisiert.';
  }

  function renderExplorer() {
    const poly = polynomialFromState();
    const vertex = M.getVertex(poly);
    $('#equationDisplay').textContent = state.form === 'vertex'
      ? M.formatVertexEquation(state.params)
      : M.formatStandardEquation(poly);
    const isQuadratic = Math.abs(poly.a) >= M.EPSILON;
    $('#functionStatus').textContent = isQuadratic ? 'Parabel' : (Math.abs(poly.b) >= M.EPSILON ? 'Gerade' : 'Konstant');
    drawGraph(''.concat(''), poly, vertex, { reference: state.showReference });
    $('#vertexValue').textContent = vertex ? `S (${M.formatNumber(vertex.x)} | ${M.formatNumber(vertex.y)})` : 'Kein Scheitelpunkt';
    $('#vertexDescription').textContent = vertex
      ? (poly.a > 0 ? 'Der Scheitelpunkt ist der tiefste Punkt der Parabel.' : 'Der Scheitelpunkt ist der höchste Punkt der Parabel.')
      : 'Bei einer linearen oder konstanten Funktion gibt es keinen eindeutig bestimmten Scheitelpunkt.';
    if (!isQuadratic) {
      $('#shapeValue').textContent = Math.abs(poly.b) < M.EPSILON ? 'Konstante Funktion' : 'Lineare Funktion';
      $('#shapeDescription').textContent = Math.abs(poly.b) < M.EPSILON ? 'Der Graph ist eine waagerechte Gerade.' : `Steigung: ${M.formatNumber(poly.b)}.`;
    } else {
      $('#shapeValue').textContent = poly.a > 0 ? 'Nach oben geöffnet' : 'Nach unten geöffnet';
      $('#shapeDescription').textContent = Math.abs(poly.a) > 1 ? 'Schmaler als die Normalparabel.' : (Math.abs(poly.a) < 1 ? 'Breiter als die Normalparabel.' : 'Gleich breit wie die Normalparabel.');
    }
    $('#interceptValue').textContent = `c = ${M.formatNumber(poly.c)}`;
    updateVertexDControl();
    setExplanation(explanationForChange());
  }


  function switchScreen(screen) {
    state.screen = screen;
    $('#exploreScreen').classList.toggle('hidden', screen !== 'explore');
    $('#practiceScreen').classList.toggle('hidden', screen !== 'practice');
    $$('[data-screen]').forEach(button => {
      const active = button.dataset.screen === screen;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (screen === 'practice' && !state.exercise) newExercise();
  }

  function createExercise() {
    const aOptions = [-1.5, -1, -0.5, 0.5, 1, 1.5, 2];
    const dOptions = [-3, -2, -1, 1, 2, 3];
    const eOptions = [-3, -2, -1, 1, 2, 3];
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const vertex = { a: pick(aOptions), d: pick(dOptions), e: pick(eOptions) };
    return { vertex, poly: M.vertexToStandard(vertex) };
  }

  function renderPractice() {
    if (!state.exercise) return;
    const vertex = state.exercise.vertex;
    drawGraph('practice', state.exercise.poly, { x: vertex.d, y: vertex.e }, { label: false });
    const fields = state.practiceForm === 'vertex'
      ? [
          { key: 'a', label: 'a', placeholder: 'z. B. 1' },
          { key: 'd', label: 'd', placeholder: 'z. B. 2' },
          { key: 'e', label: 'e', placeholder: 'z. B. −1' }
        ]
      : [
          { key: 'a', label: 'a', placeholder: 'z. B. 1' },
          { key: 'b', label: 'b', placeholder: 'z. B. −4' },
          { key: 'c', label: 'c', placeholder: 'z. B. 3' }
        ];
    $('#answerFields').innerHTML = fields.map(field => `<div class="answer-field"><label for="answer-${field.key}">${field.label} =</label><input id="answer-${field.key}" type="text" inputmode="decimal" autocomplete="off" placeholder="${field.placeholder}" aria-label="Wert für ${field.label}"></div>`).join('');
    $$('.practice-form-button').forEach(button => {
      const active = button.dataset.practiceForm === state.practiceForm;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    state.checked = false;
    $('#practiceFeedback').className = 'feedback';
    $('#practiceFeedback').textContent = 'Tipp: Lies zuerst den Scheitelpunkt am ganzzahligen Raster ab. Überlege dann, wie breit oder schmal die Parabel ist.';
  }

  function newExercise() {
    state.exercise = createExercise();
    renderPractice();
  }

  function targetAnswers() {
    if (state.practiceForm === 'vertex') return state.exercise.vertex;
    return state.exercise.poly;
  }

  function checkPracticeAnswer() {
    const target = targetAnswers();
    const keys = state.practiceForm === 'vertex' ? ['a', 'd', 'e'] : ['a', 'b', 'c'];
    const entered = {};
    let missing = false;
    keys.forEach(key => {
      const field = $(`#answer-${key}`);
      entered[key] = M.parseGermanNumber(field.value);
      if (!Number.isFinite(entered[key])) { missing = true; field.setAttribute('aria-invalid', 'true'); }
      else field.removeAttribute('aria-invalid');
    });
    if (missing) {
      $('#practiceFeedback').className = 'feedback error';
      $('#practiceFeedback').textContent = 'Bitte gib für alle drei Parameter eine gültige Zahl ein. Du kannst auch ein Dezimalkomma verwenden.';
      return;
    }
    const allCorrect = keys.every(key => M.nearlyEqual(entered[key], target[key], 0.075));
    const feedback = $('#practiceFeedback');
    feedback.className = `feedback ${allCorrect ? 'success' : 'error'}`;
    if (allCorrect) {
      feedback.textContent = 'Richtig! Sehr gut abgelesen. Du hast die Parameter der Funktion erkannt.';
    } else {
      const expected = keys.map(key => `${key} = ${M.formatNumber(target[key], 3)}`).join(' · ');
      feedback.textContent = `Noch nicht ganz. Prüfe besonders den Scheitelpunkt und die Breite der Parabel. Zum Vergleichen: ${expected}.`;
    }
    state.checked = true;
  }

  function showHint() {
    const feedback = $('#practiceFeedback');
    feedback.className = 'feedback';
    feedback.textContent = state.practiceForm === 'vertex'
      ? 'Tipp: Der Scheitelpunkt hat die Koordinaten S(d | e). Gehe vom Scheitelpunkt aus 1 Kästchen nach rechts oder links und vergleiche die Höhenänderung mit a.'
      : 'Tipp: Lies c am Schnittpunkt mit der y-Achse ab. Der Scheitelpunkt hilft dir, a zu bestimmen. Danach kannst du b mit d = −b/(2a) oder b = −2ad berechnen.';
  }

  function loadExample(index) {
    const example = examples[index];
    state.params = { a: example.a, d: example.d, e: example.e };
    state.poly = M.vertexToStandard(state.params);
    state.form = example.form === 'standard' ? 'standard' : 'vertex';
    if (state.form === 'standard') state.poly = M.vertexToStandard(state.params);
    state.lastChanged = null;
    updateSwitches();
    renderControls();
    renderExplorer();
  }

  function reset() {
    state.form = 'vertex';
    state.params = { a: 1, d: 0, e: 0 };
    state.poly = { a: 1, b: 0, c: 0 };
    state.lastChanged = null;
    updateSwitches();
    renderControls();
    renderExplorer();
  }

  function init() {
    renderControls();
    renderExplorer();
    drawGraph('practice', { a: 1, b: 0, c: 0 }, { x: 0, y: 0 }, { label: false });

    $$('[data-screen]').forEach(button => button.addEventListener('click', () => switchScreen(button.dataset.screen)));
    $$('[data-form]').forEach(button => button.addEventListener('click', () => setForm(button.dataset.form)));
    $('#resetButton').addEventListener('click', reset);
    $('#showReference').addEventListener('change', event => { state.showReference = event.target.checked; renderExplorer(); });
    $$('.example-chip').forEach(button => button.addEventListener('click', () => loadExample(Number(button.dataset.example))));
    $$('.practice-form-button').forEach(button => button.addEventListener('click', () => {
      if (state.practiceForm === button.dataset.practiceForm) return;
      state.practiceForm = button.dataset.practiceForm;
      renderPractice();
    }));
    $('#checkAnswer').addEventListener('click', checkPracticeAnswer);
    $('#hintButton').addEventListener('click', showHint);
    $('#newExercise').addEventListener('click', newExercise);
    // Main SVG has no prefix; drawGraph addresses its four layer IDs directly.
    drawGraph('', state.poly, M.getVertex(state.poly), { reference: false });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
