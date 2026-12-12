/* Hilo Rojo · motor narrativo: escenas, diálogos, decisiones, celular, hilos y guardado. */
const Motor = (() => {
  'use strict';

  const CLAVE = 'hilorojo:v1';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const NOMBRES = { yare: 'Yare', iker: 'Iker', lupita: 'Lupita', abuela: 'Abuela Chela', rocio: 'Rocío', mari: 'Mari', tono: 'Toño', mama: 'Mamá', lucia: 'Maestra Lucía', mau: 'Mau', ramiro: 'Ramiro Díaz', rosy: 'Rosy', tia: 'Tía Elena', dulce: 'Dulce', kari: 'Kari', tere: 'Doña Tere', chuy: 'Don Chuy', beto: 'Beto', voz: 'Número desconocido' };
  /* Quienes, si hablan sin estar en la escena, lo hacen por teléfono (su voz actuada pasa por el filtro de auricular) */
  const POR_TELEFONO = new Set(['ramiro', 'beto', 'voz']);
  /* Los contactos que conocemos llevan su retrato (el personaje de verdad), no solo una letra */
  const RETRATOS = { 'Abuela Chela': 'abuela', Lupita: 'lupita', 'Mamá': 'mama', Mari: 'mari', Iker: 'iker', 'Toño': 'tono' };
  const avatar = (chat, av) => RETRATOS[chat] ? `<span class="av foto">${Personajes.retrato(RETRATOS[chat])}</span>` : `<span class="av">${esc(av || (chat || '?')[0])}</span>`;

  let H;            // la historia (nodos, inicio, tejido, sueltos)
  let s;            // estado de la partida
  let modo = 'nada';
  let alAvanzar = null;
  let alRetener = null; // «No le piques todavía»: cada clic va aquí mientras alguien retiene la caja (retener)
  let escribiendo = null;
  let terminarEscritura = null; // completa el texto de golpe si el jugador hace clic a media escritura
  let temporizador = null;
  let rapido = false;
  let escena = { id: null, actores: [] };

  const el = {};

  /* ---------- Estado y guardado ---------- */
  function nuevoEstado() {
    return { nodo: H.inicio, m: {}, rel: { iker: 0, mari: 0, lupita: 0, abuela: 0, mama: 0 }, pedidos: 0, tejido: {}, etiqueta: '' };
  }
  /* cada historia extra guarda su avance aparte (H.clave); la principal usa CLAVE */
  const clave = () => H.clave || CLAVE;
  function guardar() { try { localStorage.setItem(clave(), JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ } if (typeof Libreta !== 'undefined') Libreta.anotar(H, s); }
  function cargar() { try { return JSON.parse(localStorage.getItem(clave())); } catch (e) { return null; } }
  const val = (v) => typeof v === 'function' ? v(s) : v;

  /* ---------- Escenario ---------- */
  function rangoVisible() {
    const r = el.escenario.getBoundingClientRect();
    if (!r.width || !r.height) return [.1, .9];
    const esc = Math.max(r.width / Escenarios.W, r.height / Escenarios.H);
    const vis = r.width / esc / Escenarios.W;
    const x0 = (1 - vis) / 2;
    const margen = vis * .12;
    return [x0 + margen, 1 - x0 - margen];
  }

  function ponerEscena(id, actores, hablando) {
    escena = { id, actores: actores || [] };
    const c = Escenarios.componer(id, escena.actores, hablando, rangoVisible());
    const nuevo = document.createElement('div');
    nuevo.className = 'lienzo entra';
    nuevo.dataset.tono = c.tono; // la luz de la escena tiñe a los personajes
    Sonido.ambiente(id);
    nuevo.innerHTML = c.svg;
    if (conParalaje()) enCapas(nuevo);
    el.escenario.appendChild(nuevo);
    if (conParalaje()) { par.ax += .001; paralaje(par.x, par.y); } // la escena nueva entra donde está el mouse
    document.documentElement.style.setProperty('--luz', c.luz);
    const viejos = [...el.escenario.querySelectorAll('.lienzo')].slice(0, -1);
    requestAnimationFrame(() => nuevo.classList.remove('entra'));
    setTimeout(() => viejos.forEach(v => v.remove()), 700);
  }

  function resaltar(id) {
    el.escenario.querySelectorAll('.lienzo:last-child .actor').forEach(a => a.classList.toggle('hablando', a.dataset.id === id));
  }

  /* Paralaje suave con el mouse. Mover un <g> dentro del SVG obliga a volver a dibujar toda la escena en cada cuadro
     (con la feria o la prepa el navegador se ocupaba hasta 80 % del tiempo y se veía trabado). Por eso, con mouse,
     cada capa va en su propio <svg> encimado (misma caja y viewBox): la tarjeta gráfica los recorre ya dibujados.
     Lo que no es capa (el cielo, las partículas) va en svgs quietos, en el mismo orden. */
  const conParalaje = () => matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches;
  function enCapas(lienzo) {
    const svg = lienzo.querySelector('svg');
    if (!svg) return;
    const NS = 'http://www.w3.org/2000/svg';
    const nuevo = (clase) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', svg.getAttribute('viewBox')); s.setAttribute('preserveAspectRatio', svg.getAttribute('preserveAspectRatio')); if (clase) s.setAttribute('class', clase); lienzo.insertBefore(s, svg); return s; };
    let quieto = null;
    for (const h of [...svg.childNodes]) {
      if (h.nodeType !== 1) continue;
      if (h.classList.contains('capa')) {
        const s = nuevo('capa-svg ' + h.getAttribute('class'));
        s.dataset.prof = h.dataset.prof || 0;
        s.appendChild(h); quieto = null;
      } else (quieto ||= nuevo('')).appendChild(h); // defs, cielo y lo que no se mueve
    }
    svg.remove();
  }
  /* El mouse solo dice a dónde ir; un solo ciclo por cuadro acerca las capas poco a poco (sin crear una transición
     nueva en cada movimiento del mouse, que se atora cuando el navegador está ocupado). */
  const par = { x: 0, y: 0, ax: 0, ay: 0, raf: null, t: 0 };
  function paralaje(dx, dy) {
    par.x = dx; par.y = dy;
    if (!par.raf) { par.t = performance.now(); par.raf = requestAnimationFrame(moverParalaje); }
  }
  function moverParalaje(t) {
    const dt = Math.min(.05, (t - par.t) / 1000); par.t = t;
    const f = 1 - Math.exp(-dt * 3.2); // se acomoda en ~1 s, como la transición de antes
    par.ax += (par.x - par.ax) * f; par.ay += (par.y - par.ay) * f;
    const lienzo = el.escenario.querySelector('.lienzo:last-child');
    const capas = lienzo ? lienzo.querySelectorAll(':scope > .capa-svg') : [];
    if (capas.length) {
      const r = lienzo.getBoundingClientRect(), k = Math.max(r.width / Escenarios.W, r.height / Escenarios.H); // unidades del dibujo → px
      capas.forEach(s => {
        const p = +s.dataset.prof || 0;
        s.style.transform = `translate3d(${(-par.ax * p * 900 * k).toFixed(2)}px, ${(-par.ay * p * 260 * k).toFixed(2)}px, 0)`;
      });
    }
    par.raf = Math.abs(par.x - par.ax) + Math.abs(par.y - par.ay) > .0005 ? requestAnimationFrame(moverParalaje) : null;
  }

  /* ---------- Caja de diálogo ---------- */
  function mostrarCaja(quien, texto, clase = '') {
    clearTimeout(temporizador);
    el.caja.className = `caja visible ${clase} ${quien ? 'con-nombre' : 'narracion'}`;
    el.nombre.textContent = quien ? (NOMBRES[quien] || quien) : '';
    el.nombre.dataset.quien = quien || '';
    el.caja.dataset.quien = quien || ''; // colorea la caja según quién habla
    el.opciones.innerHTML = '';
    el.reloj.className = 'reloj';
    escribir.quien = quien;
    return escribir(texto);
  }

  function escribir(texto) {
    return new Promise(resolve => {
      const limpio = val(texto);
      el.texto.innerHTML = '';
      const letras = [...limpio];
      let i = 0;
      modo = 'escribiendo';
      el.caja.classList.remove('lista');
      const terminar = () => {
        clearInterval(escribiendo); escribiendo = null; terminarEscritura = null;
        Sonido.callar(); // si se completó de golpe, ya no se oyen más teclazos ni el lápiz
        el.texto.innerHTML = formato(limpio);
        el.caja.classList.add('lista');
        resolve();
      };
      /* si la línea tiene voz actuada, se oye aunque el texto salga de golpe (texto rápido o movimiento reducido) */
      /* la narración es Yare (o quien protagoniza la historia extra) contándola */
      const actuada = escribir.quien ? Sonido.actuada(escribir.quien, limpio, { tel: escribir.tel }) : (Sonido.cortarVoz(), Sonido.actuada(H.prota || 'yare', limpio, { modo: 'narra' }));
      escribir.tel = false;
      if (reducido() || rapido) return terminar();
      if (!actuada) { if (escribir.quien) Sonido.voz(escribir.quien, limpio); else Sonido.narrar(limpio); } // teclado si alguien habla, lápiz si se narra
      terminarEscritura = terminar;
      escribiendo = setInterval(() => {
        i += letras[i] === ' ' ? 2 : 1;
        el.texto.innerHTML = formato(letras.slice(0, i).join(''));
        if (i >= letras.length) terminar();
      }, 22);
    });
  }
  /* *cursiva* y **negritas** dentro de los textos. */
  const formato = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>');

  function esperarClic() {
    return new Promise(resolve => { modo = 'esperando'; alAvanzar = resolve; });
  }

  function avanzar() {
    if (modo === 'retenida') { alRetener?.(); return; }
    if (modo === 'escribiendo' && terminarEscritura) { terminarEscritura(); return; }
    if (modo === 'esperando' && alAvanzar) { const f = alAvanzar; alAvanzar = null; modo = 'nada'; Sonido.cortarVoz(); f(); } // ya pasó a lo siguiente: la voz de esta línea se calla
  }

  /* Alguien no te deja pasar (nodo dice con `retiene`): en vez de contar segundos, cuenta tus clics y lee tu ritmo.
     Clics con pausa (más de `pausa` ms entre uno y otro): cada uno cuenta y quien habla le contesta a ese clic.
     Clics seguidos (picarle sin parar): no cuentan uno por uno; cada tanto le contesta a la ráfaga, y eso cuenta como uno.
     Así, con calma son `clics` clics (5), y picándole rápido también tarda unos segundos: no se pierde la sorpresa.
     También se puede obedecer: `espera` ms sin picarle y suelta sola. Si nunca le picaste, a la mitad dice `medio`
     y al final `obedece`; si le picaste y luego te detuviste, `dejo`.
     Devuelve 'calma', 'prisa' (si alguna vez le picó sin parar), 'espero' (nunca le picó) o 'dejo'. */
  function retener(quien, r) {
    const clics = r.clics || 5, pausa = r.pausa || 600, calma = r.calma || [], prisa = r.prisa || [];
    let cuenta = 0, ultimo = 0, ultimaRespuesta = 0, seguidos = 0, ic = 0, ip = 0, conPrisa = false, fin = false, clicsTotal = 0, reloj = null, relojMedio = null;
    el.caja.classList.add('bloqueada');
    const decirRapido = ([q, t], tipo) => { // la respuesta sale de golpe (otro clic puede llegar en cualquier momento)
      Sonido.cortarVoz(); Sonido.callar();
      el.texto.innerHTML = `<span class="reaccion ${tipo}">${formato(t)}</span>`;
      Sonido.voz(q || quien, t);
      if (typeof Pared !== 'undefined') Pared.reacciona?.(q || quien, tipo);
      ultimaRespuesta = performance.now();
    };
    return new Promise(listo => {
      modo = 'retenida';
      const soltar = (linea, resultado) => { // ya: lo suelta, y por un momento no deja pasar (para que un clic de más no se salte lo que sigue)
        fin = true; alRetener = null; clearTimeout(reloj); clearTimeout(relojMedio);
        decirRapido(linea, 'suelta');
        setTimeout(() => { el.caja.classList.remove('bloqueada', 'sacude', 'sacude-fuerte'); listo(resultado); }, reducido() ? 300 : 1100);
      };
      /* obedecer: si no le picas en `espera` ms, suelta sola */
      const esperar = () => {
        clearTimeout(reloj); clearTimeout(relojMedio);
        if (!r.espera) return;
        if (!clicsTotal && r.medio) relojMedio = setTimeout(() => { if (!fin && !clicsTotal) decirRapido(r.medio, 'calma'); }, r.espera / 2);
        reloj = setTimeout(() => { if (!fin) soltar(clicsTotal ? (r.dejo || r.suelta) : (r.obedece || r.suelta), clicsTotal ? 'dejo' : 'espero'); }, r.espera);
      };
      esperar();
      alRetener = () => {
        if (fin) return;
        clicsTotal++; esperar();
        const t = performance.now(), dt = t - ultimo; ultimo = t;
        el.caja.classList.remove('sacude', 'sacude-fuerte'); void el.caja.offsetWidth;
        if (dt >= pausa) { // un clic con calma: se cuenta y se contesta
          seguidos = 0; cuenta++;
          el.caja.classList.add('sacude');
          if (cuenta < clics) decirRapido(calma[Math.min(ic++, calma.length - 1)] || [quien, '…'], 'calma');
        } else { // picándole sin parar
          seguidos++; conPrisa = true;
          el.caja.classList.add('sacude-fuerte');
          if (seguidos >= 3 && t - ultimaRespuesta > 1150) { cuenta++; seguidos = 0; if (cuenta < clics) decirRapido(prisa[ip++ % Math.max(1, prisa.length)] || [quien, '¡Ey!'], 'prisa'); }
        }
        if (cuenta >= clics) soltar(r.suelta || [quien, 'Ya.'], conPrisa ? 'prisa' : 'calma');
      };
    });
  }

  async function decir(quien, texto, clase, bloquea, retiene) {
    if (quien) resaltar(quien); else resaltar(null);
    if (typeof Pared !== 'undefined') Pared.habla(quien); // en «Del otro lado», quien habla de frente queda al frente
    if (quien) {
      const actor = el.escenario.querySelector(`.lienzo:last-child .actor[data-id="${quien}"]`);
      if (actor) Personajes.expresion(actor, Personajes.caraDe(val(texto)));
      escribir.tel = !actor && POR_TELEFONO.has(quien); // no está en la escena: habla por teléfono
    }
    await mostrarCaja(quien, texto, clase);
    if (retiene) { const r = await retener(quien, retiene); if (retiene.marca) { s.m[retiene.marca] = r; guardar(); } }
    if (bloquea && !rapido) { el.caja.classList.add('bloqueada'); await espera(bloquea * 1000); el.caja.classList.remove('bloqueada'); } // unos segundos sin poder avanzar
    await esperarClic();
  }

  /* ---------- Hilos (avisos de consecuencia) ---------- */
  function hilo(texto) {
    if (!texto) return;
    Sonido.efecto('hilo');
    const a = document.createElement('div');
    a.className = 'hilo-aviso';
    a.innerHTML = `<svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 14 C12 2 18 18 28 8 S44 2 58 10" /></svg><span>${esc(val(texto))}</span>`;
    el.avisos.appendChild(a);
    setTimeout(() => a.classList.add('fuera'), 4200);
    setTimeout(() => a.remove(), 5000);
  }

  function aplicar(op) {
    if (op.fx) op.fx(s);
    if (op.tej) s.tejido[op.tej[0]] = op.tej[1];
    if (op.pedidos) s.pedidos += op.pedidos;
    hilo(op.hilo);
    guardar();
  }

  /* ---------- Decisiones ---------- */
  function elegir(n) {
    return new Promise(resolve => {
      const ops = val(n.opciones).filter(o => !o.si || o.si(s));
      modo = 'opciones';
      el.caja.classList.add('eligiendo');
      el.opciones.innerHTML = ops.map((o, i) => `<button class="opcion" data-i="${i}"><span>${i + 1}</span>${formato(val(o.t))}</button>`).join('');
      let fin = false;
      const listo = (op) => {
        if (fin) return; fin = true;
        clearInterval(temporizador);
        Sonido.cortarVoz(); // ya eligió: quien preguntaba deja de hablar
        if (n.tiempo) Sonido.musica(null);
        Sonido.efecto('elegir');
        el.reloj.className = 'reloj';
        el.opciones.innerHTML = '';
        el.caja.classList.remove('eligiendo');
        modo = 'nada';
        resolve(op);
      };
      el.opciones.querySelectorAll('.opcion').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); listo(ops[+b.dataset.i]); }));
      el.opciones.dataset.activo = '1';
      ops.forEach(o => { try { const r = val(o.dice); if (Array.isArray(r) && r[0]) Sonido.precargar(r[0][0] || H.prota || 'yare', val(r[0][1])); } catch (e) { /* nada */ } }); // la primera reacción de cada opción, ya lista
      elegir.teclas = (k) => { if (ops[k - 1]) listo(ops[k - 1]); };
      if (n.tiempo) {
        Sonido.musica('tension');
        const total = n.tiempo * 1000, t0 = Date.now();
        el.reloj.className = 'reloj activo';
        temporizador = setInterval(() => {
          const r = 1 - (Date.now() - t0) / total;
          el.reloj.style.setProperty('--r', Math.max(0, r));
          if (r <= 0) listo(n.silencio || ops[ops.length - 1]);
        }, 50);
      }
    });
  }

  /* ---------- Celular ---------- */
  function abrirTel(n) {
    el.tel.innerHTML = `
      <div class="tel-marco">
        <div class="tel-barra"><span>${esc(val(n.hora) || '')}</span><span class="senal">${n.senal === 0 ? 'Sin señal' : `${Iconos.svg('senal')} 4G`} ${Iconos.svg('bateria')}</span></div>
        <div class="tel-cab ${n.app || 'wa'}">${avatar(val(n.chat), val(n.avatar))}<div><b>${esc(val(n.chat))}</b><small>${esc(val(n.sub) || '')}</small></div></div>
        <div class="tel-msjs"></div>
        <div class="tel-pie"></div>
      </div>`;
    el.tel.classList.add('visible');
    el.caja.classList.remove('visible');
    pegarAlFondo($('.tel-msjs', el.tel));
    Sonido.efecto('vibra');
    modo = 'tel';
  }
  /* El chat se queda pegado al último mensaje: cuando aparecen las respuestas o «Continuar» abajo (la caja se hace
     más chica), cuando carga una imagen o llega un mensaje. Si la persona sube a leer algo, se le deja ahí. */
  let vigia = null;
  function pegarAlFondo(caja) {
    let pegado = true;
    const bajar = () => { caja.scrollTop = caja.scrollHeight; };
    const abajo = () => caja.scrollHeight - caja.scrollTop - caja.clientHeight < 48;
    /* solo la persona lo despega (rueda o dedo); el desplazamiento suave del propio chat no cuenta */
    caja.addEventListener('scroll', () => { if (abajo()) pegado = true; }, { passive: true });
    const tocado = () => requestAnimationFrame(() => { if (!abajo()) pegado = false; });
    caja.addEventListener('wheel', tocado, { passive: true });
    caja.addEventListener('touchmove', tocado, { passive: true });
    if (vigia) vigia.disconnect();
    vigia = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (pegado) bajar(); }) : null;
    if (vigia) vigia.observe(caja);
    caja.bajar = () => { pegado = true; bajar(); requestAnimationFrame(bajar); };
    caja.vigilar = (d) => { if (vigia) vigia.observe(d); };
  }
  const alFondo = () => { const c = el.tel && $('.tel-msjs', el.tel); if (c && c.bajar) c.bajar(); };
  /* Notas de voz del chat: si hay grabación de quien la manda, se oye al tocarla (o con Enter). */
  const notaDeVoz = (m) => typeof Voces !== 'undefined' && typeof m.texto === 'string' && Voces.QUIEN_CHAT[m.de] && Voces.archivo(Voces.QUIEN_CHAT[m.de], m.texto);
  let notaSonando = null;
  function oirNota(caja, m) {
    if (notaSonando) { const { h, c } = notaSonando; notaSonando = null; h.cortar(); if (c === caja) return; } // tocarla otra vez la para
    const h = Sonido.actuada(Voces.QUIEN_CHAT[m.de], m.texto, { modo: 'audio' });
    if (!h) return;
    notaSonando = { h, c: caja };
    caja.classList.add('cargando');
    h.listo.then(si => { caja.classList.remove('cargando'); if (si && notaSonando && notaSonando.h === h) { caja.style.setProperty('--dura', h.dura + 's'); caja.classList.add('sonando'); }  });
    h.fin.then(() => { caja.classList.remove('sonando', 'cargando'); if (notaSonando && notaSonando.h === h) notaSonando = null; });
  }
  function burbuja(m, grupo) {
    const d = document.createElement('div');
    const yo = m.de === 'yo';
    d.className = `msj ${yo ? 'yo' : 'otro'} ${m.clase || ''}`;
    d.innerHTML = `${!yo && grupo ? `<small class="autor">${esc(m.de)}</small>` : ''}
      ${m.audio ? `<div class="audio"${notaDeVoz(m) ? ` role="button" tabindex="0" aria-label="Escuchar la nota de voz"` : ''}><span class="play">${Iconos.svg('play')}</span><span class="onda"></span><small>${m.audio}</small></div>${m.texto ? `<p class="transcripcion">“${formato(m.texto)}”</p>` : ''}`
        : m.img ? `<div class="img-msj">${m.img}</div>${m.texto ? `<p>${formato(m.texto)}</p>` : ''}`
          : `<p>${formato(val(m.texto))}</p>`}
      <span class="hora">${esc(m.hora || '')}${yo ? ' ✓✓' : ''}</span>`;
    const nota = notaDeVoz(m) && d.querySelector('.audio');
    if (nota) {
      const mmss = (x) => `${Math.floor(Math.round(x) / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
      Sonido.duracion(Voces.QUIEN_CHAT[m.de], m.texto).then(x => { if (x) nota.querySelector('small').textContent = mmss(x); }); // lo que de verdad dura
      nota.addEventListener('click', (e) => { e.stopPropagation(); oirNota(nota, m); });
      nota.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); oirNota(nota, m); } });
    }
    return d;
  }
  async function mensajes(lista, grupo) {
    const caja = $('.tel-msjs', el.tel);
    for (const m of lista) {
      if (m.si && !m.si(s)) continue;
      if (m.de !== 'yo' && !rapido && !reducido()) {
        const tecleo = document.createElement('div');
        tecleo.className = 'msj otro escribiendo';
        tecleo.innerHTML = '<i></i><i></i><i></i>';
        caja.appendChild(tecleo); alFondo();
        await espera(Math.min(1700, 550 + String(val(m.texto) || '').length * 14));
        tecleo.remove();
      } else if (!rapido && !reducido()) await espera(350);
      const b = caja.appendChild(burbuja(m, grupo));
      if (caja.vigilar) caja.vigilar(b);
      Sonido.efecto(m.de === 'yo' ? 'envia' : 'notif');
      alFondo();
    }
  }
  function botonTel(texto) {
    return new Promise(resolve => {
      const pie = $('.tel-pie', el.tel);
      pie.innerHTML = `<button class="tel-seguir">${texto}</button>`;
      alFondo(); // que el último mensaje se lea sin desplazarse
      $('.tel-seguir', pie).addEventListener('click', (e) => { e.stopPropagation(); pie.innerHTML = ''; resolve(); });
    });
  }
  function respuestasTel(ops) {
    return new Promise(resolve => {
      const pie = $('.tel-pie', el.tel);
      pie.innerHTML = `<p class="tel-pista">Responder</p>${ops.map((o, i) => `<button class="tel-resp" data-i="${i}">${formato(val(o.t))}</button>`).join('')}`;
      alFondo(); // que el último mensaje siga a la vista
      pie.querySelectorAll('.tel-resp').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); pie.innerHTML = ''; resolve(ops[+b.dataset.i]); }));
      elegir.teclas = (k) => { if (ops[k - 1]) { pie.innerHTML = ''; resolve(ops[k - 1]); } };
    });
  }
  /* Pasar a otro chat dentro del mismo celular (p. ej. del grupo al privado de alguien). */
  async function cambiarChat(c) {
    const msjs = $('.tel-msjs', el.tel), cab = $('.tel-cab', el.tel);
    if (!reducido() && !rapido) { msjs.classList.add('saliendo'); await espera(260); }
    cab.className = `tel-cab ${c.app || 'wa'}`;
    cab.innerHTML = `${avatar(c.chat, c.avatar)}<div><b>${esc(c.chat)}</b><small>${esc(c.sub || '')}</small></div>`;
    msjs.innerHTML = (c.previos || []).map(m => burbuja(m, false).outerHTML).join('');
    msjs.classList.remove('saliendo');
    alFondo();
    msjs.classList.add('entrando');
    setTimeout(() => msjs.classList.remove('entrando'), 400);
    if (!reducido() && !rapido) await espera(350);
  }
  function cerrarTel() { el.tel.classList.remove('visible'); modo = 'nada'; }

  /* ---------- Pensamientos de Yare (revisar / celular explorable) ----------
     Aparecen uno a la vez y se desvanecen. Los que valen la pena (lo que el jugador tocó a propósito)
     se guardan en «Lo que pensé» para volver a leerlos. */
  const HTML_PENSAR = `<div class="pensar-zona" aria-live="polite"></div>
    <div class="pensar-memoria" hidden><button class="pensar-boton" aria-expanded="false">${Iconos.svg('pensar')} Lo que pensé <span>0</span></button><ul class="rev-notas" hidden></ul></div>`;
  function pensamientos(raiz) {
    const zona = $('.pensar-zona', raiz), memoria = $('.pensar-memoria', raiz), lista = $('.rev-notas', raiz), boton = $('.pensar-boton', raiz);
    const guardados = new Set();
    let actual = null, reloj = null;
    boton.addEventListener('click', (e) => {
      e.stopPropagation();
      lista.hidden = !lista.hidden;
      boton.setAttribute('aria-expanded', !lista.hidden);
    });
    const quitar = (d) => { d.classList.add('fuera'); setTimeout(() => d.remove(), reducido() ? 0 : 450); };
    /* se quitan antes con un toque: sobre el pensamiento o en una parte de la pantalla donde no hay nada que tocar */
    const quitarActual = () => { if (actual) { actual.voz?.cortar(); quitar(actual); clearTimeout(reloj); actual = null; } }; // si lo quita, deja de pensarlo en voz
    zona.addEventListener('click', (e) => { if (e.target.closest('.pensar')) { e.stopPropagation(); quitarActual(); } });
    raiz.addEventListener('click', (e) => { if (!e.target.closest('button, a, input, label, [data-p], [data-ir], [data-a], .pensar-memoria')) quitarActual(); });
    mostrar.quitarActual = quitarActual;
    return mostrar;
    function mostrar(id, texto, recordar) {
      if (actual) { quitar(actual); clearTimeout(reloj); }
      const d = document.createElement('div');
      d.className = 'pensar';
      d.innerHTML = `<span class="quien-piensa">${NOMBRES[H.prota || 'yare'] || 'Yare'}</span>${formato(texto)}`; // en las historias extra piensa otra persona
      zona.appendChild(d);
      actual = d;
      const voz = d.voz = Sonido.actuada(H.prota || 'yare', texto, { modo: 'piensa' }); // se oye como dentro de la cabeza
      const dura = Math.min(9000, Math.max(4500, 3000 + texto.length * 45));
      const quitarLuego = (ms) => { clearTimeout(reloj); reloj = setTimeout(() => { quitar(d); if (actual === d) actual = null; }, ms); };
      quitarLuego(dura);
      if (voz) voz.listo.then(si => { if (si && actual === d && voz.dura * 1000 + 1200 > dura) quitarLuego(voz.dura * 1000 + 1200); }); // que no se vaya antes de que termine de pensarlo
      if (recordar && !guardados.has(id)) {
        guardados.add(id);
        const li = document.createElement('li');
        li.innerHTML = formato(texto);
        lista.appendChild(li);
        memoria.hidden = false;
        $('span', boton).textContent = guardados.size;
      }
    }
  }

  /* La pista de controles de la portada cambia si se juega con teclado, pantalla táctil o mando */
  Entrada.alCambiar(() => document.querySelectorAll('.pista-controles').forEach(e => { e.innerHTML = Entrada.resumen('portada'); }));

  /* ---------- Paneles a pantalla completa ---------- */
  function panel(html, clase) {
    el.panel.className = `panel visible ${clase}`;
    el.panel.innerHTML = html;
    el.caja.classList.remove('visible');
    return el.panel;
  }
  function cerrarPanel() { el.panel.className = 'panel'; el.panel.innerHTML = ''; }

  /* ---------- Ejecutar nodos ---------- */
  async function ir(id) {
    if (!H.nodos[id]) { console.error('Nodo inexistente:', id); return; }
    s.nodo = id;
    const n = H.nodos[id];
    if (n.alEntrar) n.alEntrar(s); // efectos al llegar a la escena (p. ej. calcular consecuencias)
    const escId = val(n.escena);
    const actores = val(n.actores);
    if (escId && (escId !== escena.id || (actores && JSON.stringify(actores) !== JSON.stringify(escena.actores)))) ponerEscena(escId, actores, n.quien);
    else if (actores && JSON.stringify(actores) !== JSON.stringify(escena.actores)) ponerEscena(escena.id, actores, n.quien);
    s.escena = { id: escena.id, actores: escena.actores }; // al continuar la partida se vuelve a poner este escenario
    if (n.pared !== undefined && typeof Pared !== 'undefined') { s.pared = val(n.pared); Pared.aplicar(s.pared, el); } // la cuarta pared (pared.js)
    guardar();
    precargarSig(n);
    const sig = await (TIPOS[n.tipo] || TIPOS.narra)(n);
    const destino = val(sig ?? n.sig);
    if (destino) ir(destino);
  }

  /* La voz de lo que sigue se empieza a bajar desde ahora: en la página publicada cada voz tarda un poco en llegar
     y, si llegaba tarde, se oía cuando ya se había pasado a otra cosa (o no se oía). */
  function precargarSig(n) {
    try {
      const d = n.tipo === 'elige' ? null : H.nodos[val(n.sig)];
      if (!d) return;
      if (d.tipo === 'dice' || d.tipo === 'elige') Sonido.precargar(val(d.quien) || (d.tipo === 'dice' ? null : H.prota || 'yare'), val(d.texto));
      else if (d.tipo === 'narra') Sonido.precargar(H.prota || 'yare', val(d.texto));
    } catch (e) { /* lo que depende de algo que todavía no pasa se baja cuando llegue */ }
  }

  async function reacciones(lista) {
    for (const [q, t] of (lista || [])) await decir(q, t);
  }

  const TIPOS = {
    async titulo(n) {
      el.caja.classList.remove('visible');
      s.etiqueta = `${n.sup} · ${n.titulo}`;
      Sonido.efecto('titulo');
      el.etiqueta.textContent = s.etiqueta;
      const p = panel(`<div class="titulo-cap"><p class="sup">${esc(n.sup)}</p><h1>${esc(n.titulo)}</h1><p class="sub">${esc(n.sub || '')}</p><svg viewBox="0 0 300 30" class="hilo-linea"><path d="M4 18 C60 2 90 28 150 14 S240 4 296 16"/></svg><p class="toca">Toca para continuar</p></div>`, 'titulo');
      await new Promise(r => { p.addEventListener('click', r, { once: true }); modo = 'esperando'; alAvanzar = r; });
      modo = 'nada'; alAvanzar = null;
      cerrarPanel();
    },
    async narra(n) { await decir(null, n.texto, n.clase); },
    async dice(n) { await decir(val(n.quien), n.texto, n.clase, n.bloquea, n.retiene); },
    async salto() {},
    async elige(n) {
      if (typeof Pared !== 'undefined') Pared.habla(n.quien || null);
      if (n.texto) { resaltar(n.quien || null); await mostrarCaja(n.quien || null, n.texto); }
      else { el.caja.className = 'caja visible'; el.texto.innerHTML = ''; el.nombre.textContent = ''; }
      const op = await elegir(n);
      aplicar(op);
      await reacciones(val(op.dice));
      return op.ir;
    },
    async tel(n) {
      abrirTel(n);
      const grupo = !!n.grupo;
      await mensajes(val(n.mensajes), grupo);
      const ops = n.opciones ? (val(n.opciones) || null)?.filter(o => !o.si || o.si(s)) : null;
      let op = null;
      if (ops) {
        op = await respuestasTel(ops);
        aplicar(op);
        const otro = val(op.chat); // la respuesta se escribe en otro chat
        if (otro) await cambiarChat(otro);
        const g = otro ? !!otro.grupo : grupo;
        // Lo que se escribe en el chat: «…» marca diálogo en la opción, pero en el mensaje no va.
        if (op.yo !== false) await mensajes([{ de: 'yo', texto: val(op.yo) || String(val(op.t)).replace(/^«([\s\S]*)»$/, '$1'), hora: val(n.hora) }], g); // yo: false = no se escribe nada (dejar en visto)
        if (op.respuesta) await mensajes(val(op.respuesta), g);
      }
      await botonTel(n.boton || 'Continuar');
      cerrarTel();
      if (op) await reacciones(val(op.dice));
      return op?.ir;
    },
    /* Revisar un mensaje pieza por pieza (como en Orwell o Papers, Please). Revisar es opcional. */
    async revisar(n) {
      const partes = val(n.partes);
      const ops = val(n.opciones).filter(o => !o.si || o.si(s));
      const vistos = new Set();
      const p = panel(`<div class="revisar-caja">
          <div class="rev-tel">
            <div class="rev-cab ${n.app || ''}">${val(n.cabecera)}</div>
            <div class="rev-cuerpo">${partes.map(x => `<button class="pista" data-id="${x.id}">${x.html}</button>`).join('')}</div>
          </div>
          <div class="rev-lado">
            ${n.texto ? `<p class="rev-texto">${formato(val(n.texto))}</p>` : ''}
            <p class="rev-indica">${Iconos.svg('lupa')} ${esc(n.indica || 'Toca cualquier parte para revisarla.')}</p>
            ${HTML_PENSAR}
            <p class="sup">¿Qué haces?</p>
            <div class="rev-ops">${ops.map((o, i) => `<button class="opcion" data-i="${i}"><span>${i + 1}</span>${formato(val(o.t))}</button>`).join('')}</div>
          </div>
        </div>`, 'revisar');
      const pensar = pensamientos(p);
      p.querySelectorAll('.pista').forEach(b => b.addEventListener('click', (e) => {
        e.stopPropagation();
        const x = partes.find(q => q.id === b.dataset.id);
        b.classList.add('vista');
        vistos.add(x.id);
        pensar(x.id, val(x.nota), true); // tocarla otra vez la vuelve a mostrar
      }));
      const op = await new Promise(r => {
        p.querySelectorAll('.rev-ops .opcion').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); r(ops[+b.dataset.i]); }));
        modo = 'opciones';
        elegir.teclas = (k) => { if (ops[k - 1]) r(ops[k - 1]); };
      });
      modo = 'nada';
      if (n.marca) s.m[n.marca] = vistos.size;
      cerrarPanel();
      aplicar(op);
      await reacciones(val(op.dice));
      return op.ir;
    },
    /* Celular explorable: pantallas por las que el jugador navega a su ritmo (bandeja, perfiles, menú…).
       Lo que Yare piensa al ver algo aparece a la derecha; nunca confirma si algo es falso. */
    async app(n) {
      const P = val(n.pantallas), piezas = val(n.piezas) || {};
      const ops = val(n.opciones).filter(o => !o.si || o.si(s));
      const est = { pila: [...(n.pila || [n.inicio])], vistos: new Set(), pensados: new Set() };
      const p = panel(`<div class="revisar-caja app-caja">
          <div class="rev-tel app-tel">
            ${n.barra ? '<div class="app-barra"></div>' : ''}
            <div class="app-cab"></div>
            <div class="app-cuerpo"></div>
            ${n.tabs ? `<nav class="app-tabs">${n.tabs.map(([id, txt]) => `<button data-tab="${id}">${txt}</button>`).join('')}</nav>` : ''}
          </div>
          <div class="rev-lado">
            ${n.texto ? `<p class="rev-texto">${formato(val(n.texto))}</p>` : ''}
            <p class="rev-indica">${Iconos.svg('celular')} ${esc(n.indica || 'Puedes moverte por el celular con calma.')}</p>
            ${HTML_PENSAR}
            <p class="sup">¿Qué haces?</p>
            <div class="rev-ops">${ops.map((o, i) => `<button class="opcion" data-i="${i}"><span>${i + 1}</span>${formato(val(o.t))}</button>`).join('')}</div>
          </div>
        </div>`, 'revisar app');
      const cab = $('.app-cab', p), cuerpo = $('.app-cuerpo', p), mostrarPensamiento = pensamientos(p);
      let resolver;
      /* Lo de las pantallas se piensa una sola vez y no se guarda (salvo que la pantalla diga «recordar»);
         lo que el jugador toca a propósito se guarda y se puede volver a mostrar tocándolo otra vez. */
      const pensar = (id, texto, recordar = true, otraVez = false) => {
        if (!texto || (est.pensados.has(id) && !otraVez)) return;
        est.pensados.add(id);
        mostrarPensamiento(id, val(texto), recordar);
      };
      const api = {
        pensar, hilo,
        ir: (id) => { est.pila.push(id); mostrar(); },
        atras: () => { if (est.pila.length > 1) est.pila.pop(); mostrar(); },
        /* Resolver desde una acción (p. ej. se acabó el tiempo); busca también entre opciones ocultas. */
        elegir: (id) => { const op = val(n.opciones).find(o => o.id === id); if (op) setTimeout(() => resolver(op), reducido() ? 0 : 1600); }
      };
      function mostrar() {
        const id = est.pila[est.pila.length - 1], pa = P[id];
        est.vistos.add(id);
        cab.innerHTML = `${est.pila.length > 1 ? '<button class="app-atras" data-atras aria-label="Atrás">‹</button>' : ''}<b>${formato(val(pa.titulo))}</b>`;
        cuerpo.innerHTML = typeof pa.cuerpo === 'function' ? pa.cuerpo(s, est) : pa.cuerpo;
        cuerpo.scrollTop = 0;
        if (n.barra) $('.app-barra', p).innerHTML = n.barra(s, est);
        p.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('activa', b.dataset.tab === (pa.tab || est.pila[0])));
        pensar('ver:' + id, pa.pensar, !!pa.recordar);
      }
      p.querySelector('.app-tel').addEventListener('click', (e) => {
        e.stopPropagation();
        const b = e.target.closest('[data-ir],[data-atras],[data-tab],[data-p],[data-a],[data-elige]');
        if (!b) { mostrarPensamiento.quitarActual(); return; } // un toque en el celular donde no hay nada quita el pensamiento
        if (b.dataset.p) { b.classList.add('vista'); pensar(b.dataset.p, piezas[b.dataset.p], true, true); }
        if (b.dataset.a && n.acciones?.[b.dataset.a]) { n.acciones[b.dataset.a](s, est, api, b); guardar(); mostrar(); } // b: el botón (p. ej. su data-valor)
        if (b.dataset.ir) api.ir(b.dataset.ir);
        if (b.hasAttribute('data-atras')) api.atras();
        if (b.dataset.tab) { est.pila = [b.dataset.tab]; mostrar(); }
        if (b.dataset.elige) { const op = ops.find(o => o.id === b.dataset.elige); if (op) resolver(op); }
      });
      mostrar();
      const op = await new Promise(r => {
        resolver = r;
        p.querySelectorAll('.rev-ops .opcion').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); r(ops[+b.dataset.i]); }));
        modo = 'opciones';
        elegir.teclas = (k) => { if (ops[k - 1]) r(ops[k - 1]); };
      });
      modo = 'nada';
      if (n.marca) { s.m[n.marca] = est.pensados.size; s.m[n.marca + 'Vistas'] = [...est.vistos]; }
      cerrarPanel();
      aplicar(op);
      await reacciones(val(op.dice));
      return op.ir;
    },
    async caminar(n) {
      Sonido.musica(n.musica !== undefined ? n.musica : n.mundo); // musica: null = solo el ambiente
      await new Promise(r => Caminar.iniciar(n, s, el, () => { cerrarPanel(); guardar(); r(); }));
      Sonido.musica(null); Sonido.ambiente(escena.id);
    },
    /* Minijuegos de las historias extra (minijuegos.js): Cráter, la bandeja, la llamada, el grupo, las puntadas. */
    async juego(n) { await new Promise(r => Minijuegos[n.juego](n, s, el, r)); cerrarPanel(); guardar(); },
    /* «Del otro lado» (pared.js): acciones que rompen la cuarta pared, como preguntar tu nombre */
    async pared(n) { await new Promise(r => Pared.acciones[n.accion](n, s, el, r)); cerrarPanel(); guardar(); },
    /* Un adelanto (o un «después»): pantalla oscura, la hora arriba y unas líneas que aparecen una por una.
       Líneas: [quien | null, texto, 'chat'?]; sin quien es narración. */
    async avance(n) {
      el.caja.classList.remove('visible');
      const p = panel(`<div class="avance"><p class="sup">${esc(val(n.sup) || '')}</p><div class="av-lineas"></div><p class="toca">${esc(n.toca || 'Toca para continuar')}</p></div>`, `avance ${n.clase || ''}`);
      const caja = $('.av-lineas', p);
      p.addEventListener('click', () => avanzar());
      if (n.musica !== undefined) Sonido.musica(n.musica);
      if (n.efecto) Sonido.efecto(n.efecto);
      for (const l of val(n.lineas).filter(Boolean)) {
        const [quien, texto, tipo] = l, t = val(texto);
        const d = document.createElement('div');
        d.className = `av-linea ${quien ? 'dice' : 'narra'} ${tipo || ''}`;
        if (quien) d.dataset.quien = quien;
        d.innerHTML = `${quien ? `<b>${esc(NOMBRES[quien] || quien)}</b>` : ''}<p>${formato(t)}</p>`;
        caja.appendChild(d);
        if (tipo === 'chat') Sonido.efecto('notif'); else if (quien) Sonido.voz(quien, t); else if (!Sonido.actuada(H.prota || 'yare', t, { modo: 'narra' })) Sonido.narrar(t);
        await espera(reducido() ? 0 : 450);
        await esperarClic();
        Sonido.callar();
      }
      if (n.musica !== undefined) Sonido.musica(null);
      cerrarPanel();
    },
    /* Cinemática muda de un final (cine.js): solo música. */
    async cine(n) { await Cine.reproducir(val(n.guion), el); cerrarPanel(); },
    async clave(n) { return new Promise(r => Clave.iniciar(n, s, el, () => { cerrarPanel(); guardar(); r(); })); },
    async ciber(n) { return new Promise(r => Ciber.iniciar(n, s, el, (marcas) => { cerrarPanel(); guardar(); r(); })); },
    async diario(n) {
      Sonido.efecto('papel'); Sonido.musica('diario');
      const p = panel(`<div class="libreta"><p class="fecha">${esc(n.fecha)}</p>${val(n.parrafos).filter(Boolean).map(t => `<p>${formato(t)}</p>`).join('')}<p class="firma">${esc(n.firma || '— Y.')}</p><button class="boton">Cerrar la libreta</button></div>`, 'diario');
      await new Promise(r => $('.boton', p).addEventListener('click', r));
      Sonido.efecto('papel');
      cerrarPanel();
    },
    async tejido(n) {
      Sonido.efecto('tejido'); Sonido.musica('diario');
      const p = panel(Tejido.html(val(n.filas) || H.tejido, s, val(n.sueltos), n.proximo, n.titulo, n.sup), 'tejido');
      if (typeof Libreta !== 'undefined') Libreta.anotar(H, s, true); // las palabras del día se anotan al cerrarlo
      await new Promise(r => $('.boton', p).addEventListener('click', r));
      if (n.sig !== 's9c') Sonido.musica(null);
      cerrarPanel();
    },
    async fin(n) {
      if (typeof Libreta !== 'undefined') { Libreta.final(H, val(n.titulo)); Libreta.anotar(H, s, true); }
      const p = panel(`<div class="fin-demo"><p class="sup">${esc(val(n.sup))}</p><h1>${esc(val(n.titulo))}</h1><p>${esc(val(n.texto))}</p>
        <div class="botones">${H.tejidos ? '<button class="boton" data-a="patron">Tu patrón de bordado</button>' : ''}<button class="boton ${H.tejidos ? 'vacio' : ''}" data-a="otra">Jugar otra vez</button><button class="boton vacio" data-a="libreta">Tu libreta</button>${!H.extra && typeof Habla !== 'undefined' ? '<button class="boton vacio" data-a="habla">Habla con Yare</button>' : ''}<button class="boton vacio" data-a="portada">Volver a la portada</button>${H.extra ? '<a class="boton vacio" href="index.html">Ir a la historia principal</a>' : '<a class="boton vacio" href="propuesta.html">Leer la propuesta</a>'}</div></div>`, 'fin');
      $('[data-a="patron"]', p)?.addEventListener('click', (e) => { e.stopPropagation(); Patron.abrir(s, H, { titulo: val(n.titulo) }); });
      $('[data-a="otra"]', p).addEventListener('click', () => { cerrarPanel(); s = nuevoEstado(); guardar(); ir(H.inicio); });
      $('[data-a="portada"]', p).addEventListener('click', () => { cerrarPanel(); portada(); });
      $('[data-a="libreta"]', p).addEventListener('click', (e) => { e.stopPropagation(); Libreta.abrir('finales'); });
      $('[data-a="habla"]', p)?.addEventListener('click', (e) => { e.stopPropagation(); Habla.abrir(); });
      return null;
    }
  };

  /* Partidas guardadas antes de que se guardara el escenario: el último nodo anterior que pone uno */
  function escenaPrevia(id) {
    let ultima = null;
    for (const [k, n] of Object.entries(H.nodos)) {
      if (k === id) break;
      const e = n.escena && val(n.escena);
      if (e) ultima = { id: e, actores: val(n.actores) || [] };
      else if (n.actores && ultima) ultima.actores = val(n.actores);
    }
    return ultima;
  }

  /* ---------- Portada ---------- */
  /* Las historias extra se abren con un código QR (index.html?extra=…). Las que ya encontraste se recuerdan en
     este navegador y salen en la portada principal; las demás se ven como «escondidas». */
  const ENCONTRADAS = 'hilorojo:extras';
  const extras = () => (typeof EXTRAS !== 'undefined' ? EXTRAS : {}); // EXTRAS es const: no vive en window
  const encontradas = () => { try { return JSON.parse(localStorage.getItem(ENCONTRADAS)) || []; } catch (e) { return []; } };
  function encontrar(id) { const e = encontradas(); if (!e.includes(id)) { e.push(id); try { localStorage.setItem(ENCONTRADAS, JSON.stringify(e)); } catch (err) { /* nada */ } } }
  function panelExtras() {
    const lista = Object.values(extras() || {}).filter(x => x && x.id), ya = encontradas();
    const capa = document.createElement('div');
    capa.className = 'extras-capa';
    capa.innerHTML = `<div class="extras-caja" role="dialog" aria-label="Historias extra"><p class="sup">Historias extra</p><h2>${ya.filter(id => lista.some(x => x.id === id)).length} de ${lista.length} encontradas</h2>
      <p class="sub">Están escondidas fuera del juego: cada una se abre con un código QR. Cuando abres una, se queda aquí.${typeof Libreta !== 'undefined' ? (Libreta.extrasCompletas() ? ' Ya llegaste a un final en las cinco historias de esa semana: tu patrón de bordado lleva la puntada de oro.' : ' Si llegas a un final en las cinco historias de esa semana, tu patrón de bordado gana algo.') : ''}</p>
      <div class="extras-lista">${lista.map(x => ya.includes(x.id)
        ? `<div class="extra-fila"><a class="extra-tarjeta" href="index.html?extra=${x.id}"><b>${esc(x.titulo)}</b><small>${esc(x.sub || '')}</small></a><button class="extra-qr" data-qr="${x.id}" aria-label="Mostrar el código QR de ${esc(x.titulo)}">QR</button></div>`
        : `<div class="extra-tarjeta escondida"><b>Historia escondida</b><small>Búscala con un código QR</small></div>`).join('')}</div>
      <button class="boton vacio" data-a="cerrar">Volver</button></div>`;
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('visible'));
    const cerrar = () => { capa.classList.remove('visible'); setTimeout(() => capa.remove(), 350); };
    capa.addEventListener('click', (e) => {
      e.stopPropagation();
      const q = e.target.closest('[data-qr]');
      if (q && typeof QR !== 'undefined') { // para que alguien más la escanee desde tu pantalla
        const abierto = q.parentElement.nextElementSibling?.classList.contains('extra-codigo');
        capa.querySelectorAll('.extra-codigo').forEach(c => c.remove());
        if (!abierto) q.parentElement.insertAdjacentHTML('afterend', `<div class="extra-codigo">${QR.svg(location.origin + location.pathname + '?extra=' + q.dataset.qr, { margen: 2 })}<small>Escanéalo con la cámara de otro celular</small></div>`);
        return;
      }
      if (e.target === capa || e.target.closest('[data-a="cerrar"]')) cerrar();
    });
    capa.querySelector('[data-a="cerrar"]').focus({ preventScroll: true });
  }

  function portada() {
    if (typeof Pared !== 'undefined') Pared.quitar();
    ponerEscena(H.escenaPortada || 'encinal', []);
    Sonido.musica('portada');
    el.caja.classList.remove('visible');
    el.etiqueta.textContent = '';
    const hay = cargar();
    const nExtras = Object.keys(extras() || {}).length;
    const cabeza = H.extra
      ? `<p class="sup">Historia extra · Hilo Rojo</p><h1 class="extra-titulo">${esc(H.titulo)}</h1>`
      : `<p class="sup">Una historia sobre lo que dejamos a la vista</p><h1>Hilo <span>Rojo</span></h1>${typeof Libreta !== 'undefined' && Libreta.extrasCompletas() ? '<p class="portada-oro" title="Terminaste las cinco historias extra"><span class="puntada-oro" aria-hidden="true"></span>Puntada de oro</p>' : ''}`;
    const p = panel(`
      <div class="portada">
        ${cabeza}
        <svg viewBox="0 0 300 30" class="hilo-linea"><path d="M4 18 C60 2 90 28 150 14 S240 4 296 16"/></svg>
        ${H.extra && H.sub ? `<p class="extra-sub">${esc(H.sub)}</p>` : ''}
        <div class="botones">
          ${hay && hay.nodo !== H.inicio ? `<button class="boton" data-a="seguir">Continuar · ${esc(hay.etiqueta || '')}</button>` : ''}
          <button class="boton ${hay && hay.nodo !== H.inicio ? 'vacio' : ''}" data-a="nueva">${H.extra ? 'Empezar' : 'Nueva partida'}</button>
          ${H.extra ? '' : nExtras ? `<button class="boton vacio" data-a="extras">Historias extra · ${encontradas().filter(id => extras()[id]).length}/${nExtras}</button>` : ''}
          ${typeof Libreta !== 'undefined' ? `<button class="boton vacio" data-a="libreta">Tu libreta · ${Libreta.cuenta().palabras}/${Libreta.cuenta().total}</button>` : ''}
          ${!H.extra && typeof Habla !== 'undefined' && Habla.disponible() ? '<button class="boton vacio" data-a="habla">Habla con Yare</button>' : ''}
          ${H.extra ? '<a class="boton vacio" href="index.html">Ir a la historia principal</a>' : '<a class="boton vacio" href="propuesta.html">Leer la propuesta</a>'}
        </div>
        <div class="portada-mini"><button type="button" data-a="ajustes">Ajustes de lectura y sonido</button>${typeof App !== 'undefined' && !App.instalada() ? '<button type="button" data-a="instalar">Instalar como app</button>' : ''}</div>
        <p class="nota">${H.extra ? esc(H.nota || 'Una historia corta del mismo mundo. Tu avance aquí se guarda aparte.') : 'Cada decisión deja un hilo. Algunos se cruzan días después.'}<br><span class="pista-controles">${Entrada.resumen('portada')}</span></p>
      </div>`, 'inicio');
    $('[data-a="extras"]', p)?.addEventListener('click', (e) => { e.stopPropagation(); panelExtras(); });
    $('[data-a="libreta"]', p)?.addEventListener('click', (e) => { e.stopPropagation(); Libreta.abrir(); });
    $('[data-a="habla"]', p)?.addEventListener('click', (e) => { e.stopPropagation(); Habla.abrir(); });
    $('[data-a="instalar"]', p)?.addEventListener('click', (e) => { e.stopPropagation(); App.instalar(); });
    $('[data-a="ajustes"]', p)?.addEventListener('click', (e) => { // el mismo menú de pausa, sin lo que solo sirve a media partida
      e.stopPropagation(); const m = $('#menu-juego'); m.classList.add('desde-portada'); m.hidden = false; $('.solo-portada.boton', m)?.focus({ preventScroll: true });
    });
    /* Si el navegador no deja sonar hasta que se toque algo, se avisa (y el aviso se va solo en cuanto suena) */
    const oir = document.createElement('div');
    oir.className = 'aviso-sonido fuera';
    oir.innerHTML = `${Iconos.svg('sonido')} Toca cualquier parte para oír la música`;
    p.appendChild(oir);
    setTimeout(() => Sonido.alCambiar(on => { if (oir.isConnected) oir.classList.toggle('fuera', on || !Sonido.prefs().musica); }), 700);
    $('[data-a="nueva"]', p).addEventListener('click', () => { Sonido.iniciar(); Sonido.musica(null); cerrarPanel(); s = nuevoEstado(); guardar(); ir(H.inicio); });
    $('[data-a="seguir"]', p)?.addEventListener('click', () => {
      Sonido.iniciar(); Sonido.musica(null); cerrarPanel();
      s = Object.assign(nuevoEstado(), hay); el.etiqueta.textContent = s.etiqueta;
      const e = s.escena || escenaPrevia(s.nodo); // el escenario donde se quedó, no el de la portada
      if (e?.id) ponerEscena(e.id, e.actores);
      if (s.pared && typeof Pared !== 'undefined') Pared.aplicar(s.pared, el);
      ir(s.nodo);
    });
  }

  /* ---------- Arranque ---------- */
  function iniciar(historia) {
    H = historia;
    if (H.extra) encontrar(H.id); // se abrió con su código QR: ya cuenta como encontrada
    Object.assign(el, {
      escenario: $('#escenario'), caja: $('#caja'), nombre: $('#caja .nombre'), texto: $('#caja .texto'),
      opciones: $('#caja .opciones'), reloj: $('#caja .reloj'), tel: $('#tel'), panel: $('#panel'), avisos: $('#avisos'), etiqueta: $('#etiqueta')
    });

    /* La propuesta se abre en una capa encima del juego: así la música sigue sin cortarse ni volver a empezar */
    function abrirPropuesta() {
      if ($('.propuesta-capa')) return;
      $('#menu-juego').hidden = true;
      const c = document.createElement('div');
      c.className = 'propuesta-capa';
      c.innerHTML = '<iframe src="propuesta.html?dentro=1" title="Propuesta de Hilo Rojo"></iframe><button class="boton propuesta-volver">Volver al juego</button>';
      document.body.appendChild(c);
      const cerrar = () => { c.remove(); removeEventListener('message', mensaje); removeEventListener('keydown', esc, true); };
      const mensaje = (e) => { if (e.origin === location.origin && e.data === 'hilorojo:cerrar-propuesta') cerrar(); };
      const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
      addEventListener('message', mensaje); addEventListener('keydown', esc, true);
      c.querySelector('.propuesta-volver').addEventListener('click', (e) => { e.stopPropagation(); cerrar(); });
      c.querySelector('iframe').focus();
    }
    document.addEventListener('click', (e) => {
      if (!e.target.closest('a[href="propuesta.html"]')) return;
      e.preventDefault(); e.stopPropagation(); abrirPropuesta();
    }, true);
    const despertar = () => Sonido.iniciar();
    addEventListener('pointerdown', despertar, true); addEventListener('keydown', despertar, true);
    document.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, .tel, .menu-juego, .panel.visible:not(.titulo)')) return;
      avanzar();
    });
    document.addEventListener('keydown', (e) => {
      if (e.target.matches?.('input, textarea') || !$('#menu-juego').hidden) return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); avanzar(); }
      if (/^[1-4]$/.test(e.key) && elegir.teclas && (modo === 'opciones' || modo === 'tel')) elegir.teclas(+e.key);
    });
    document.addEventListener('pointermove', (e) => {
      if (reducido() || e.pointerType === 'touch') return;
      paralaje(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
    });
    let t;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => escena.id && ponerEscena(escena.id, escena.actores), 200); });
    /* Menú propio: el panel del navegador de la app bloquea confirm(). */
    const menu = $('#menu-juego');
    const cerrarMenu = () => { menu.hidden = true; menu.classList.remove('desde-portada'); };
    $('#menu').addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; });
    const pref = Sonido.prefs();
    menu.querySelectorAll('[data-s]').forEach(i => {
      if (i.type === 'checkbox') i.checked = !!pref[i.dataset.s]; else i.value = pref[i.dataset.s];
      i.addEventListener('input', () => { Sonido.iniciar(); Sonido.ajustar({ [i.dataset.s]: i.type === 'checkbox' ? i.checked : +i.value }); Sonido.efecto('clic'); });
    });
    menu.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('.ajustes-sonido')) return;
      const a = e.target.closest('[data-m]')?.dataset.m;
      if (!a || a === 'seguir' || e.target === menu) return cerrarMenu();
      if (a === 'libreta') { cerrarMenu(); return Libreta.abrir(); }
      if (a === 'ayuda') { cerrarMenu(); return Habla.abrir('ayuda'); }
      if (a === 'instalar') { cerrarMenu(); return App.instalar(); }
      if (a === 'reiniciar') { try { localStorage.removeItem(clave()); } catch (err) { /* nada */ } }
      location.reload();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarMenu(); });
    $('#rapido').addEventListener('click', (e) => { e.stopPropagation(); rapido = !rapido; e.currentTarget.classList.toggle('activo', rapido); e.currentTarget.setAttribute('aria-pressed', rapido); });
    portada();
  }

  return { iniciar, hilo, NOMBRES, formato, esc, val: (v) => val(v), estado: () => s, encontradas };
})();

/* ---------- Escena interactiva: crear la contraseña ---------- */
const Clave = (() => {
  const PERSONALES = ['bordad', 'hilo', 'rojo', 'encinal', 'chela', 'graciela', 'coronel', 'yare', 'tepetlan', 'abuela', 'lupita', 'cooperativa', '2024', '2025', '2026'];
  const COMUNES = ['123', 'abc', 'qwerty', 'contrasena', 'password', '000', '111'];

  function analizar(p) {
    const n = p.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const tipos = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;
    const personal = PERSONALES.some(x => n.includes(x));
    const comun = COMUNES.some(x => n.includes(x)) || /(.)\1\1/.test(p);
    if (p.length < 9 || personal || comun) return 'debil';
    if (p.length >= 14 && (tipos >= 3 || p.length >= 18)) return 'fuerte';
    return 'media';
  }

  const DICE = {
    debil: ['¡Esa! Esa hasta doña Tere se la aprende.', 'Perfecto, fácil. Así nadie batalla.', 'Ándale, esa sí.'],
    media: ['Mmm… ¿y eso cómo se lo dicto a doña Tere por teléfono?', 'Ok, pero me la vas a tener que repetir.', 'Ni que fuera la del banco, Yare.'],
    fuerte: ['¿Qué es eso? ¿Un hechizo?', 'Yare, por favor. Nadie se va a acordar de eso.', 'Ni yo me la aprendo, y eso que estoy viéndola.']
  };
  const PIENSA = {
    debil: 'Fácil de recordar. Para todas. Para cualquiera.',
    media: 'Ni tan fácil, ni tan difícil. Como casi todo lo que hago de noche.',
    fuerte: 'Nadie la va a adivinar. Ni siquiera Lupita, que me está viendo.'
  };

  function iniciar(n, s, el, listo) {
    const p = document.createElement('div');
    el.panel.className = 'panel visible clave';
    el.caja.classList.remove('visible');
    el.panel.innerHTML = `
      <div class="libro-pass">
        <p class="sup">Nueva página · Hilo Rojo · Bordados de El Encinal</p>
        <h2>Crea la contraseña de la página</h2>
        <p class="sit">Lupita se inclina sobre tu hombro para ver la pantalla.</p>
        <div class="campo-pass"><input id="pass" type="text" autocomplete="off" spellcheck="false" maxlength="40" placeholder="Escribe la contraseña…" aria-label="Contraseña de la página"></div>
        <p class="nota">Es un juego: no escribas una contraseña que uses de verdad.</p>
        <div class="lupe"><span class="quien">Lupita</span><p id="lupe-dice">Ándale, ponle algo fácil.</p></div>
        <p class="piensa" id="piensa"></p>
        <button class="boton" id="guardar-pass" disabled>Guardar contraseña</button>
      </div>`;
    const inp = el.panel.querySelector('#pass');
    const btn = el.panel.querySelector('#guardar-pass');
    let t, nivel = 'debil';
    inp.focus();
    inp.addEventListener('input', () => {
      btn.disabled = inp.value.length < 4;
      clearTimeout(t);
      t = setTimeout(() => {
        nivel = analizar(inp.value);
        const frases = DICE[nivel];
        el.panel.querySelector('#lupe-dice').textContent = frases[Math.floor(Math.random() * frases.length)];
        el.panel.querySelector('#piensa').textContent = inp.value.length >= 4 ? PIENSA[nivel] : '';
      }, 450);
    });
    btn.addEventListener('click', () => {
      nivel = analizar(inp.value);
      s.m.clave = nivel;
      s.m.claveLargo = inp.value.length;
      s.tejido.clave = nivel;
      inp.value = ''; // no se guarda el texto, solo qué tan fuerte era
      Motor.hilo(nivel === 'debil' ? 'Lupita aprobó tu contraseña.' : 'Lupita no se la va a aprender.');
      listo();
    });
  }
  return { iniciar, analizar };
})();

/* ---------- Tejido: diagrama de ramas al final del capítulo ---------- */
const Tejido = (() => {
  function html(todas, s, sueltos = [], proximo, titulo = 'El tejido de tu día', sup = 'Fin del capítulo') {
    const filas = todas.filter(f => s.tejido[f.clave] !== undefined); // solo lo que de verdad pasó en esta partida
    const ancho = 640, alto = 92;
    const pts = [];
    const nodos = filas.map((f, i) => {
      const y = 46 + i * alto;
      const n = f.opciones.length;
      return f.opciones.map(([v, etiqueta], j) => {
        const x = ancho * (j + 1) / (n + 1);
        const elegido = s.tejido[f.clave] === v;
        if (elegido) pts.push([x, y]);
        return `<g class="nodo ${elegido ? 'elegido' : ''}">
          <circle cx="${x}" cy="${y}" r="${elegido ? 11 : 8}"/>
          ${elegido ? `<path d="M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}" class="cruz"/>` : ''}
          <text x="${x}" y="${y + 30}" text-anchor="middle">${Motor.esc(etiqueta)}</text></g>`;
      }).join('') + `<text x="10" y="${y - 22}" class="fila-tit">${Motor.esc(f.titulo)}</text>`;
    }).join('');
    let d = '';
    pts.forEach(([x, y], i) => {
      if (!i) { d = `M${x} ${y}`; return; }
      const [px, py] = pts[i - 1];
      d += ` C${px} ${py + alto * .55} ${x} ${y - alto * .55} ${x} ${y}`;
    });
    const total = 46 + filas.length * alto;
    const ocultos = `<g class="oculto">${[0, 1, 2].map(j => `<circle cx="${ancho * (j + 1) / 4}" cy="${total}" r="8"/><text x="${ancho * (j + 1) / 4}" y="${total + 4}" text-anchor="middle">?</text>`).join('')}<text x="10" y="${total - 22}" class="fila-tit">${Motor.esc(proximo || 'Lo que sigue')}</text></g>`;
    return `<div class="tejido-caja">
      <p class="sup">${Motor.esc(sup)}</p><h2>${Motor.esc(titulo)}</h2>
      <p class="sub">El hilo rojo es tu camino. Los puntos grises son lo que no elegiste.</p>
      <svg viewBox="0 0 ${ancho} ${total + 30}" class="tejido-svg">
        ${filas.map((_, i) => `<line x1="0" x2="${ancho}" y1="${46 + i * alto + alto / 2 + 4}" y2="${46 + i * alto + alto / 2 + 4}" class="sep"/>`).join('')}
        <path d="${d}" class="hilo-camino"/>
        ${nodos}${ocultos}
      </svg>
      ${sueltos.length ? `<div class="sueltos"><h3>Hilos sueltos</h3><ul>${sueltos.map(t => `<li>${Motor.formato(t)}</li>`).join('')}</ul></div>` : ''}
      <button class="boton">Continuar</button>
    </div>`;
  }
  return { html };
})();
