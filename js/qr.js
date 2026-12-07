/* Hilo Rojo · códigos QR hechos aquí mismo (sin internet ni librerías): modo byte, corrección de errores M,
   versiones 1 a 6 (hasta 106 bytes, de sobra para un enlace). QR.matriz(texto) da la cuadrícula de módulos y
   QR.svg(texto, { color, fondo, margen }) un <svg> listo para pantalla o para imprimir. Sigue la norma ISO 18004:
   datos → bloques con Reed-Solomon → patrones fijos → zigzag → la mejor de las 8 máscaras → información de formato. */
const QR = (() => {
  'use strict';
  /* versión: [codewords totales, codewords de corrección por bloque, bloques] (nivel M) */
  const TABLA = { 1: [26, 10, 1], 2: [44, 16, 1], 3: [70, 26, 1], 4: [100, 18, 2], 5: [134, 24, 2], 6: [172, 16, 4] };
  const ALINEA = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34] };

  /* ---------- Reed-Solomon en GF(256), polinomio 0x11D ---------- */
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  function generador(grado) {
    let g = [1];
    for (let i = 0; i < grado; i++) {
      const n = new Array(g.length + 1).fill(0);
      g.forEach((c, j) => { n[j] ^= c; n[j + 1] ^= mul(c, EXP[i]); });
      g = n;
    }
    return g;
  }
  function correccion(datos, grado) {
    const g = generador(grado), r = [...datos, ...new Array(grado).fill(0)];
    for (let i = 0; i < datos.length; i++) { const c = r[i]; if (c) for (let j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], c); }
    return r.slice(datos.length);
  }

  /* ---------- Datos: modo byte (0100), largo en 8 bits, relleno 0xEC 0x11 ---------- */
  function codewords(texto) {
    const bytes = [...new TextEncoder().encode(texto)];
    const version = Object.keys(TABLA).map(Number).find(v => { const [t, ec, b] = TABLA[v]; return t - ec * b - 2 >= bytes.length; });
    if (!version) throw new Error('El texto es muy largo para el QR');
    const [total, ec, nb] = TABLA[version], ndatos = total - ec * nb;
    const bits = [];
    const pon = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push((v >> i) & 1); };
    pon(4, 4); pon(bytes.length, 8); bytes.forEach(b => pon(b, 8));
    pon(0, Math.min(4, ndatos * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const datos = [];
    for (let i = 0; i < bits.length; i += 8) datos.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    for (let k = 0; datos.length < ndatos; k++) datos.push(k % 2 ? 0x11 : 0xEC);
    /* bloques del mismo tamaño en versiones 1–6 (nivel M); se intercalan datos y luego corrección */
    const porBloque = ndatos / nb, bloques = [];
    for (let i = 0; i < nb; i++) { const d = datos.slice(i * porBloque, (i + 1) * porBloque); bloques.push({ d, e: correccion(d, ec) }); }
    const fin = [];
    for (let i = 0; i < porBloque; i++) bloques.forEach(b => fin.push(b.d[i]));
    for (let i = 0; i < ec; i++) bloques.forEach(b => fin.push(b.e[i]));
    return { version, cw: fin };
  }

  /* ---------- Formato: nivel M (00) + máscara, BCH(15,5) y la máscara 0x5412 ---------- */
  function formato(mascara) {
    const d = (0b00 << 3) | mascara;
    let r = d << 10;
    for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10);
    return ((d << 10) | r) ^ 0x5412;
  }

  function matriz(texto) {
    const { version, cw } = codewords(texto), n = version * 4 + 17;
    const m = Array.from({ length: n }, () => new Array(n).fill(false));
    const fijo = Array.from({ length: n }, () => new Array(n).fill(false));
    const set = (x, y, v) => { m[y][x] = v; fijo[y][x] = true; };
    /* buscadores (con su separador) */
    for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]])
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && y >= 0 && x < n && y < n) set(x, y, d !== 2 && d !== 4);
      }
    /* alineación */
    const al = ALINEA[version];
    for (const ay of al) for (const ax of al) {
      if ((ax === 6 && ay === 6) || (ax === 6 && ay === al[al.length - 1]) || (ax === al[al.length - 1] && ay === 6)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
    /* sincronía */
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    /* lugares del formato (se llenan al final) y el módulo oscuro */
    for (let i = 0; i < 9; i++) { fijo[8][i] = fijo[i][8] = true; }
    for (let i = 0; i < 8; i++) { fijo[8][n - 1 - i] = fijo[n - 1 - i][8] = true; }
    set(8, n - 8, true);
    /* datos en zigzag, de dos columnas en dos, de abajo hacia arriba y de regreso */
    const bits = cw.flatMap(c => [7, 6, 5, 4, 3, 2, 1, 0].map(i => (c >> i) & 1));
    let k = 0;
    for (let der = n - 1; der >= 1; der -= 2) {
      if (der === 6) der = 5;
      for (let v = 0; v < n; v++) for (let j = 0; j < 2; j++) {
        const x = der - j, sube = ((der + 1) & 2) === 0, y = sube ? n - 1 - v : v;
        if (!fijo[y][x]) { m[y][x] = k < bits.length ? bits[k] === 1 : false; k++; }
      }
    }
    /* la máscara con menos castigo */
    const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0, (x, y) => (x * y) % 2 + (x * y) % 3 === 0,
      (x, y) => ((x * y) % 2 + (x * y) % 3) % 2 === 0, (x, y) => ((x + y) % 2 + (x * y) % 3) % 2 === 0];
    const conFormato = (g, mascara) => {
      const f = formato(mascara), b = (i) => ((f >> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) g[i][8] = b(i);
      g[7][8] = b(6); g[8][8] = b(7); g[8][7] = b(8);
      for (let i = 9; i < 15; i++) g[8][14 - i] = b(i);
      for (let i = 0; i < 8; i++) g[8][n - 1 - i] = b(i);
      for (let i = 8; i < 15; i++) g[n - 15 + i][8] = b(i);
      g[n - 8][8] = true;
    };
    let mejor = null;
    for (let mk = 0; mk < 8; mk++) {
      const g = m.map((fila, y) => fila.map((v, x) => (fijo[y][x] ? v : v !== MASK[mk](x, y))));
      conFormato(g, mk);
      const c = castigo(g);
      if (!mejor || c < mejor.c) mejor = { c, g };
    }
    return mejor.g;
  }
  /* castigo de la norma: rachas, cuadros 2×2, patrones parecidos al buscador y proporción de oscuro */
  function castigo(g) {
    const n = g.length; let p = 0;
    const lineas = [...g, ...g[0].map((_, x) => g.map(f => f[x]))];
    for (const l of lineas) {
      let racha = 1;
      for (let i = 1; i <= n; i++) { if (i < n && l[i] === l[i - 1]) racha++; else { if (racha >= 5) p += racha - 2; racha = 1; } }
      const s = l.map(v => (v ? 1 : 0)).join('');
      for (const pat of ['10111010000', '00001011101']) for (let i = s.indexOf(pat); i >= 0; i = s.indexOf(pat, i + 1)) p += 40;
    }
    for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) { const v = g[y][x]; if (v === g[y][x + 1] && v === g[y + 1][x] && v === g[y + 1][x + 1]) p += 3; }
    const oscuros = g.flat().filter(Boolean).length;
    p += Math.floor(Math.abs(oscuros * 20 - n * n * 10) / (n * n)) * 10;
    return p;
  }

  function svg(texto, { color = '#1A1022', fondo = '#ffffff', margen = 4, clase = '' } = {}) {
    const g = matriz(texto), n = g.length, t = n + margen * 2;
    let d = '';
    g.forEach((fila, y) => fila.forEach((v, x) => { if (v) d += `M${x + margen} ${y + margen}h1v1h-1z`; }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" class="${clase}" role="img" aria-label="Código QR"><rect width="${t}" height="${t}" fill="${fondo}"/><path d="${d}" fill="${color}"/></svg>`;
  }

  return { matriz, svg, _prueba: { correccion, formato, codewords } };
})();
if (typeof module !== 'undefined') module.exports = QR;
