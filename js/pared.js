/* Hilo Rojo · «Del otro lado»: lo que hace falta para romper la cuarta pared (historia extra extra_otro.js).
   2.5D con CSS, sin librerías: la cámara se acerca a alguien de la escena (zoom), el fondo se aleja y se desenfoca,
   y los personajes voltean hacia la pantalla en primer plano (cerca), con la cabeza siguiendo el puntero o el dedo.
   También: la mano en el vidrio, el hilo que cruza la pantalla y la caja de texto empujada.
   Los nodos lo piden con `pared: { zoom, cerca: [ids], habla, vidrio, hilo, caja }` (el motor lo guarda en s.pared
   para que «Continuar» vuelva igual) y el nodo `{ tipo: 'pared', accion: 'nombre' }` pregunta tu nombre.
   Lo que la página «sabe» de quien juega se lee aquí mismo, en el aparato, y no se manda a ningún lado.
   El nombre vive solo en memoria: no entra al estado guardado y se olvida al terminar o al salir. */
const Pared = (() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  let capa = null, actual = {}, nombre = null, bateria = null, mover = null;

  /* ---------- Lo que la página puede saber sin preguntar ---------- */
  function preparar() {
    try { navigator.getBattery?.().then(b => { bateria = { nivel: Math.round(b.level * 100), carga: b.charging }; }).catch(() => {}); } catch (e) { /* no hay */ }
  }
  const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const partida = () => leer('hilorojo:v1');
  /* Los finales de la historia principal que ya viste (la libreta los anota) */
  const finales = () => (leer('hilorojo:libreta')?.finales?.principal) || [];
  const conPartida = () => { const p = partida(); return !!(p && p.m && Object.keys(p.m).length) || finales().length > 0; };
  function hora() {
    const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
    const franja = h < 6 ? 'de la madrugada' : h < 12 ? 'de la mañana' : h < 19 ? 'de la tarde' : 'de la noche';
    return { texto: `${h % 12 || 12}:${m} ${franja}`, h };
  }
  function idioma() {
    const l = (navigator.language || '').toLowerCase();
    if (l === 'es-mx') return 'español de México';
    if (l.startsWith('es')) return 'español';
    if (l.startsWith('en')) return 'inglés';
    return l || 'un idioma que no reconozco';
  }
  const modo = () => (typeof Entrada !== 'undefined' ? Entrada.modo() : 'teclado');
  const minutos = () => Math.max(1, Math.round(performance.now() / 60000));
  const vertical = () => innerHeight > innerWidth;
  const extras = () => (typeof Motor !== 'undefined' && typeof EXTRAS !== 'undefined' ? Motor.encontradas().filter(id => EXTRAS[id]).length : 0);
  const notas = () => (typeof Notas !== 'undefined' ? { n: Notas.cuantas(), candado: Notas.conCandado() } : { n: 0, candado: false });

  /* ---------- Capa de primer plano ---------- */
  function crearCapa() {
    if (capa) return capa;
    capa = document.createElement('div');
    capa.className = 'pared';
    capa.setAttribute('aria-hidden', 'true');
    capa.innerHTML = '<div class="pc-figs"></div><svg class="pc-hilo" preserveAspectRatio="none"><path/></svg>';
    $('#escenario').after(capa);
    mover = (e) => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      capa.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
      capa.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
      capa.style.setProperty('--tx', (x * 10).toFixed(1) + 'px');
    };
    addEventListener('pointermove', mover);
    addEventListener('pointerdown', mover);
    return capa;
  }
  /* Medio cuerpo, de frente: el mismo personaje de siempre, recortado de la cabeza a la cadera */
  const figura = (id) => `<div class="pc-fig entra" data-id="${id}"><div class="pc-giro"><svg viewBox="-112 -392 224 300" aria-hidden="true">${Personajes.dibujar(id, {})}</svg></div></div>`;

  function aplicar(cfg, el) {
    cfg = cfg || {};
    const lienzo = () => $('#escenario .lienzo:last-child');
    /* La cámara se acerca a alguien de la escena */
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const l = lienzo();
      if (!l) return;
      const a = cfg.zoom && l.querySelector(`.actor[data-id="${cfg.zoom}"]`);
      if (a) {
        const r = a.getBoundingClientRect(), rl = l.getBoundingClientRect();
        l.style.transformOrigin = `${((r.left + r.width / 2 - rl.left) / rl.width * 100).toFixed(1)}% ${((r.top + r.height * .3 - rl.top) / rl.height * 100).toFixed(1)}%`;
        l.classList.add('pared-zoom');
      } else if (l.classList.contains('pared-zoom')) { l.classList.remove('pared-zoom'); setTimeout(() => { if (!l.classList.contains('pared-zoom')) l.style.transformOrigin = ''; }, 2700); }
    }));
    const cerca = cfg.cerca || [];
    if (!cerca.length && !cfg.hilo) { quitarCapa(); }
    else {
      const c = crearCapa(), figs = $('.pc-figs', c);
      c.classList.toggle('con-cerca', cerca.length > 0);
      figs.querySelectorAll('.pc-fig').forEach(f => { if (!cerca.includes(f.dataset.id)) { f.classList.add('entra'); setTimeout(() => f.remove(), 900); } });
      cerca.forEach((id, i) => {
        let f = figs.querySelector(`.pc-fig[data-id="${id}"]`);
        if (!f) { figs.insertAdjacentHTML('beforeend', figura(id)); f = figs.lastElementChild; requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('entra'))); }
        f.dataset.lugar = cerca.length === 1 ? 'centro' : i === 0 ? 'izq' : 'der';
      });
      habla(cfg.habla);
      /* La mano en el vidrio */
      const quienVidrio = cfg.vidrio === true ? 'yare' : cfg.vidrio;
      if (quienVidrio) { if (!manoActual || manoActual.id !== quienVidrio) { soltarMano(); setTimeout(() => ponerMano(quienVidrio), 500); } } // espera a que voltee
      else soltarMano();
      hilo(!!cfg.hilo);
    }
    if (el?.caja) el.caja.classList.toggle('pared-empujada', cfg.caja === 'empujada');
    actual = cfg;
  }
  /* Quien habla queda al frente; quien calla, un poco atrás y en la sombra */
  function habla(quien) {
    if (!capa) return;
    const figs = capa.querySelectorAll('.pc-fig');
    figs.forEach(f => { f.classList.toggle('calla', figs.length > 1 && !!quien && f.dataset.id !== quien); f.classList.toggle('hablando', f.dataset.id === quien); });
  }
  /* El hilo rojo de la muñeca de Yare sale de la pantalla, hacia quien juega. Sigue a la muñeca cuadro por cuadro
     (al hablar, Yare mueve el brazo). */
  let hiloRaf = null;
  function trazar(svg) {
    if (!capa) return;
    const rc = capa.getBoundingClientRect();
    const mu = capa.querySelector('.pc-fig[data-id="yare"] .pj-brazo[data-l="i"] rect[fill="#E0303F"]');
    const r = mu ? mu.getBoundingClientRect() : { left: rc.left + rc.width * .7, top: rc.top + rc.height * .6, width: 0, height: 0 };
    const x0 = r.left - rc.left + r.width / 2, y0 = r.top - rc.top + r.height / 2, W = rc.width, H = rc.height + 40;
    svg.setAttribute('viewBox', `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
    $('path', svg).setAttribute('d', `M${x0.toFixed(1)} ${y0.toFixed(1)} C${(x0 + 30).toFixed(1)} ${(y0 + 90).toFixed(1)} ${(W * .56).toFixed(1)} ${(H * .72).toFixed(1)} ${(W * .5).toFixed(1)} ${H.toFixed(1)}`);
  }
  function hilo(si) {
    const svg = capa && $('.pc-hilo', capa);
    cancelAnimationFrame(hiloRaf);
    if (!svg) return;
    if (!si) { svg.classList.remove('visible'); return; }
    if (svg.classList.contains('visible')) { const ciclo = () => { trazar(svg); hiloRaf = requestAnimationFrame(ciclo); }; ciclo(); return; }
    setTimeout(() => { // cuando Yare ya volteó
      trazar(svg); svg.classList.add('visible');
      const ciclo = () => { if (!svg.isConnected) return; trazar(svg); hiloRaf = requestAnimationFrame(ciclo); };
      if (!reducido()) ciclo();
    }, reducido() ? 0 : 1200);
  }
  /* ---------- La mano en el vidrio ----------
     Quien está de frente sube el brazo y pega la palma a la pantalla, desde adentro. La mano es sencilla, como la
     dibujó el equipo: una manopla (los cuatro dedos juntos y el pulgar aparte), con su contorno y dos rayitas.
     El movimiento sale de un video de referencia: la mano sube doblada y de canto junto al hombro, gira hacia ti
     mientras avanza, crece (lo que se acerca a la cámara), se frena suave al tocar y se queda pegada, moviéndose
     apenas. El antebrazo va del hombro (lejos, delgado) a la muñeca (cerca, ancha), con el hilo rojo en la muñeca.
     El vidrio no se mueve: aunque ella se mueva un poco, la mano se queda. Al quitarla, se regresa rápido, de canto,
     y deja en el vidrio la huella empañada. */
  let manoActual = null;
  const suave = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; // arranca y frena despacio
  const sale = (x) => 1 - Math.pow(1 - x, 3);
  const lerp = (a, b, k) => a + (b - a) * k;
  /* la palma, de frente, vista desde este lado del vidrio: muñeca en (0, 0), dedos hacia arriba, pulgar a la derecha */
  const MANOPLA = 'M0 0 C-30 1 -52 -20 -58 -50 C-66 -88 -76 -124 -74 -150 C-72 -174 -42 -188 -12 -197 C8 -202 22 -191 25 -170 L30 -113 C35 -130 46 -146 60 -149 C73 -151 80 -142 76 -128 C70 -101 57 -62 44 -36 C35 -15 23 0 0 0 Z';
  function palmaSVG(piel, linea) {
    return `<g class="pm-vaho"><ellipse cx="0" cy="-96" rx="112" ry="130"/></g>
      <g class="pm-mano">
        <path d="${MANOPLA}" fill="${piel}" stroke="${linea}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M-63 -96 C-40 -106 -14 -122 9 -131" stroke="${linea}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M9 -98 C8 -84 7 -70 5 -57" stroke="${linea}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M-40 -10 Q-4 4 34 -10" stroke="#E0303F" stroke-width="5" fill="none" stroke-linecap="round"/>
      </g>`;
  }
  function ponerMano(id) {
    if (!capa || manoActual) return;
    const f = capa.querySelector(`.pc-fig[data-id="${id}"]`);
    if (!f) return;
    const brazo = f.querySelector('.pj-brazo[data-l="i"]');
    const piel = brazo?.querySelector('.pj-ante rect[y="-141"]')?.getAttribute('fill') || '#9A6A4C';
    const manga = brazo?.querySelector('.pj-ante rect')?.getAttribute('fill') || '#6A3A52';
    const linea = 'rgba(28, 18, 34, .78)'; // el trazo de lápiz
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'pc-mano');
    svg.innerHTML = `<path class="pm-brazo" fill="${manga}" stroke="${linea}" stroke-width="2.4" stroke-linejoin="round"/><g class="pm-g">${palmaSVG(piel, linea)}</g>`;
    capa.appendChild(svg);
    const ondas = document.createElement('div');
    ondas.className = 'pc-palma';
    capa.appendChild(ondas);
    const m = manoActual = { id, f, brazo, svg, ondas, t0: performance.now(), dura: reducido() ? 0 : 1500, regresa: null, raf: 0, toco: false };
    f.classList.add('alza');
    /* la pose a lo largo de la ida: p de 0 (en la cadera) a 1 (en el vidrio) */
    const pose = (p, ini, medio, fin) => {
      if (p < .42) { // sube doblada, de canto, junto al hombro
        const q = suave(p / .42);
        return { x: lerp(ini.x, medio.x, q), y: lerp(ini.y, medio.y, q), k: lerp(ini.k, medio.k, q), r: lerp(ini.r, medio.r, q), ancho: .3 };
      }
      const q = (p - .42) / .58, avanza = suave(q);
      return { // gira hacia ti mientras viene, y se frena al llegar
        x: lerp(medio.x, fin.x, avanza), y: lerp(medio.y, fin.y, avanza),
        k: lerp(medio.k, fin.k, avanza * avanza * (3 - 2 * avanza) * .25 + avanza * .75),
        r: lerp(medio.r, fin.r, avanza), ancho: lerp(.3, 1, sale(Math.min(1, q / .6)))
      };
    };
    const cuadro = (now) => {
      if (!m.svg.isConnected) return;
      const rc = capa ? capa.getBoundingClientRect() : m.svg.getBoundingClientRect();
      const rf = m.f.getBoundingClientRect(), rb = m.brazo?.getBoundingClientRect() || rf;
      const W = rc.width, H = rc.height;
      m.svg.setAttribute('viewBox', `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
      /* el hombro (lejos) y dónde queda la palma (en el vidrio): del lado del brazo, a la altura de la cara */
      const afuera = (rb.left + rb.width / 2) > (rf.left + rf.width / 2) ? 1 : -1;
      const hx = rb.left + rb.width / 2 - rc.left, hy = rb.top - rc.top + rb.height * .06;
      const fin = { x: Math.min(W * .94, Math.max(W * .06, rf.left - rc.left + rf.width * (afuera > 0 ? .86 : .14))), y: H * .62, k: Math.min(H * .0022, W * .0024), r: afuera * 6 };
      const ini = { x: hx + afuera * rf.width * .02, y: rb.bottom - rc.top - rb.height * .05, k: rf.width / 224 * .14, r: afuera * 30 };
      const medio = { x: hx + afuera * rf.width * .1, y: hy - rf.height * .03, k: ini.k * 1.6, r: afuera * -12 };
      let p = m.dura ? Math.min(1, (now - m.t0) / m.dura) : 1;
      if (m.regresa) p = 1 - Math.min(1, (now - m.regresa) / (reducido() ? 1 : 650)); // de regreso, rápido
      const pos = pose(p, ini, medio, fin);
      /* pegada: se queda casi quieta, con el pulso de quien sostiene la mano en alto */
      if (p >= 1 && !m.regresa) { const t = (now - m.t0) / 1000; pos.x += Math.sin(t * 1.3) * 1.6; pos.y += Math.cos(t * .9) * 1.2; }
      const aplasta = m.toco && !m.regresa ? 1 + Math.max(0, Math.sin(Math.min(1, (now - m.toco) / 260) * Math.PI)) * .03 : 1;
      if (p >= .97 && !m.toco && !m.regresa) {
        m.toco = now; m.svg.classList.add('toca');
        m.ondas.innerHTML = '<i></i><i></i><i></i>';
        m.ondas.style.left = pos.x + 'px'; m.ondas.style.top = (pos.y - 96 * pos.k) + 'px';
        m.ondas.style.setProperty('--k', pos.k.toFixed(3));
        if (typeof Sonido !== 'undefined') Sonido.efecto('tic');
      }
      const lado = -afuera; // el pulgar hacia quien la mueve
      m.lado = lado;
      const g = m.svg.querySelector('.pm-g');
      g.setAttribute('transform', `translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) rotate(${pos.r.toFixed(2)}) scale(${(pos.k * aplasta * pos.ancho * lado).toFixed(4)} ${(pos.k / aplasta).toFixed(4)})`);
      /* el antebrazo: del hombro a la muñeca, ancho según qué tan cerca está cada punta */
      const rad = pos.r * Math.PI / 180, wx = pos.x + Math.sin(rad) * -14 * pos.k, wy = pos.y + Math.cos(rad) * 14 * pos.k;
      const a1 = (rf.width / 224) * 7, a2 = 36 * pos.k * (.55 + .45 * pos.ancho);
      const dx = wx - hx, dy = wy - hy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const cx = (hx + wx) / 2 + nx * L * .1 * afuera, cy = (hy + wy) / 2 + ny * L * .1 * afuera; // un codo apenas
      const d = `M${hx + nx * a1} ${hy + ny * a1} Q${cx + nx * (a1 + a2) / 2} ${cy + ny * (a1 + a2) / 2} ${wx + nx * a2} ${wy + ny * a2} L${wx - nx * a2} ${wy - ny * a2} Q${cx - nx * (a1 + a2) / 2} ${cy - ny * (a1 + a2) / 2} ${hx - nx * a1} ${hy - ny * a1} Z`;
      m.svg.querySelector('.pm-brazo').setAttribute('d', d);
      m.svg.style.opacity = p < .05 ? p / .05 : 1;
      if (m.regresa && p <= 0) { m.svg.remove(); m.f.classList.remove('alza'); return; }
      m.raf = requestAnimationFrame(cuadro);
    };
    m.raf = requestAnimationFrame(cuadro);
  }
  /* la mano se regresa; en el vidrio queda la huella empañada (la misma manopla), que se va borrando */
  function soltarMano() {
    const m = manoActual; manoActual = null;
    if (!m) return;
    m.svg.classList.remove('toca');
    if (m.toco) {
      m.ondas.classList.add('huella');
      m.ondas.innerHTML = `<svg viewBox="-84 -206 168 212" style="transform: scaleX(${m.lado || 1})"><path d="${MANOPLA}"/></svg>`;
      setTimeout(() => m.ondas.remove(), 4200);
    } else m.ondas.remove();
    m.regresa = performance.now();
    if (reducido()) { m.svg.remove(); m.f.classList.remove('alza'); }
  }
  /* quien te retiene la caja (motor.js, retener) contesta a tu clic con el cuerpo: se inclina hacia ti o, si le
     picas sin parar, se sacude */
  function reacciona(id, tipo) {
    const f = capa?.querySelector(`.pc-fig[data-id="${id}"]`);
    if (!f || reducido()) return;
    f.classList.remove('reacciona', 'reacciona-prisa'); void f.offsetWidth;
    f.classList.add(tipo === 'prisa' ? 'reacciona-prisa' : 'reacciona');
  }

  function quitarCapa() {
    if (!capa) return;
    if (manoActual) { cancelAnimationFrame(manoActual.raf); manoActual = null; }
    const c = capa; capa = null; cancelAnimationFrame(hiloRaf);
    removeEventListener('pointermove', mover); removeEventListener('pointerdown', mover);
    c.classList.add('fuera');
    setTimeout(() => c.remove(), reducido() ? 0 : 1100);
  }
  function quitar() {
    quitarCapa();
    $('#escenario .lienzo.pared-zoom')?.classList.remove('pared-zoom');
    $('#caja')?.classList.remove('pared-empujada');
    actual = {}; nombre = null;
  }

  /* ---------- ¿Cómo te llamas? ----------
     El nombre no entra al estado guardado (s): vive en esta variable y se borra al terminar. */
  function preguntarNombre(n, s, el, listo) {
    el.caja.classList.remove('visible');
    el.panel.className = 'panel visible pared-nombre';
    el.panel.innerHTML = `<div class="pn-caja">
        <p class="pn-quien">Yare</p>
        <p class="pn-pregunta">¿Cómo te llamas?</p>
        <input id="pn-nombre" type="text" maxlength="24" autocomplete="off" spellcheck="false" aria-label="Tu nombre" placeholder="Escribe aquí…">
        <p class="pn-msj" role="status"></p>
        <div class="botones"><button class="boton" data-a="dar" disabled>Decírselo</button><button class="boton vacio" data-a="no">Prefiero no decirte</button></div>
        <p class="pn-letra">No se guarda: esta historia lo olvida en cuanto termina o la cierras.</p>
      </div>`;
    const inp = $('#pn-nombre', el.panel), dar = $('[data-a="dar"]', el.panel), msj = $('.pn-msj', el.panel);
    let intentos = 0;
    inp.addEventListener('input', () => { dar.disabled = !inp.value.trim(); msj.textContent = ''; });
    inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && !dar.disabled) dar.click(); });
    el.panel.addEventListener('click', (e) => e.stopPropagation());
    setTimeout(() => inp.focus({ preventScroll: true }), 300);
    const fin = (v) => { s.m.nombre = v; s.tejido.nombre = v; el.panel.className = 'panel'; el.panel.innerHTML = ''; listo(); };
    dar.addEventListener('click', () => {
      const v = inp.value.trim().replace(/\s+/g, ' ');
      if (typeof Notas !== 'undefined' && Notas.grosera(v)) {
        intentos++;
        msj.textContent = intentos > 1 ? '«Ya. Si no me lo quieres decir, está bien.»' : '«Jaja. Ese no es un nombre.»';
        inp.value = ''; dar.disabled = true; inp.focus();
        return;
      }
      nombre = v;
      fin('dio');
    });
    $('[data-a="no"]', el.panel).addEventListener('click', () => { nombre = null; fin('no'); });
  }

  return {
    aplicar, habla, quitar, reacciona, preparar, nombre: () => nombre, olvidar: () => { nombre = null; },
    partida, finales, conPartida, hora, idioma, modo, minutos, vertical, extras, notas, bateria: () => bateria,
    acciones: { nombre: preguntarNombre }
  };
})();
