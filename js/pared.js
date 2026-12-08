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
      c.querySelector('.pc-palma')?.remove();
      if (cfg.vidrio) {
        const f = figs.querySelector(`.pc-fig[data-id="${cfg.vidrio === true ? 'yare' : cfg.vidrio}"]`);
        const p = document.createElement('div');
        p.className = 'pc-palma';
        p.innerHTML = '<i></i><i></i><i></i><svg viewBox="0 0 60 80"><path d="M18 78 Q6 60 8 44 L6 22 Q6 16 11 16 Q15 16 16 22 L18 38 L17 10 Q17 4 22 4 Q27 4 27 10 L28 36 L30 6 Q30 0 35 0 Q40 0 40 6 L39 36 L43 12 Q44 7 48 7 Q53 8 52 14 L49 42 L54 32 Q57 27 61 30 Q63 33 60 39 L52 58 Q46 72 36 78Z"/></svg>';
        c.appendChild(p);
        requestAnimationFrame(() => {
          const r = f?.getBoundingClientRect(), rc = c.getBoundingClientRect();
          p.style.left = r ? `${r.left - rc.left + r.width * (f.dataset.lugar === 'izq' ? .72 : .3)}px` : '50%';
          p.style.top = r ? `${r.top - rc.top + r.height * .5}px` : '50%';
        });
      }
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
  function quitarCapa() {
    if (!capa) return;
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
    aplicar, habla, quitar, preparar, nombre: () => nombre, olvidar: () => { nombre = null; },
    partida, finales, conPartida, hora, idioma, modo, minutos, vertical, extras, notas, bateria: () => bateria,
    acciones: { nombre: preguntarNombre }
  };
})();
