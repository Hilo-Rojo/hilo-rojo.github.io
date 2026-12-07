/* Hilo Rojo · tu patrón de bordado. Al terminar la semana, las decisiones se vuelven un patrón de punto de cruz que se
   puede imprimir (con símbolos, para que sirva aunque la impresora sea de blanco y negro) o descargar como imagen.
   Cada banda es un día; cada motivo de 3 × 3 es una decisión (su forma depende de la opción que elegiste) y el centro
   es el dibujo de tu final. La orilla es el hilo rojo. Patron.abrir(s, H) abre la pantalla; nada se guarda ni se envía. */
const Patron = (() => {
  'use strict';
  /* colores de hilo: el rojo es el único fuerte, como en el juego */
  const HILOS = {
    R: { nombre: 'Rojo', color: '#D8283A', simbolo: '×' },
    C: { nombre: 'Ciruela', color: '#5E3D72', simbolo: '■' },
    P: { nombre: 'Rosa', color: '#E595B0', simbolo: '●' },
    D: { nombre: 'Durazno', color: '#F0AE7A', simbolo: '▲' },
    V: { nombre: 'Verde hoja', color: '#5B8C5A', simbolo: '◆' },
    M: { nombre: 'Malva', color: '#9F7FB8', simbolo: '○' },
    O: { nombre: 'Oro', color: '#D9A441', simbolo: '★' } // la recompensa: un final en cada una de las cinco historias extra
  };
  const oro = () => typeof Libreta !== 'undefined' && Libreta.extrasCompletas();
  const DIAS = ['Domingo y lunes', 'Martes', 'Miércoles', 'Jueves', 'Sábado'];
  const COLOR_DIA = ['D', 'P', 'M', 'V', 'C'];
  /* la forma del motivo depende de qué opción elegiste (primera, segunda…) */
  const MOTIVOS = [
    ['.x.', 'xox', '.x.'], // flor con centro rojo
    ['.x.', 'x.x', '.x.'], // rombo
    ['x.x', '.x.', 'x.x'], // aspa
    ['xxx', 'x.x', 'xxx'], // cuadro
    ['...', '.x.', '...'] // puntada
  ];
  const ANCHO = 43, CENTRO = 15;

  /* ---------- El dibujo del centro (15 × 15) según el final ---------- */
  function centro(final) {
    const g = Array.from({ length: CENTRO }, () => Array(CENTRO).fill(null));
    const pon = (x, y, c) => { if (x >= 0 && y >= 0 && x < CENTRO && y < CENTRO) g[y][x] = c; };
    const dentro = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
    /* una flor de cinco pétalos, como la del mantel de la abuela */
    const flor = ({ petalo = 'R', centroC = 'D', borde = null, suelto = -1 } = {}) => {
      const cx = 7, cy = 6;
      const petalos = [0, 1, 2, 3, 4].map(k => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; return [cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6]; });
      for (let y = 0; y < CENTRO; y++) for (let x = 0; x < CENTRO; x++) {
        petalos.forEach(([px, py], k) => {
          if (!dentro(x, y, px, py, 2.3)) return;
          const orilla = !dentro(x, y, px, py, 1.4);
          if (k === suelto) { if (orilla) pon(x, y, petalo); } // pétalo sin rellenar: la puntada suelta
          else pon(x, y, borde && orilla ? borde : petalo);
        });
        if (dentro(x, y, cx, cy, 1.6)) pon(x, y, centroC);
      }
      for (let y = 11; y < CENTRO; y++) pon(7, y, 'V'); // tallo
      [[5, 12], [4, 12], [9, 12], [10, 12], [5, 13], [9, 13]].forEach(([x, y]) => pon(x, y, 'V')); // hojas
    };
    if (final === 'hilo') flor();
    else if (final === 'puntada') { flor({ suelto: 1 }); [[11, 3], [12, 2], [13, 2], [14, 1]].forEach(([x, y]) => pon(x, y, 'R')); } // y el hilo que cuelga
    else if (final === 'bajo') flor({ petalo: 'C', centroC: 'R', borde: 'M' }); // la misma flor, con otro color
    else if (final === 'telar') {
      for (let y = 0; y < CENTRO; y++) for (let x = 0; x < CENTRO; x++) {
        const d = Math.abs(x - 7) + Math.abs(y - 7);
        if (d === 7) pon(x, y, 'R'); else if (d === 4) pon(x, y, 'C'); else if (d === 1) pon(x, y, 'D'); else if (d === 0) pon(x, y, 'R');
        if ((x === 7 || y === 7) && d > 1 && d < 7 && d !== 4) pon(x, y, 'P'); // la urdimbre del telar
      }
    } else { // nudo: dos lazadas que se cruzan
      for (let y = 0; y < CENTRO; y++) for (let x = 0; x < CENTRO; x++) {
        const a = Math.hypot(x - 5, y - 7), b = Math.hypot(x - 9, y - 7);
        if (a > 2.6 && a < 3.8) pon(x, y, 'R');
        if (b > 2.6 && b < 3.8 && !(x < 8 && x > 6)) pon(x, y, 'C');
      }
      [[7, 6], [7, 7], [7, 8]].forEach(([x, y]) => pon(x, y, 'D'));
    }
    return g;
  }

  /* ---------- Todo el patrón ---------- */
  function armar(s, H) {
    const bandas = (H.tejidos || [H.tejido]).map((filas, i) => ({
      dia: DIAS[i] || '', color: COLOR_DIA[i % COLOR_DIA.length],
      decisiones: filas.filter(f => s.tejido[f.clave] !== undefined).map(f => ({ forma: Math.min(MOTIVOS.length - 1, Math.max(0, f.opciones.findIndex(([v]) => v === s.tejido[f.clave]))), titulo: f.titulo }))
    }));
    const renglones = (b) => b.decisiones.length ? Math.ceil(b.decisiones.length / 9) : 0;
    const alto = (b) => renglones(b) ? renglones(b) * 4 - 1 : 0;
    const arriba = bandas.slice(0, 2), abajo = bandas.slice(2);
    const altoTotal = 2 + 2 + arriba.reduce((t, b) => t + alto(b) + 1, 0) + CENTRO + 1 + abajo.reduce((t, b) => t + alto(b) + 1, 0) + 1;
    const g = Array.from({ length: altoTotal }, () => Array(ANCHO).fill(null));
    const pon = (x, y, c) => { if (g[y] && x >= 0 && x < ANCHO) g[y][x] = c; };
    /* la orilla: el hilo rojo, con una puntada sí y otra no en las esquinas para que se vea cosido */
    for (let x = 0; x < ANCHO; x++) { pon(x, 0, 'R'); pon(x, altoTotal - 1, 'R'); }
    for (let y = 0; y < altoTotal; y++) { pon(0, y, 'R'); pon(ANCHO - 1, y, 'R'); }
    /* la puntada de oro: un aspa en cada esquina, por haber terminado las cinco historias extra */
    if (oro()) for (const [ex, ey] of [[1, 1], [ANCHO - 4, 1], [1, altoTotal - 4], [ANCHO - 4, altoTotal - 4]]) MOTIVOS[2].forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch === 'x') pon(ex + dx, ey + dy, 'O'); }));
    let y = 2;
    const banda = (b) => {
      b.y = y;
      b.decisiones.forEach((d, k) => {
        const fila = Math.floor(k / 9), col = k % 9, enFila = Math.min(9, b.decisiones.length - fila * 9);
        const x0 = Math.floor((ANCHO - (enFila * 4 - 1)) / 2) + col * 4, y0 = y + fila * 4;
        MOTIVOS[d.forma].forEach((r, dy) => [...r].forEach((ch, dx) => { if (ch === 'x') pon(x0 + dx, y0 + dy, b.color); if (ch === 'o') pon(x0 + dx, y0 + dy, 'R'); }));
      });
      y += alto(b) + 1;
    };
    arriba.forEach(banda);
    const c = centro(s.m.final), cx0 = Math.floor((ANCHO - CENTRO) / 2), cy0 = y;
    c.forEach((r, dy) => r.forEach((v, dx) => v && pon(cx0 + dx, cy0 + dy, v)));
    y += CENTRO + 1;
    abajo.forEach(banda);
    const cuenta = {};
    g.forEach(r => r.forEach(v => { if (v) cuenta[v] = (cuenta[v] || 0) + 1; }));
    return { g, ancho: ANCHO, alto: altoTotal, bandas, cuenta, decisiones: bandas.reduce((t, b) => t + b.decisiones.length, 0) };
  }

  /* ---------- Dibujo: en pantalla, cruces de color sobre manta; para imprimir, casillas con símbolo ---------- */
  function svg(p, { imprimir = false, lado = 14 } = {}) {
    const W = p.ancho * lado, Hh = p.alto * lado;
    let celdas = '';
    p.g.forEach((r, y) => r.forEach((v, x) => {
      if (!v) return;
      const h = HILOS[v], X = x * lado, Y = y * lado, m = lado * .18;
      celdas += imprimir
        ? `<rect x="${X}" y="${Y}" width="${lado}" height="${lado}" fill="${h.color}" opacity=".35"/><text x="${X + lado / 2}" y="${Y + lado * .74}" font-size="${lado * .72}" text-anchor="middle" font-family="Segoe UI Symbol, Arial, sans-serif" fill="#1A1022">${h.simbolo}</text>`
        : `<path d="M${X + m} ${Y + m} L${X + lado - m} ${Y + lado - m} M${X + lado - m} ${Y + m} L${X + m} ${Y + lado - m}" stroke="${h.color}" stroke-width="${lado * .26}" stroke-linecap="round"/>`;
    }));
    let reja = '';
    for (let x = 0; x <= p.ancho; x++) reja += `<path d="M${x * lado} 0 V${Hh}" stroke="${imprimir ? (x % 10 === 0 ? '#555' : '#BBB') : 'rgba(90,60,80,.12)'}" stroke-width="${imprimir && x % 10 === 0 ? 1.2 : .6}"/>`;
    for (let y = 0; y <= p.alto; y++) reja += `<path d="M0 ${y * lado} H${W}" stroke="${imprimir ? (y % 10 === 0 ? '#555' : '#BBB') : 'rgba(90,60,80,.12)'}" stroke-width="${imprimir && y % 10 === 0 ? 1.2 : .6}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" class="patron-svg" role="img" aria-label="Patrón de punto de cruz de tus decisiones">
      <rect width="${W}" height="${Hh}" fill="${imprimir ? '#fff' : '#F6EEE3'}"/>${imprimir ? reja + celdas : celdas + reja}</svg>`;
  }

  const COMPROMISOS = ['Pregunto antes de compartir la foto de alguien.', 'No reenvío lo que humilla a otra persona.', 'Mi contraseña es solo mía, y ayudo a mi familia a cuidar las suyas.', 'Si veo que molestan a alguien, digo algo o le aviso a alguien que pueda ayudar.'];
  const leyenda = (p) => Object.entries(HILOS).filter(([k]) => p.cuenta[k]).map(([k, h]) => `<li><span class="muestra" style="--c:${h.color}">${h.simbolo}</span>${h.nombre}<small>${p.cuenta[k]} puntadas</small></li>`).join('');

  /* La hoja para imprimir: el patrón con símbolos, qué significa cada banda y el compromiso para escribir a mano */
  function hoja(p, titulo) {
    return `<div class="patron-hoja">
      <header><span><b>Hilo Rojo</b> · Tu patrón de bordado</span><span class="final">Final: ${titulo}</span></header>
      ${svg(p, { imprimir: true, lado: 12 })}
      <div class="patron-hoja-pie">
        <div><h4>Hilos</h4><ul class="patron-leyenda">${leyenda(p)}</ul>
          <p>Cada símbolo es una puntada en cruz y cada figura, una decisión. De arriba abajo: ${DIAS[0].toLowerCase()}, ${DIAS[1].toLowerCase()}, tu final (en el centro), ${DIAS[2].toLowerCase()}, ${DIAS[3].toLowerCase()} y ${DIAS[4].toLowerCase()}.</p></div>
        <div><h4>Mi hilo rojo</h4><p>Amárrate un hilo rojo en la muñeca y escribe a qué te comprometes:</p>
          <div class="patron-lineas"><i></i><i></i><i></i></div>
          <p class="patron-ideas">Por ejemplo: ${COMPROMISOS.map(t => `«${t}»`).join(' · ')}</p></div>
      </div></div>`;
  }

  /* ---------- La pantalla ---------- */
  function abrir(s, H, { titulo = '' } = {}) {
    const p = armar(s, H);
    const capa = document.createElement('div');
    capa.className = 'patron-capa';
    capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-label', 'Tu patrón de bordado');
    capa.innerHTML = `<div class="patron-caja">
      <p class="sup">Tu patrón de bordado</p>
      <h2>${titulo}</h2>
      <p class="sub">Tus ${p.decisiones} decisiones, puntada por puntada. Cada banda es un día; el centro es tu final. Nadie más tiene este mismo patrón… salvo quien haya decidido lo mismo que tú.</p>
      ${p.cuenta.O ? '<p class="sub patron-oro"><span class="puntada-oro" aria-hidden="true"></span> Las esquinas van en hilo de oro: terminaste las cinco historias extra.</p>' : ''}
      <div class="patron-lienzo">${svg(p)}</div>
      <ul class="patron-leyenda">${leyenda(p)}</ul>
      <div class="botones"><button class="boton" data-p="imprimir">Imprimir</button><button class="boton vacio" data-p="bajar">Descargar imagen</button><button class="boton vacio" data-p="cerrar">Volver</button></div>
    </div>`;
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('visible'));
    const cerrar = () => { capa.classList.remove('visible'); setTimeout(() => capa.remove(), 400); removeEventListener('keydown', tecla, true); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', tecla, true);
    capa.querySelector('.botones').addEventListener('click', (e) => {
      const a = e.target.closest('[data-p]')?.dataset.p;
      e.stopPropagation();
      if (a === 'cerrar') cerrar();
      if (a === 'imprimir') imprimir(p, titulo);
      if (a === 'bajar') descargar(p, titulo);
    });
    capa.addEventListener('click', (e) => e.stopPropagation()); // que el clic no avance la historia detrás
    capa.querySelector('[data-p="imprimir"]').focus({ preventScroll: true });
  }

  function imprimir(p, titulo) {
    document.getElementById('patron-impresion')?.remove();
    const d = document.createElement('div');
    d.id = 'patron-impresion';
    d.innerHTML = hoja(p, titulo);
    document.body.appendChild(d);
    document.body.classList.add('imprimiendo-patron');
    const fin = () => { document.body.classList.remove('imprimiendo-patron'); d.remove(); removeEventListener('afterprint', fin); };
    addEventListener('afterprint', fin);
    setTimeout(() => window.print(), 50);
  }

  /* La imagen: el patrón de colores con su título, como PNG (se dibuja el SVG en un canvas) */
  function descargar(p, titulo) {
    const lado = 24, W = p.ancho * lado, Hh = p.alto * lado, margen = 48, arriba = 110;
    const lienzo = document.createElement('canvas');
    lienzo.width = W + margen * 2; lienzo.height = Hh + arriba + margen;
    const ctx = lienzo.getContext('2d');
    ctx.fillStyle = '#2A1F3D'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.fillStyle = '#FBE9DD'; ctx.font = '600 22px Georgia, serif'; ctx.fillText('Hilo Rojo · tu patrón de bordado', margen, 52);
    ctx.fillStyle = '#E0303F'; ctx.font = 'italic 20px Georgia, serif'; ctx.fillText('Final: ' + titulo, margen, 84);
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg(p, { lado })], { type: 'image/svg+xml' }));
    img.onload = () => {
      ctx.drawImage(img, margen, arriba, W, Hh);
      URL.revokeObjectURL(url);
      lienzo.toBlob((b) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = 'hilo-rojo-patron.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }, 'image/png');
    };
    img.src = url;
  }

  return { abrir, armar, svg };
})();
