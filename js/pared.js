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
     Quien está de frente sube el brazo y pega la palma a la pantalla, desde adentro. Es una mano dibujada aparte, en
     perspectiva: empieza chiquita (donde está su mano, al fondo), sube junto al hombro y viene hacia ti creciendo cada
     vez más rápido, como lo que se acerca a la cámara; al tocar el vidrio se aplana, se le ponen blancas las yemas y
     se empaña alrededor. El antebrazo es un cono de la manga que va del hombro (lejos, delgado) a la muñeca (cerca,
     ancha), con el hilo rojo en la muñeca. El vidrio no se mueve: aunque ella se mueva un poco, la mano se queda.
     Al quitarse, la mano se regresa y deja en el vidrio la huella empañada. */
  let manoActual = null;
  const ease = (x) => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const entra = (x) => x * x * x; // acelera al acercarse
  const lerp = (a, b, k) => a + (b - a) * k;
  /* la palma vista desde este lado del vidrio: muñeca en (0, 0), dedos hacia arriba; el pulgar hacia adentro */
  function palmaSVG(piel, manga) {
    const dedos = [[-35, -112, 21, 66, -15], [-12, -118, 22, 78, -5], [12, -117, 21, 74, 5], [33, -108, 18, 56, 15]]; // x, y de la base, ancho, largo, ángulo
    const dedo = ([x, y, w, l, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2}" y="${-l}" width="${w}" height="${l + 14}" rx="${w / 2}" fill="${piel}"/><path d="M${-w / 2 + 4} ${-l * .45} h${w - 8}" stroke="rgba(0,0,0,.13)" stroke-width="1.6" stroke-linecap="round"/><ellipse class="pm-yema" cx="0" cy="${-l + w * .55}" rx="${w * .38}" ry="${w * .5}"/></g>`;
    return `<g class="pm-vaho"><ellipse cx="0" cy="-90" rx="118" ry="140"/></g>
      <g class="pm-mano">
        <g transform="translate(-44 -46) rotate(-52)"><rect x="-12" y="-62" width="24" height="76" rx="12" fill="${piel}"/><ellipse class="pm-yema" cx="0" cy="-48" rx="9" ry="12"/></g>
        ${dedos.map(dedo).join('')}
        <path d="M-40 4 C-50 -30 -54 -84 -47 -116 Q0 -128 47 -112 C52 -80 50 -30 40 4 Z" fill="${piel}"/>
        <path d="M-30 -58 Q-6 -40 22 -70" stroke="rgba(0,0,0,.12)" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M-34 -84 Q0 -92 36 -82" stroke="rgba(0,0,0,.1)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <ellipse class="pm-yema pm-suave" cx="8" cy="-24" rx="30" ry="18"/><ellipse class="pm-yema pm-suave" cx="-30" cy="-40" rx="13" ry="22"/>
        <rect x="-43" y="2" width="86" height="40" rx="10" fill="${manga}"/>
        <rect x="-44" y="-3" width="88" height="8" rx="4" fill="#E0303F"/><path d="M30 1 q12 10 6 26" stroke="#E0303F" stroke-width="3" fill="none" stroke-linecap="round"/>
      </g>`;
  }
  function ponerMano(id) {
    if (!capa || manoActual) return;
    const f = capa.querySelector(`.pc-fig[data-id="${id}"]`);
    if (!f) return;
    const brazo = f.querySelector('.pj-brazo[data-l="i"]');
    const piel = brazo?.querySelector('.pj-ante rect[y="-141"]')?.getAttribute('fill') || '#9A6A4C';
    const manga = brazo?.querySelector('.pj-ante rect')?.getAttribute('fill') || '#6A3A52';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'pc-mano');
    svg.innerHTML = `<defs><linearGradient id="pm-sombra" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#140D1C" stop-opacity=".75"/><stop offset="1" stop-color="#140D1C" stop-opacity="0"/></linearGradient></defs>
      <path class="pm-brazo" fill="${manga}"/><path class="pm-brazo-sombra" fill="url(#pm-sombra)"/><g class="pm-g">${palmaSVG(piel, manga)}</g>`;
    capa.appendChild(svg);
    const ondas = document.createElement('div');
    ondas.className = 'pc-palma';
    capa.appendChild(ondas);
    const m = manoActual = { id, f, brazo, svg, ondas, t0: performance.now(), dura: reducido() ? 0 : 1700, regresa: null, raf: 0, toco: false };
    f.classList.add('alza');
    const cuadro = (now) => {
      if (!m.svg.isConnected) return;
      const rc = capa ? capa.getBoundingClientRect() : m.svg.getBoundingClientRect();
      const rf = m.f.getBoundingClientRect(), rb = m.brazo?.getBoundingClientRect() || rf;
      const W = rc.width, H = rc.height;
      m.svg.setAttribute('viewBox', `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
      /* el hombro (lejos) y dónde queda la palma (en el vidrio): del lado del brazo, a la altura de la cara */
      const afuera = (rb.left + rb.width / 2) > (rf.left + rf.width / 2) ? 1 : -1;
      const hx = rb.left + rb.width / 2 - rc.left, hy = rb.top - rc.top + rb.height * .06;
      const fin = { x: Math.min(W * .94, Math.max(W * .06, rf.left - rc.left + rf.width * (afuera > 0 ? .86 : .14))), y: H * .62, k: Math.min(H * .0024, W * .0026), r: afuera * 8 };
      const ini = { x: hx + afuera * rf.width * .02, y: rb.bottom - rc.top - rb.height * .05, k: rf.width / 224 * .16, r: afuera * 4 };
      const medio = { x: hx + afuera * rf.width * .12, y: hy - rf.height * .02, k: ini.k * 1.5, r: afuera * 10 };
      /* el avance: sube (0–.35), viene hacia ti (.35–.9), se aplana en el vidrio (.9–1); al regresar, al revés */
      let p = m.dura ? Math.min(1, (now - m.t0) / m.dura) : 1;
      if (m.regresa) p = Math.max(0, 1 - (now - m.regresa) / (reducido() ? 1 : 900));
      let pos;
      if (p < .35) { const k = ease(p / .35); pos = { x: lerp(ini.x, medio.x, k), y: lerp(ini.y, medio.y, k), k: lerp(ini.k, medio.k, k), r: lerp(ini.r, medio.r, k) }; }
      else { const k = entra(Math.min(1, (p - .35) / .55)); pos = { x: lerp(medio.x, fin.x, k), y: lerp(medio.y, fin.y, k), k: lerp(medio.k, fin.k, k), r: lerp(medio.r, fin.r, k) }; }
      const aplasta = p >= .9 ? 1 + Math.sin(Math.min(1, (p - .9) / .1) * Math.PI) * .035 : 1;
      if (p >= .9 && !m.toco && !m.regresa) {
        m.toco = true; m.svg.classList.add('toca');
        m.ondas.innerHTML = '<i></i><i></i><i></i>';
        m.ondas.style.left = pos.x + 'px'; m.ondas.style.top = (pos.y - 80 * pos.k) + 'px';
        m.ondas.style.setProperty('--k', pos.k.toFixed(3));
        if (typeof Sonido !== 'undefined') Sonido.efecto('tic');
      }
      const g = m.svg.querySelector('.pm-g');
      g.setAttribute('transform', `translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) rotate(${pos.r.toFixed(2)}) scale(${(pos.k * aplasta * afuera).toFixed(4)} ${(pos.k / aplasta).toFixed(4)})`);
      m.afuera = afuera;
      /* el antebrazo: del hombro a la muñeca, ancho según qué tan cerca está cada punta */
      const rad = pos.r * Math.PI / 180, wx = pos.x + Math.sin(rad) * -22 * pos.k, wy = pos.y + Math.cos(rad) * 22 * pos.k;
      const a1 = (rf.width / 224) * 7.5, a2 = 40 * pos.k;
      const dx = wx - hx, dy = wy - hy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const cx = (hx + wx) / 2 + nx * L * .12 * afuera, cy = (hy + wy) / 2 + ny * L * .12 * afuera; // un codo apenas
      const d = `M${hx + nx * a1} ${hy + ny * a1} Q${cx + nx * (a1 + a2) / 2} ${cy + ny * (a1 + a2) / 2} ${wx + nx * a2} ${wy + ny * a2} L${wx - nx * a2} ${wy - ny * a2} Q${cx - nx * (a1 + a2) / 2} ${cy - ny * (a1 + a2) / 2} ${hx - nx * a1} ${hy - ny * a1} Z`;
      m.svg.querySelector('.pm-brazo').setAttribute('d', d);
      m.svg.querySelector('.pm-brazo-sombra').setAttribute('d', d);
      const gr = m.svg.querySelector('#pm-sombra');
      gr.setAttribute('x1', hx); gr.setAttribute('y1', hy); gr.setAttribute('x2', wx); gr.setAttribute('y2', wy);
      m.svg.style.opacity = p < .04 ? p / .04 : 1;
      if (m.regresa && p <= 0) { m.svg.remove(); m.f.classList.remove('alza'); return; }
      m.raf = requestAnimationFrame(cuadro);
    };
    m.raf = requestAnimationFrame(cuadro);
  }
  /* la mano se regresa; en el vidrio queda la huella empañada, que se va borrando */
  function soltarMano() {
    const m = manoActual; manoActual = null;
    if (!m) return;
    m.svg.classList.remove('toca');
    if (m.toco) { // la huella: la palma de siempre (el pulgar hacia adentro)
      m.ondas.classList.add('huella');
      m.ondas.innerHTML = `<svg viewBox="0 0 64 80" style="transform: scaleX(${-(m.afuera || 1)})"><path d="M18 78 Q6 60 8 44 L6 22 Q6 16 11 16 Q15 16 16 22 L18 38 L17 10 Q17 4 22 4 Q27 4 27 10 L28 36 L30 6 Q30 0 35 0 Q40 0 40 6 L39 36 L43 12 Q44 7 48 7 Q53 8 52 14 L49 42 L54 32 Q57 27 61 30 Q63 33 60 39 L52 58 Q46 72 36 78Z"/></svg>`;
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
