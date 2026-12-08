/* Hilo Rojo · minijuegos de las historias extra (nodo { tipo: 'juego', juego: 'crater' | 'bandeja' | 'llamada' | 'grupo' | 'puntadas' }).
   Cada uno es un momento que se juega con las manos, no solo se lee:
     crater   · Toño: una partida de Cráter (juntar gemas y esquivar meteoros) antes de que le escriban.
     bandeja  · Iker: los mensajes de la cuenta llegan solos, uno tras otro, y los seguidores suben con cada publicación.
     llamada  · Chela: la llamada en vivo, con su timbre, la voz, Tere a un lado y un botón rojo para colgar.
     grupo    · Dulce: el grupo del salón no para; hay que alcanzar a capturar lo importante antes de que se pierda.
     puntadas · Mari: bordar al ritmo para calmarse mientras el celular vibra cada vez más.
   Se juegan con teclado, con el dedo o con el mando (Entrada traduce el mando a flechas, Enter y números). */
const Minijuegos = (() => {
  'use strict';
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  const esc = (t) => Motor.esc(t), fmt = (t) => Motor.formato(t), val = (v, s) => typeof v === 'function' ? v(s) : v;
  const modo = () => Entrada.modo();
  /* Lo que dice cómo se juega sale de Entrada (teclado, táctil o mando), nunca fijo */
  const como = (m) => m[modo()] || m.teclado;
  const kbd = (t) => `<kbd>${t}</kbd>`;

  function abrir(el, clase, html) {
    el.panel.className = `panel visible juego ${clase}`;
    el.panel.innerHTML = html;
    el.caja.classList.remove('visible');
    return el.panel;
  }
  /* Pantalla de entrada de cada minijuego: qué es y cómo se juega. Se cierra con el botón (o Enter / A). */
  function intro(p, datos) {
    return new Promise(res => {
      const caja = document.createElement('div');
      caja.className = 'mj-intro';
      const pintar = () => { caja.innerHTML = `<p class="sup">${esc(datos.sup)}</p><h2>${esc(datos.titulo)}</h2><p>${datos.texto}</p><p class="mj-controles">${como(datos.controles)}</p><button class="boton" data-a="jugar">${esc(datos.boton || 'Jugar')}</button>`; };
      pintar();
      Entrada.alCambiar(() => { if (caja.isConnected) pintar(); });
      p.appendChild(caja);
      const ir = (e) => { if (e) e.stopPropagation(); if (!caja.isConnected) return; caja.remove(); removeEventListener('keydown', tecla, true); res(); };
      const tecla = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ir(); } };
      caja.addEventListener('click', (e) => { if (e.target.closest('[data-a="jugar"]')) ir(e); });
      addEventListener('keydown', tecla, true);
      requestAnimationFrame(() => caja.querySelector('.boton')?.focus({ preventScroll: true }));
    });
  }
  /* Pantalla de cierre: un resumen y un botón para seguir con la historia. */
  function cierre(p, html, boton = 'Seguir') {
    return new Promise(res => {
      const caja = document.createElement('div');
      caja.className = 'mj-intro mj-fin';
      caja.innerHTML = `${html}<button class="boton" data-a="seguir">${esc(boton)}</button>`;
      p.appendChild(caja);
      const ir = (e) => { if (e) e.stopPropagation(); removeEventListener('keydown', tecla, true); res(); };
      const tecla = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ir(); } };
      caja.querySelector('.boton').addEventListener('click', ir);
      setTimeout(() => { addEventListener('keydown', tecla, true); caja.querySelector('.boton')?.focus({ preventScroll: true }); }, 500);
    });
  }
  /* Un ciclo por cuadro que se pausa si la pestaña se oculta (así no se juega solo en segundo plano) */
  function ciclo(paso) {
    let t0 = performance.now(), raf = null, vivo = true;
    const f = (t) => { if (!vivo) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t; if (!document.hidden) paso(dt); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => { vivo = false; cancelAnimationFrame(raf); };
  }

  /* =====================================================================================================
     CRÁTER · Toño juega la «lluvia de meteoros»: las gemas caen, los meteoros también.
     ===================================================================================================== */
  const GEMA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10l5 6.5L12 22 2 9.5z" fill="#F6C177" stroke="#FFF3D6" stroke-width="1.2" stroke-linejoin="round"/><path d="M2 9.5h20M7 3l5 19M17 3l-5 19M9.5 9.5L12 3l2.5 6.5" fill="none" stroke="#C98A3E" stroke-width=".9"/></svg>';
  const METEORO = '<svg viewBox="0 0 40 60" aria-hidden="true"><path d="M20 4 C10 18 8 26 9 36" stroke="#F2B6A0" stroke-opacity=".35" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M27 6 C22 18 23 28 26 36" stroke="#F2B6A0" stroke-opacity=".25" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="20" cy="42" r="14" fill="#5A4468" stroke="#8E6E9E" stroke-width="2"/><circle cx="15" cy="39" r="3.5" fill="#43324F"/><circle cx="25" cy="46" r="2.5" fill="#43324F"/><circle cx="23" cy="36" r="1.8" fill="#43324F"/></svg>';
  const NAVE = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4 L44 46 L30 38 L16 46 Z" fill="#FBE9DD" stroke="#C76D7E" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="26" r="5" fill="#4A3558"/><path class="cr-fuego" d="M24 44 L30 58 L36 44" fill="#E0303F"/></svg>';

  async function crater(n, s, el, listo) {
    const base = val(n.gemas, s) ?? 35, DURA = n.dura || 40, META = n.meta || 800;
    const p = abrir(el, 'crater', `<div class="cr-caja">
        <div class="cr-hud"><span class="cr-gemas">${GEMA}<b>${base}</b><small>/ ${META}</small></span><span class="cr-nivel">Nivel 12 · Lluvia de meteoros</span><span class="cr-tiempo" aria-hidden="true"><i></i></span></div>
        <div class="cr-arena"><div class="cr-fondo"></div><div class="cr-nave">${NAVE}</div><div class="cr-chat" aria-live="polite"></div></div>
      </div>`);
    const arena = p.querySelector('.cr-arena'), nave = p.querySelector('.cr-nave'), cuenta = p.querySelector('.cr-gemas b'), barra = p.querySelector('.cr-tiempo i'), chat = p.querySelector('.cr-chat');
    Sonido.musica('arcade');
    await intro(p, { sup: 'Cráter', titulo: 'Lluvia de meteoros', boton: 'Jugar',
      texto: `Junta todas las gemas que puedas en ${DURA} segundos. Si te pega un meteoro, se te caen diez.`,
      controles: { teclado: `${kbd('←')} ${kbd('→')} para moverte`, tactil: 'Arrastra el dedo para moverte', mando: 'Stick o cruceta para moverte' } });
    let W = 1, A = 1;
    const medir = () => { const r = arena.getBoundingClientRect(); W = r.width; A = r.height; };
    medir(); addEventListener('resize', medir);
    let x = .5, dir = 0, meta = null, t = 0, ganadas = 0, ultG = 0, ultM = .6, golpe = 0, chats = 0;
    const objs = [];
    const teclas = { l: false, r: false };
    const kd = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') teclas.l = true; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') teclas.r = true; if (/^Arrow/.test(e.key)) e.preventDefault(); };
    const ku = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') teclas.l = false; if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') teclas.r = false; };
    addEventListener('keydown', kd); addEventListener('keyup', ku);
    const dedo = (e) => { const r = arena.getBoundingClientRect(); meta = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
    arena.addEventListener('pointerdown', (e) => { arena.setPointerCapture?.(e.pointerId); dedo(e); });
    arena.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') dedo(e); });
    arena.addEventListener('pointerup', () => { meta = null; });
    const flota = (txt, cx, cy, clase) => { const d = document.createElement('span'); d.className = 'cr-flota ' + clase; d.textContent = txt; d.style.left = cx + 'px'; d.style.top = cy + 'px'; arena.appendChild(d); setTimeout(() => d.remove(), 900); };
    const mensaje = (de, txt) => { const d = document.createElement('p'); d.innerHTML = `<b>${esc(de)}</b> ${esc(txt)}`; chat.appendChild(d); setTimeout(() => d.classList.add('fuera'), 5200); setTimeout(() => d.remove(), 6000); };
    const nuevo = (tipo) => {
      const d = document.createElement('div');
      d.className = 'cr-obj ' + tipo;
      d.innerHTML = tipo === 'gema' ? GEMA : METEORO;
      arena.appendChild(d);
      const k = 1 + t / DURA; // se pone más difícil
      objs.push({ tipo, d, x: .06 + Math.random() * .88, y: -.08, v: (tipo === 'gema' ? .3 : .36) * k * (.85 + Math.random() * .35), giro: Math.random() * 360 });
    };
    await new Promise(fin => {
      const parar = ciclo((dt) => {
        t += dt;
        const vel = 1.25;
        if (meta !== null) x += Math.max(-vel * dt * 1.6, Math.min(vel * dt * 1.6, (meta - x) * 12 * dt));
        else x += ((teclas.r ? 1 : 0) - (teclas.l ? 1 : 0)) * vel * dt;
        x = Math.max(.05, Math.min(.95, x));
        dir += (((teclas.r ? 1 : 0) - (teclas.l ? 1 : 0)) * 12 - dir) * Math.min(1, dt * 8);
        nave.style.transform = `translate(${(x * W - 28).toFixed(1)}px, 0) rotate(${dir.toFixed(1)}deg)`;
        if (t - ultG > .48 / (1 + t / DURA * .6)) { ultG = t; nuevo('gema'); }
        if (t - ultM > 1.05 / (1 + t / DURA)) { ultM = t; nuevo('meteoro'); }
        const ny = .9; // altura de la nave (fracción del alto de la arena)
        for (let i = objs.length - 1; i >= 0; i--) {
          const o = objs[i];
          o.y += o.v * dt; o.giro += dt * 90;
          o.d.style.transform = `translate(${(o.x * W - 18).toFixed(1)}px, ${(o.y * A - 18).toFixed(1)}px)${o.tipo === 'gema' ? ` rotate(${Math.sin(o.giro / 30) * 12}deg)` : ''}`;
          const cerca = Math.abs(o.x - x) * W < (o.tipo === 'gema' ? 36 : 30) && Math.abs(o.y - ny) * A < 30;
          if (cerca) {
            if (o.tipo === 'gema') { ganadas += 5; Sonido.efecto('gema'); flota('+5', o.x * W, o.y * A - 10, 'mas'); }
            else { const quita = Math.min(10, ganadas); ganadas -= quita; golpe = .35; Sonido.efecto('choque'); flota(quita ? `−${quita}` : '¡Uy!', o.x * W, o.y * A - 10, 'menos'); if (!reducido()) arena.classList.add('golpe'); setTimeout(() => arena.classList.remove('golpe'), 300); }
            o.d.remove(); objs.splice(i, 1); cuenta.textContent = base + ganadas; continue;
          }
          if (o.y > 1.1) { o.d.remove(); objs.splice(i, 1); }
        }
        if (golpe > 0) golpe -= dt;
        nave.classList.toggle('herida', golpe > 0);
        barra.style.transform = `scaleX(${Math.max(0, 1 - t / DURA)})`;
        /* alguien mira la partida */
        if (chats === 0 && t > DURA - 13) { chats++; mensaje('Sistema', 'Lobo_Real (nivel 87) está viendo tu partida.'); }
        if (chats === 1 && t > DURA - 7) { chats++; mensaje('Lobo_Real', ganadas > 60 ? 'uff q manos 🔥' : 'no esta mal eh'); Sonido.efecto('notif'); }
        if (t >= DURA) { parar(); fin(); }
      });
    });
    removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', medir);
    objs.forEach(o => o.d.remove());
    s.m.gemasPartida = ganadas; s.m.gemas = base + ganadas;
    Sonido.musica(null);
    await cierre(p, `<p class="sup">Fin de la partida</p><h2>+${ganadas} gemas</h2><p>Ahora tienes <b>${base + ganadas}</b>. Te faltan <b>${Math.max(0, META - base - ganadas)}</b> para la capa de cometa.</p>`);
    listo();
  }

  /* =====================================================================================================
     BANDEJA · Iker: los mensajes de @confesiones.prepalc llegan solos. Publicar sube seguidores; nada más.
     ===================================================================================================== */
  async function bandeja(n, s, el, listo) {
    const cola = val(n.cola, s);
    s.m.seg = s.m.seg || n.seguidores || 212;
    const p = abrir(el, 'bandeja', `<div class="bj-tel">
        <div class="bj-cab"><span class="bj-cuenta"><b>@confesiones.prepalc</b><small class="bj-hora">23:14</small></span><span class="bj-seg"><b>${s.m.seg}</b><small>seguidores</small></span></div>
        <div class="bj-pila" aria-live="polite"></div>
        <ul class="bj-espera" aria-label="Mensajes sin leer"></ul>
        <div class="bj-pie"><span class="bj-pend"></span><p class="bj-piensa"></p></div>
      </div>`);
    const espera_ = p.querySelector('.bj-espera'), pila = p.querySelector('.bj-pila'), segEl = p.querySelector('.bj-seg b'), pend = p.querySelector('.bj-pend'), piensa = p.querySelector('.bj-piensa'), hora = p.querySelector('.bj-hora');
    await intro(p, { sup: 'Iker · 23:14', titulo: 'La bandeja', boton: 'Abrir la bandeja',
      texto: 'Los mensajes anónimos van a llegar uno tras otro. Tú decides qué se publica. Cada publicación trae seguidores. Nadie sabe que la cuenta es tuya.',
      controles: { teclado: `${kbd('1')} ${kbd('2')} ${kbd('3')} o clic para decidir`, tactil: 'Toca un botón para decidir', mando: 'Cruceta para elegir · A para decidir' } });
    let llegados = 0, decididos = 0, mostrado = 0;
    const seg = { v: s.m.seg };
    const subir = (k) => { if (!k) return; const de = seg.v, a = seg.v + k, t0 = performance.now(); seg.v = a; s.m.seg = a;
      const f = (t) => { const r = Math.min(1, (t - t0) / 900); segEl.textContent = Math.round(de + (a - de) * r); if (r < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
      const m = document.createElement('span'); m.className = 'bj-mas'; m.textContent = (k > 0 ? '+' : '') + k; p.querySelector('.bj-seg').appendChild(m); setTimeout(() => m.remove(), 1200); };
    const horaDe = (i) => { const min = (23 * 60 + 14 + Math.round(i / cola.length * 118)) % 1440; return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`; };
    const pensar = (t) => { piensa.classList.remove('ve'); void piensa.offsetWidth; piensa.innerHTML = t ? `<span>Iker</span>${fmt(t)}` : ''; if (t) piensa.classList.add('ve'); };
    /* los que ya llegaron y esperan: se ven abajo, en fila, como en cualquier bandeja */
    const actualizar = () => {
      const k = llegados - decididos - 1; pend.textContent = k > 0 ? `${k} sin leer` : ''; pend.classList.toggle('hay', k > 0);
      espera_.innerHTML = cola.slice(decididos + 1, llegados).map(m => `<li><span class="ap-av">${esc(m.av || '?')}</span><span><b>${esc(m.de)} · ${esc(m.hora || '')}</b><small>${esc(m.texto.slice(0, 44))}…</small></span><i class="ap-nuevo">Nuevo</i></li>`).join('');
    };
    let resolverFin;
    const terminado = new Promise(r => { resolverFin = r; });
    function tarjeta(m) {
      const d = document.createElement('article');
      d.className = 'bj-msj';
      d.innerHTML = `<header><span class="ap-av">${esc(m.av || '?')}</span><b>${esc(m.de)}</b><small>${esc(m.hora || '')}</small></header><p>${fmt(m.texto)}</p>${m.foto ? '<div class="ap-foto-borrosa"><i></i><span>Foto · 2 personas</span></div>' : ''}
        <div class="bj-ops">${m.ops.map((o, i) => `<button class="bj-op ${o.clase || ''}" data-i="${i}"><span>${i + 1}</span>${esc(o.t)}</button>`).join('')}</div>`;
      return d;
    }
    /* la de hasta arriba es la que se decide; las de atrás se asoman */
    function mostrar() {
      const frente = cola[decididos];
      if (!frente || decididos >= llegados) return;
      if (mostrado === decididos + 1) return;
      mostrado = decididos + 1;
      const d = tarjeta(frente);
      pila.prepend(d);
      requestAnimationFrame(() => d.classList.add('dentro'));
      pensar(frente.pensar);
      hora.textContent = horaDe(decididos);
      d.querySelectorAll('.bj-op').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); decidir(frente, frente.ops[+b.dataset.i], d); }));
      setTimeout(() => d.querySelector('.bj-op')?.focus({ preventScroll: true }), 60);
      teclas.actual = (k) => { const o = frente.ops[k - 1]; if (o) decidir(frente, o, d); };
    }
    function decidir(m, o, d) {
      if (d.dataset.hecho) return; d.dataset.hecho = '1';
      teclas.actual = null;
      s.m[m.id] = o.v; if (m.tej !== false) s.tejido[m.id] = o.v;
      if (o.fx) o.fx(s);
      subir(o.seg || 0);
      if ((o.seg || 0) > 20) { Sonido.efecto('notif'); for (let i = 0; i < Math.min(6, Math.round(o.seg / 25)); i++) { const c = document.createElement('i'); c.className = 'bj-corazon'; c.style.left = 30 + Math.random() * 40 + '%'; c.style.animationDelay = i * .08 + 's'; p.querySelector('.bj-tel').appendChild(c); setTimeout(() => c.remove(), 1600); } }
      else Sonido.efecto('elegir');
      pensar(o.pensar);
      d.classList.add(o.lado === 'izq' ? 'sale-izq' : 'sale-der');
      setTimeout(() => d.remove(), 420);
      decididos++;
      actualizar();
      if (decididos >= cola.length) { setTimeout(resolverFin, 1600); return; }
      setTimeout(mostrar, 450);
    }
    const teclas = { actual: null };
    const kd = (e) => { if (/^[1-4]$/.test(e.key) && teclas.actual) { e.preventDefault(); teclas.actual(+e.key); } };
    addEventListener('keydown', kd);
    /* llegan solos: uno cada pocos segundos, aunque no hayas decidido el anterior */
    const llega = () => { if (llegados >= cola.length) return; llegados++; Sonido.efecto('vibra'); actualizar(); mostrar(); };
    llega();
    const reloj = setInterval(() => { if (!document.hidden) llega(); if (llegados >= cola.length) clearInterval(reloj); }, n.cada || 3800);
    await terminado;
    clearInterval(reloj); removeEventListener('keydown', kd);
    await cierre(p, `<p class="sup">${esc(n.horaFin || '1:12 a.m.')}</p><h2>${s.m.seg} seguidores</h2><p>${fmt(val(n.resumen, s) || 'Nadie sabe que la cuenta es tuya.')}</p>`, n.botonFin || 'Dejar el celular');
    listo();
  }

  /* =====================================================================================================
     LLAMADA · Chela: una llamada en vivo. Pasos: { timbre }, { voz }, { fondo }, { lado } (alguien en el cuarto),
     { piensa }, { elige: { tiempo, opciones, silencio, colgar } }. Las opciones pueden traer más pasos y «termina».
     ===================================================================================================== */
  async function llamada(n, s, el, listo) {
    const p = abrir(el, 'llamada', `<div class="ll-escena">
        <div class="ll-lado" aria-live="polite"></div>
        <div class="ll-tel">
          <div class="ll-arriba"><span class="ll-estado">Llamada entrante</span><b class="ll-numero">${esc(n.numero)}</b><small class="ll-donde">${esc(n.donde || '')}</small><span class="ll-tiempo"></span></div>
          <div class="ll-onda" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
          <div class="ll-voz" aria-live="polite"></div>
          <div class="ll-ops"></div>
          <div class="ll-botones"></div>
        </div>
      </div>`);
    const q = (c) => p.querySelector(c);
    const estado = q('.ll-estado'), tiempoEl = q('.ll-tiempo'), voz = q('.ll-voz'), ops = q('.ll-ops'), botones = q('.ll-botones'), lado = q('.ll-lado'), tel = q('.ll-tel');
    if (n.intro) await intro(p, { sup: n.intro.sup, titulo: n.intro.titulo, boton: n.intro.boton || 'Empezar', texto: n.intro.texto,
      controles: { teclado: `${kbd('1')} ${kbd('2')} ${kbd('3')} para responder · ${kbd('Enter')} para seguir oyendo`, tactil: 'Toca una respuesta · el botón rojo cuelga', mando: 'Cruceta para elegir · A para responder' } });
    let inicio = 0, reloj = null, timbreId = null;
    const contar = () => { const sg = Math.floor((Date.now() - inicio) / 1000); tiempoEl.textContent = `${String(Math.floor(sg / 60)).padStart(2, '0')}:${String(sg % 60).padStart(2, '0')}`; };
    const tocarTimbre = () => { Sonido.efecto('timbre'); timbreId = setInterval(() => Sonido.efecto('timbre'), 2200); tel.classList.add('suena'); };
    const callarTimbre = () => { clearInterval(timbreId); tel.classList.remove('suena'); };
    const tecla = { f: null };
    const kd = (e) => { if (tecla.f) tecla.f(e); };
    addEventListener('keydown', kd, true);
    /* esperar un toque, Enter o espacio (para pasar una línea), o que pase el tiempo */
    /* hablando: la voz actuada (si la hay); entonces se espera también a que termine de decirlo */
    const pausa = (ms, hablando) => new Promise(r => {
      let hecho = false;
      const ir = () => { if (hecho) return; hecho = true; clearTimeout(t); tel.removeEventListener('click', ir); tecla.f = null; r(); };
      const t = setTimeout(() => (hablando ? hablando.fin.then(() => setTimeout(ir, 350)) : ir()), ms);
      tel.addEventListener('click', ir);
      tecla.f = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); ir(); } };
    });
    async function decirVoz(texto, clase = '') {
      voz.className = 'll-voz ' + clase;
      voz.innerHTML = '';
      const t = val(texto, s);
      let h = null;
      if (clase !== 'piensa' && clase !== 'fondo') { h = Sonido.voz('voz', t); tel.classList.add('habla'); }
      else if (clase === 'piensa') { h = Sonido.actuada(n.prota || 'abuela', t, { modo: 'piensa' }); if (!h) Sonido.narrar(t); }
      const quien = clase === 'piensa' ? `<span class="quien">${esc(Motor.NOMBRES[n.prota] || 'Chela')} piensa</span>` : '';
      voz.innerHTML = `${quien}<p>${fmt(t)}</p>`;
      await pausa(h ? 900 : reducido() ? 900 : Math.min(7000, 1600 + t.length * 45), h);
      tel.classList.remove('habla'); Sonido.callar();
    }
    function enCuarto(quien, texto) {
      const d = document.createElement('p');
      d.className = 'll-dice';
      d.dataset.quien = quien;
      d.innerHTML = `<b>${esc(Motor.NOMBRES[quien] || quien)}</b>${fmt(val(texto, s))}`;
      lado.appendChild(d);
      const h = Sonido.voz(quien, val(texto, s));
      setTimeout(() => d.classList.add('fuera'), 6500); setTimeout(() => d.remove(), 7200);
      return h;
    }
    /* el teléfono suena: contestar o rechazar; si se rechaza, vuelve a sonar */
    function timbre(paso) {
      return new Promise(r => {
        tel.classList.remove('activa'); estado.textContent = 'Llamada entrante'; tiempoEl.textContent = ''; voz.innerHTML = ''; ops.innerHTML = '';
        clearInterval(reloj);
        let veces = 0;
        const pintar = () => { botones.innerHTML = `<button class="ll-b colgar" data-b="no" aria-label="Rechazar">${Iconos.svg('cerrar')}<span>Rechazar</span></button><button class="ll-b contestar" data-b="si" aria-label="Contestar">${Iconos.svg('celular')}<span>Contestar</span></button>`; setTimeout(() => botones.querySelector('.contestar')?.focus({ preventScroll: true }), 50); };
        const contestar = () => { callarTimbre(); tecla.f = null; botones.innerHTML = ''; tel.classList.add('activa'); estado.textContent = 'En llamada'; inicio = Date.now(); contar(); reloj = setInterval(contar, 500); r(veces); };
        const rechazar = async () => {
          callarTimbre(); veces++; botones.innerHTML = ''; tecla.f = null;
          if (paso.alRechazar) paso.alRechazar(s, veces);
          estado.textContent = 'Llamada rechazada';
          await espera(reducido() ? 400 : 1500);
          if (veces >= (paso.max || 2)) { if (paso.obliga) enCuarto(paso.obliga[0], paso.obliga[1]); tocarTimbre(); estado.textContent = 'Llamada entrante'; await espera(reducido() ? 400 : 1800); return contestar(); }
          tocarTimbre(); estado.textContent = 'Llamada entrante'; pintar();
        };
        botones.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('[data-b]'); if (!b) return; b.dataset.b === 'si' ? contestar() : rechazar(); };
        tecla.f = (e) => { if (e.key === '1' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); contestar(); } else if (e.key === '2') rechazar(); };
        tocarTimbre(); pintar();
      });
    }
    /* una decisión durante la llamada, con tiempo; colgar siempre está a la mano */
    function elige(d) {
      return new Promise(r => {
        const lista = val(d.opciones, s).filter(Boolean);
        ops.innerHTML = `<div class="ll-reloj"><i></i></div>${lista.map((o, i) => `<button class="opcion" data-i="${i}"><span>${i + 1}</span>${fmt(o.t)}</button>`).join('')}`;
        botones.innerHTML = d.colgar ? `<button class="ll-b colgar" data-b="colgar" aria-label="Colgar">${Iconos.svg('cerrar')}<span>Colgar</span></button>` : '';
        setTimeout(() => ops.querySelector('.opcion')?.focus({ preventScroll: true }), 50);
        const barra = ops.querySelector('.ll-reloj i');
        let hecho = false, t0 = Date.now(), tick = null;
        const fin = (o) => { if (hecho) return; hecho = true; clearInterval(tick); tecla.f = null; ops.innerHTML = ''; botones.innerHTML = ''; Sonido.efecto(o === d.colgar ? 'colgar' : 'elegir'); r(o); };
        ops.onclick = (e) => { e.stopPropagation(); const b = e.target.closest('.opcion'); if (b) fin(lista[+b.dataset.i]); };
        botones.onclick = (e) => { e.stopPropagation(); if (e.target.closest('[data-b="colgar"]')) fin(d.colgar); };
        tecla.f = (e) => { if (/^[1-4]$/.test(e.key) && lista[+e.key - 1]) { e.preventDefault(); e.stopPropagation(); fin(lista[+e.key - 1]); } };
        if (d.tiempo) {
          Sonido.musica('tension');
          tick = setInterval(() => { if (document.hidden) { t0 += 50; return; } const k = 1 - (Date.now() - t0) / (d.tiempo * 1000); barra.style.transform = `scaleX(${Math.max(0, k)})`; if (k <= 0) fin(d.silencio || lista[lista.length - 1]); }, 50);
        } else ops.querySelector('.ll-reloj').remove();
      });
    }
    async function correr(pasos) {
      for (const paso of pasos || []) {
        if (paso.si && !paso.si(s)) continue;
        if (paso.timbre) { await timbre(paso); continue; }
        if (paso.voz) { await decirVoz(paso.voz); continue; }
        if (paso.fondo) { await decirVoz(paso.fondo, 'fondo'); continue; }
        if (paso.piensa) { await decirVoz(paso.piensa, 'piensa'); continue; }
        if (paso.lado) { const h = enCuarto(paso.lado[0], paso.lado[1]); await Promise.all([espera(reducido() ? 600 : 1400), h && Promise.race([h.fin, espera(9000)])]); continue; }
        if (paso.elige) {
          const o = await elige(paso.elige);
          Sonido.musica(null);
          if (o.fx) o.fx(s);
          if (o.tej) s.tejido[o.tej[0]] = o.tej[1];
          if (o.hilo) Motor.hilo(o.hilo);
          if (o.yo) { voz.className = 'll-voz yo'; voz.innerHTML = `<p>${fmt(o.t)}</p>`; const h = Sonido.voz(n.prota || 'abuela', o.t); await pausa(reducido() ? 700 : 1500, h); }
          if (o.pasos && await correr(o.pasos) === 'fin') return 'fin';
          if (o.termina) return 'fin';
        }
      }
    }
    await correr(val(n.pasos, s));
    callarTimbre(); clearInterval(reloj); Sonido.callar(); Sonido.musica(null);
    tel.classList.remove('activa'); tel.classList.add('colgada');
    estado.textContent = 'Llamada terminada'; ops.innerHTML = ''; botones.innerHTML = '';
    Sonido.efecto('colgar');
    removeEventListener('keydown', kd, true);
    await pausa(reducido() ? 600 : 1800);
    listo();
  }

  /* =====================================================================================================
     GRUPO · Dulce: los mensajes llegan solos y rápido. Tocar un mensaje le toma captura (con hora y nombre).
     Lo importante se pierde para arriba si no lo alcanzas.
     ===================================================================================================== */
  async function grupo(n, s, el, listo) {
    const flujo = val(n.flujo, s), resp = val(n.respuestas, s) || [];
    const p = abrir(el, 'grupo', `<div class="gr-tel">
        <div class="tel-cab"><span class="av">${esc(n.avatar || '3A')}</span><div><b>${esc(n.chat)}</b><small>${esc(n.sub || '')}</small></div><span class="gr-reenv" aria-live="polite"></span></div>
        <div class="gr-msjs"></div>
        <div class="gr-caps" aria-label="Capturas"><span class="gr-caps-t">Capturas</span></div>
        <div class="gr-resp">${resp.map((r, i) => `<button class="tel-resp" data-r="${i}">${fmt(r.t)}</button>`).join('')}</div>
      </div><div class="gr-flash"></div>`);
    const msjs = p.querySelector('.gr-msjs'), caps = p.querySelector('.gr-caps'), reenv = p.querySelector('.gr-reenv'), flash = p.querySelector('.gr-flash'), rbox = p.querySelector('.gr-resp');
    await intro(p, { sup: 'Dulce · 7:44', titulo: 'El grupo no para', boton: 'Abrir el grupo',
      texto: 'Los mensajes van a llegar muy rápido. Si algo te parece importante, captúralo antes de que se vaya para arriba: la captura guarda la hora y quién lo mandó.',
      controles: { teclado: `Clic en un mensaje para capturarlo · ${kbd('Espacio')} captura el último`, tactil: 'Toca un mensaje para capturarlo', mando: `${Entrada.tecla('usar')} captura el último mensaje` } });
    let capturas = 0, clave = 0, respondio = null;
    const vistos = new Set(), de = new WeakMap(); // cada globo sabe qué mensaje es
    function capturar(d) {
      if (!d || d.classList.contains('capturado') || d.classList.contains('yo')) return;
      d.classList.add('capturado');
      capturas++;
      const m = de.get(d) || {};
      if (m.clave) { clave++; vistos.add(m.clave); }
      Sonido.efecto('obturador');
      if (!reducido()) { flash.classList.remove('va'); void flash.offsetWidth; flash.classList.add('va'); }
      const c = document.createElement('span');
      c.className = 'gr-cap' + (m.clave ? ' clave' : '');
      c.innerHTML = m.img ? '<i class="img"></i>' : `<i>${esc((m.texto || '').slice(0, 18))}</i>`;
      caps.appendChild(c);
      caps.classList.add('hay');
    }
    msjs.addEventListener('click', (e) => { e.stopPropagation(); capturar(e.target.closest('.msj')); });
    const ultimo = () => [...msjs.querySelectorAll('.msj.otro:not(.capturado)')].pop();
    const kd = (e) => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') { if (document.activeElement?.closest?.('.gr-resp')) return; e.preventDefault(); e.stopPropagation(); capturar(ultimo()); } };
    addEventListener('keydown', kd, true);
    const poner = (m) => {
      const d = document.createElement('div');
      d.className = `msj ${m.de === 'yo' ? 'yo' : 'otro'} gr-m`;
      d.innerHTML = `${m.de !== 'yo' ? `<small class="autor">${esc(m.de)}</small>` : ''}${m.reenviado ? `<small class="reenv">↪ Reenviado${m.reenviado === true ? '' : ' de ' + esc(m.reenviado)}</small>` : ''}${m.img ? `<div class="img-msj">${m.img}</div>` : ''}${m.texto ? `<p>${fmt(m.texto)}</p>` : ''}<span class="hora">${esc(m.hora || '')}</span>`;
      de.set(d, m);
      msjs.appendChild(d);
      while (msjs.children.length > 14) msjs.firstElementChild.remove(); // lo viejo se pierde: ya no se alcanza
      msjs.scrollTop = msjs.scrollHeight;
      Sonido.efecto(m.de === 'yo' ? 'envia' : 'notif');
      if (m.grupos) { reenv.textContent = `Ya está en ${m.grupos} grupos`; reenv.classList.remove('late'); void reenv.offsetWidth; reenv.classList.add('late'); }
    };
    const extra = []; // lo que escribe Dulce y lo que le contestan se mete antes de lo que sigue
    rbox.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = e.target.closest('[data-r]'); if (!b || respondio) return;
      const r = resp[+b.dataset.r];
      respondio = r; rbox.innerHTML = '';
      extra.push({ de: 'yo', texto: r.yo || String(r.t).replace(/^«([\s\S]*)»$/, '$1'), hora: r.hora || '' }, ...(r.respuesta || []));
    });
    let i = 0;
    await new Promise(fin => {
      const sig = () => {
        const m = extra.length ? extra.shift() : flujo[i++];
        if (!m) return setTimeout(fin, 1800);
        poner(m);
        setTimeout(sig, m.pausa || (reducido() ? 1600 : 1100 + Math.random() * 500));
      };
      sig();
    });
    removeEventListener('keydown', kd, true);
    s.m.capturas = (s.m.capturas || 0) + capturas;
    s.m.capturasClave = clave;
    s.m.origen = vistos.has('origen');
    s.m.grupo = respondio ? respondio.id : capturas ? 'captura' : 'nada';
    s.tejido.grupo = s.m.grupo;
    if (respondio?.hilo) Motor.hilo(respondio.hilo);
    rbox.innerHTML = '';
    await cierre(p, `<p class="sup">${esc(n.finHora || '7:51')}</p><h2>${capturas ? `${capturas} ${capturas === 1 ? 'captura' : 'capturas'}` : 'Ninguna captura'}</h2><p>${fmt(val(n.resumen, s) || '')}</p>`, n.botonFin || 'Guardar el celular');
    listo();
  }

  /* =====================================================================================================
     PUNTADAS · Mari: cruz, cruz, vuelta. Un aro se cierra sobre la siguiente puntada; tocar cuando cierra.
     Mientras, el celular vibra cada vez más. Se puede seguir bordando… hasta que ya no.
     ===================================================================================================== */
  const FLOR = [[2, 0], [1, 1], [3, 1], [2, 1], [0, 2], [4, 2], [2, 2], [1, 3], [3, 3], [2, 3], [2, 4], [2, 5]]; // una florecita de punto de cruz
  async function puntadas(n, s, el, listo) {
    const notifs = val(n.notifs, s) || [];
    const C = 38, X0 = 48, Y0 = 14; // tamaño de casilla y orilla dentro del aro (la flor queda al centro)
    const p = abrir(el, 'puntadas', `<div class="pt-escena">
        <div class="pt-aro"><svg viewBox="0 0 300 300" aria-hidden="true">
          <defs><pattern id="pt-tela" width="8.5" height="8.5" patternUnits="userSpaceOnUse"><rect width="8.5" height="8.5" fill="#F4E6D6"/><path d="M0 0h8.5M0 0v8.5" stroke="#E2CFBC" stroke-width=".8"/></pattern></defs>
          <circle cx="150" cy="150" r="138" fill="url(#pt-tela)"/>
          <g class="pt-hechas"></g>
          <circle class="pt-meta" r="13" fill="none" stroke="#C76D7E" stroke-width="2" stroke-dasharray="3 3"/>
          <circle class="pt-anillo" r="40" fill="none" stroke="#E0303F" stroke-width="2.5"/>
          <circle cx="150" cy="150" r="140" fill="none" stroke="#B98A5E" stroke-width="10"/><circle cx="150" cy="150" r="146" fill="none" stroke="#8E6440" stroke-width="3"/>
          <rect x="138" y="2" width="24" height="12" rx="3" fill="#8E6440"/>
        </svg><p class="pt-cuenta" aria-live="polite"></p></div>
        <div class="pt-cel"><div class="pt-pantalla"></div></div>
        <div class="pt-ver"></div>
      </div>`);
    const hechas = p.querySelector('.pt-hechas'), anillo = p.querySelector('.pt-anillo'), metaC = p.querySelector('.pt-meta'), cuenta = p.querySelector('.pt-cuenta'), cel = p.querySelector('.pt-cel'), pantalla = p.querySelector('.pt-pantalla'), ver = p.querySelector('.pt-ver');
    await intro(p, { sup: 'Mari · en la combi', titulo: 'Cruz, cruz, vuelta', boton: 'Bordar',
      texto: 'Contar puntadas es lo único que me calma. Un aro rojo se cierra sobre la siguiente casilla: da la puntada justo cuando se cierra.',
      controles: { teclado: `${kbd('Espacio')} o clic para dar la puntada`, tactil: 'Toca el bastidor para dar la puntada', mando: `${Entrada.tecla('usar')} para dar la puntada` } });
    Sonido.musica('diario');
    const palabras = ['cruz', 'cruz', 'vuelta'];
    let k = 0, bien = 0, t = 0, vio = false, primera = null, mostradas = 0;
    const T = reducido() ? 2.2 : 1.6; // segundos que tarda el aro en cerrarse
    const pos = (i) => [X0 + FLOR[i][0] * C + C / 2 + 7, Y0 + FLOR[i][1] * C + C / 2 + 22];
    const puntada = (i, buena) => {
      const [cx, cy] = pos(i), r = 12, des = buena ? 0 : (Math.random() < .5 ? -1 : 1) * 4;
      hechas.insertAdjacentHTML('beforeend', `<g class="pt-x ${buena ? '' : 'chueca'}"><path d="M${cx - r} ${cy - r + des} L${cx + r} ${cy + r}" /><path d="M${cx + r} ${cy - r} L${cx - r + des} ${cy + r}"/></g>`);
    };
    const notifica = () => {
      const m = notifs[mostradas++]; if (!m) return;
      if (primera === null) primera = k;
      pantalla.insertAdjacentHTML('afterbegin', `<p><b>${esc(m.de)}</b>${esc(m.texto)}</p>`);
      while (pantalla.children.length > 4) pantalla.lastElementChild.remove();
      cel.classList.remove('vibra'); void cel.offsetWidth; cel.classList.add('vibra');
      Sonido.efecto('vibra');
      cel.querySelector('.pt-cuantos')?.remove();
      cel.insertAdjacentHTML('beforeend', `<span class="pt-cuantos">${mostradas}</span>`);
      if (mostradas >= (n.verDesde || 3) && !ver.innerHTML) ver.innerHTML = `<button class="boton vacio" data-a="ver">${esc(n.verTexto || 'Ver el celular')}</button>`;
    };
    let kd = null;
    await new Promise(fin => {
      let parar = null, listoYa = false;
      const terminar = () => { if (listoYa) return; listoYa = true; if (parar) parar(); parar = null; anillo.style.display = 'none'; metaC.style.display = 'none'; while (mostradas < notifs.length) notifica(); setTimeout(fin, reducido() ? 300 : 900); };
      const siguiente = (buena) => {
        if (buena) bien++;
        puntada(k, buena);
        Sonido.efecto('puntada');
        cuenta.textContent = palabras[k % 3];
        cuenta.classList.remove('late'); void cuenta.offsetWidth; cuenta.classList.add('late');
        k++; t = 0;
        if (notifs.length && k >= (n.desde || 3) && mostradas < notifs.length) notifica();
        if (k >= FLOR.length) terminar();
      };
      const dar = () => { if (k < FLOR.length && !listoYa) siguiente(Math.abs(t - T) < .2); };
      kd = (e) => { if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement?.closest?.('.pt-ver')) return; e.preventDefault(); e.stopPropagation(); dar(); } };
      addEventListener('keydown', kd, true);
      p.querySelector('.pt-aro').addEventListener('pointerdown', (e) => { e.preventDefault(); dar(); });
      ver.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('[data-a="ver"]')) { vio = true; terminar(); } });
      parar = ciclo((dt) => {
        t += dt;
        if (t > T + .35) { siguiente(false); if (listoYa) return; }
        const [cx, cy] = pos(Math.min(k, FLOR.length - 1));
        const r = 13 + Math.max(0, 1 - t / T) * 36;
        anillo.setAttribute('cx', cx); anillo.setAttribute('cy', cy); anillo.setAttribute('r', r.toFixed(1));
        anillo.setAttribute('stroke-opacity', (t > T ? Math.max(0, 1 - (t - T) / .35) : 1).toFixed(2));
        metaC.setAttribute('cx', cx); metaC.setAttribute('cy', cy);
      });
    });
    removeEventListener('keydown', kd, true);
    Sonido.musica(null);
    s.m.puntadas = bien; s.m.bordo = k; s.m.aguanto = primera === null ? 0 : k - primera; s.m.vioCel = vio;
    await espera(reducido() ? 200 : 700);
    listo();
  }

  return { crater, bandeja, llamada, grupo, puntadas };
})();
