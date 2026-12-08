/* Hilo Rojo · voces actuadas. Cada línea que dice un personaje tiene (si ya se grabó) un mp3 en voces/, hecho con
   voces de IA (ElevenLabs) por _generador/voces.js. El nombre del archivo sale de quién habla y del texto, así que
   no hace falta marcar nada en los capítulos: si se cambia una línea, deja de tener voz (suena el teclado de antes)
   hasta que se vuelva a generar. LISTA la escribe el generador: no se edita a mano. */
const Voces = (() => {
  'use strict';
  /* El texto tal como lo ve el jugador, sin marcas de formato ni comillas: así la clave es la misma aunque la
     línea llegue con «» (una opción dicha en voz alta) o con *cursivas*. */
  const limpiar = (t) => String(t).replace(/<[^>]+>/g, '').replace(/\*+/g, '').replace(/[«»"“”]/g, '').replace(/\s+/g, ' ').trim();
  /* FNV-1a de 32 bits, en base 36 */
  function huella(txt) {
    let h = 0x811c9dc5;
    for (const c of txt) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  const clave = (quien, texto) => huella(quien + '|' + limpiar(texto));
  /* Personajes con voz propia. La gente sin nombre de las caminatas habla como 'gente' (el generador le reparte
     voces de un grupo según el texto). */
  const CONOCIDOS = new Set(['yare', 'mari', 'iker', 'lupita', 'lucia', 'abuela', 'mama', 'tono', 'ramiro', 'mau', 'dulce', 'rocio', 'beto', 'tere', 'chuy', 'tia', 'kari', 'rosy']);
  /* Quién dice un murmullo de una caminata: lo que va entre paréntesis lo piensa quien camina; voz 'acomp' = quien la
     acompaña; voz 'yare' = quien camina; si no, la primera figura con nombre (sin color de gente de fondo) o 'gente'.
     El generador usa esta misma regla. */
  function murmura(linea, de, figuras, prota, acomp) {
    if (/^\s*\(/.test(linea)) return prota;
    if (de === 'acomp' && acomp) return acomp;
    if (de === 'yare') return prota;
    const f = (Array.isArray(figuras) ? figuras : []).find(x => Array.isArray(x) && CONOCIDOS.has(x[0]) && !(x[2] && x[2].color));
    return f ? f[0] : 'gente';
  }
  let lista = new Set();
  /* Si no hay una exacta y la línea tiene un número que depende de la partida (piezas vendidas, gemas, la hora…),
     se busca la que se grabó con ese número como # (en voz dice la cantidad sin el número). */
  const archivo = (quien, texto) => {
    let k = clave(quien, texto);
    if (lista.has(k)) return 'voces/' + k + '.mp3';
    const t = limpiar(texto), nums = [...t.matchAll(/\d+(?::\d+)?/g)];
    for (const m of nums) { k = clave(quien, t.slice(0, m.index) + '#' + t.slice(m.index + m[0].length)); if (lista.has(k)) return 'voces/' + k + '.mp3'; }
    return null;
  };
  /* quién manda una nota de voz, por el nombre con que sale en el chat */
  const QUIEN_CHAT = { 'Abuela Chela': 'abuela', Lupita: 'lupita', 'Mamá': 'mama', Mari: 'mari', Iker: 'iker', 'Toño': 'tono' };
  return { limpiar, clave, archivo, murmura, CONOCIDOS, QUIEN_CHAT, cargarLista: (l) => { lista = new Set(l); }, hay: () => lista.size > 0 };
})();
if (typeof module !== 'undefined') module.exports = Voces;
