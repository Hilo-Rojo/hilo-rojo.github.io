/* Hilo Rojo · Mis notas: lo que el jugador escribe en su libreta (pestaña «Mis notas» de Tu libreta).
   - Solo se guardan en este navegador (hilorojo:notas); no se mandan a ningún lado, no salen en el patrón
     ni en las capturas, y borrar la partida no las borra.
   - Candado opcional: con una clave, las notas se guardan cifradas (AES-GCM con una llave sacada de la clave con
     PBKDF2). Si se olvida la clave, no se pueden recuperar. Protege de quien agarre el celular y abra el juego.
   - Filtro: no se guardan groserías ni insultos (Notas.grosera(texto) dice cuál encontró). Se normaliza el texto
     para que no se cuelen con acentos, letras repetidas, números en lugar de letras o letras separadas.
   Notas.montar(contenedor) dibuja la pestaña; Notas.olvidar() vuelve a cerrar el candado (al cerrar la libreta). */
const Notas = (() => {
  const CLAVE = 'hilorojo:notas';
  const MAX = 1500, MAX_NOTAS = 200, ITER = 250000;
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || { v: 1, notas: [] }; } catch (e) { return { v: 1, notas: [] }; } };
  const escribir = (d) => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); return true; } catch (e) { return false; } };
  const conCripto = () => !!(window.crypto && crypto.subtle && window.isSecureContext !== false);

  /* ---------- Filtro ---------- */
  // Palabras completas (después de normalizar) y raíces con las que empieza una palabra.
  const IGUAL = ['puto', 'puta', 'putos', 'putas', 'culo', 'culos', 'pinche', 'pinches', 'ojete', 'ojetes', 'joto', 'jotos', 'zora', 'zoras',
    'carajo', 'pedo', 'pedos', 'mames', 'mamar', 'coger', 'cogi', 'cogio', 'cogimos', 'cogiendo', 'cogida', 'cogido', 'cogerte', 'cogerla', 'cogerlo',
    'cagar', 'cague', 'cagada', 'cagadas', 'cagado', 'conyo', 'marica', 'verga', 'vergas'];
  const EMPIEZA = ['pendej', 'ching', 'vergaz', 'vergud', 'verguiz', 'culer', 'cabron', 'mierd', 'putaz', 'putiz', 'putam', 'putit', 'putear',
    'mamon', 'mamad', 'maricon', 'chingad', 'hijueput', 'hijodeput', 'fuck', 'shit', 'bitch', 'asshol', 'mamahuev', 'huevon', 'guevon', 'wevon'];
  const DENTRO = ['pendej', 'chingad', 'hijodeputa', 'hijueputa', 'putamadre', 'mierd', 'maricon', 'mamahuev'];
  const LEET = { '4': 'a', '@': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '5': 's', '$': 's', '7': 't', '8': 'b', '9': 'g' };
  const plano = (t) => t.toLowerCase().replace(/ñ/g, 'ny').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[4@3!0$5789]|1/g, c => LEET[c]).replace(/ü/g, 'u');
  const juntar = (w) => w.replace(/(.)\1+/g, '$1'); // «pendeeejo» → «pendejo»
  const IG = new Set(IGUAL.map(juntar)), EM = EMPIEZA.map(juntar), DE = DENTRO.map(juntar);

  // Devuelve la palabra tal como se escribió (si se puede ubicar) o null.
  function grosera(texto) {
    const g = buscar(texto);
    if (!g) return null;
    const tal = String(texto).split(/\s+/).map(w => w.replace(/^[^\p{L}\d@$]+|[^\p{L}\d@$]+$/gu, '')).find(w => w && buscar(w));
    return tal || g;
  }
  function buscar(texto) {
    const p = plano(texto);
    const fichas = p.split(/[^a-z]+/).filter(Boolean);
    // letras sueltas seguidas («p e n d e j o», «p.e.n.d.e.j.o») cuentan como una palabra
    const palabras = []; let suelta = '';
    for (const f of fichas) {
      if (f.length === 1) { suelta += f; continue; }
      if (suelta.length > 2) palabras.push(suelta);
      suelta = ''; palabras.push(f);
    }
    if (suelta.length > 2) palabras.push(suelta);
    for (const w0 of palabras) {
      const w = juntar(w0);
      if (IG.has(w) || EM.some(r => w.startsWith(r)) || DE.some(r => w.includes(r))) return w0;
    }
    const todo = juntar(fichas.join(''));
    return DE.find(r => todo.includes(r)) || null;
  }

  /* ---------- Candado ---------- */
  const b64 = (buf) => { const u8 = new Uint8Array(buf); let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
  const deB64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function llaveDe(clave, sal) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: sal, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifrar(notas, llave, sal) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const datos = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, llave, new TextEncoder().encode(JSON.stringify(notas)));
    return { v: 1, cifrado: { sal: b64(sal), iv: b64(iv), datos: b64(datos) } };
  }
  async function descifrar(d, clave) {
    const sal = deB64(d.cifrado.sal), llave = await llaveDe(clave, sal);
    const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(d.cifrado.iv) }, llave, deB64(d.cifrado.datos));
    return { notas: JSON.parse(new TextDecoder().decode(claro)), llave, sal };
  }

  // Mientras la libreta está abierta: las notas en claro y, si hay candado, su llave. Al cerrarla se olvida.
  let abierta = null, borrador = '';
  const olvidar = () => { abierta = null; };
  const conCandado = () => !!leer().cifrado;

  async function guardarNotas(notas) {
    if (abierta?.llave) return escribir(await cifrar(notas, abierta.llave, abierta.sal));
    return escribir({ v: 1, notas });
  }

  const fecha = (ms) => new Date(ms).toLocaleString('es-MX', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  const AVISO = 'Solo se guardan en este celular o computadora. No se mandan a ningún lado y nadie más las ve aquí, ni tu maestro ni el equipo.';

  /* ---------- La pestaña ---------- */
  function montar(cont) {
    const msj = (t, tipo = '') => { const m = cont.querySelector('.nt-msj'); if (m) { m.textContent = t; m.className = `nt-msj ${tipo}`; } };

    function pedirClave() {
      cont.innerHTML = `<div class="nt-candado"><p class="sub">Tus notas tienen candado.</p>
        <form class="nt-form" data-n="abrir"><label>Tu clave <input type="password" class="nt-clave" autocomplete="off" maxlength="64" required></label>
        <button class="boton" type="submit">Abrir</button></form><p class="nt-msj" role="status"></p>
        <p class="nt-pie">Si la olvidaste, no hay forma de recuperarlas: solo puedes <button type="button" class="nt-link" data-n="borrar-todo">borrarlas todas</button> y empezar de nuevo.</p></div>`;
      cont.querySelector('.nt-clave').focus({ preventScroll: true });
    }

    function lista() {
      const notas = abierta.notas;
      const candado = !!abierta.llave;
      cont.innerHTML = `<p class="sub">Escribe lo que quieras: lo que piensas, lo que te pasó, lo que te gustaría que pasara.</p>
        <form class="nt-form nt-nueva" data-n="guardar">
          <textarea class="nt-texto" maxlength="${MAX}" rows="5" placeholder="Hoy…" aria-label="Tu nota"></textarea>
          <div class="nt-barra"><small class="nt-cuenta"></small><button class="boton" type="submit">Guardar nota</button></div>
        </form>
        <p class="nt-msj" role="status"></p>
        <div class="nt-lista">${notas.length ? notas.slice().reverse().map(n => `<article class="nt-nota" data-id="${esc(n.id)}"><header><time>${esc(fecha(n.f))}</time>
          <button type="button" class="nt-link" data-n="quitar">Borrar</button></header><p>${esc(n.t)}</p></article>`).join('') : '<p class="lb-mas">Todavía no escribes nada.</p>'}</div>
        <section class="nt-privado"><h3>${candado ? 'Con candado' : 'Privado'}</h3><p>${AVISO}</p>
          ${!conCripto() ? '' : candado
            ? `<p>Están guardadas con tu clave: sin ella no se pueden leer. <button type="button" class="nt-link" data-n="cerrar">Cerrar con candado</button> · <button type="button" class="nt-link" data-n="quitar-candado">Quitar el candado</button></p>`
            : `<p>Si compartes el celular, ponles candado: se guardan cifradas con una clave que solo tú sabes. <button type="button" class="nt-link" data-n="poner">Ponerles candado</button></p>`}
        </section>`;
      const ta = cont.querySelector('.nt-texto');
      ta.value = borrador;
      const contar = () => { borrador = ta.value; cont.querySelector('.nt-cuenta').textContent = ta.value.length > MAX - 200 ? `${MAX - ta.value.length} letras más` : ''; };
      ta.addEventListener('input', contar); contar();
    }

    function ponerCandado() {
      cont.querySelector('.nt-privado').innerHTML = `<h3>Ponerles candado</h3>
        <p>Usa algo que no adivine quien te conoce (ni tu nombre ni tu cumpleaños). <b>Si la olvidas, tus notas no se pueden recuperar.</b></p>
        <form class="nt-form" data-n="candado"><label>Clave <input type="password" class="nt-c1" autocomplete="new-password" minlength="6" maxlength="64" required></label>
          <label>Otra vez <input type="password" class="nt-c2" autocomplete="new-password" minlength="6" maxlength="64" required></label>
          <div class="nt-barra"><button type="button" class="nt-link" data-n="volver">Mejor no</button><button class="boton" type="submit">Poner candado</button></div></form>
        <p class="nt-msj nt-msj2" role="status"></p>`;
      cont.querySelector('.nt-c1').focus({ preventScroll: true });
    }

    async function inicio() {
      if (abierta) return lista();
      const d = leer();
      if (d.cifrado) return pedirClave();
      abierta = { notas: Array.isArray(d.notas) ? d.notas : [] };
      lista();
    }

    let confirmarTodo = false;
    cont.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target.dataset.n;
      if (f === 'abrir') {
        const clave = cont.querySelector('.nt-clave').value;
        msj('Abriendo…');
        try { abierta = await descifrar(leer(), clave); lista(); } catch (err) { msj('Esa no es. Inténtalo otra vez.', 'mal'); cont.querySelector('.nt-clave').select(); }
      }
      if (f === 'guardar') {
        const ta = cont.querySelector('.nt-texto'), t = ta.value.trim();
        if (!t) { msj('Escribe algo primero.'); return ta.focus(); }
        const g = grosera(t);
        if (g) { msj(`Tu libreta no guarda groserías: cambia «${g}» y vuelve a guardar. Si alguien te lo dijo a ti, puedes escribir «me insultó»: tu nota cuenta igual.`, 'mal'); return ta.focus(); }
        if (abierta.notas.length >= MAX_NOTAS) { msj(`Ya tienes ${MAX_NOTAS} notas: borra alguna para escribir otra.`, 'mal'); return; }
        abierta.notas.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), f: Date.now(), t });
        borrador = '';
        if (!await guardarNotas(abierta.notas)) { abierta.notas.pop(); msj('No se pudo guardar: este navegador no deja guardar nada (¿modo incógnito?).', 'mal'); return; }
        lista(); msj('Guardada.', 'ok');
      }
      if (f === 'candado') {
        const c1 = cont.querySelector('.nt-c1').value, c2 = cont.querySelector('.nt-c2').value;
        const m2 = cont.querySelector('.nt-msj2');
        if (c1 !== c2) { m2.textContent = 'No son iguales. Escríbela otra vez.'; m2.className = 'nt-msj nt-msj2 mal'; return; }
        m2.textContent = 'Guardando…';
        const sal = crypto.getRandomValues(new Uint8Array(16));
        abierta.llave = await llaveDe(c1, sal); abierta.sal = sal;
        await guardarNotas(abierta.notas);
        lista(); msj('Listo: tus notas ya tienen candado.', 'ok');
      }
    });
    cont.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-n]');
      if (!b || b.tagName === 'FORM') return;
      const n = b.dataset.n;
      if (n === 'quitar') {
        if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Toca otra vez'; return; }
        const id = b.closest('.nt-nota').dataset.id;
        abierta.notas = abierta.notas.filter(x => x.id !== id);
        await guardarNotas(abierta.notas); lista(); msj('Se borró.');
      }
      if (n === 'poner') ponerCandado();
      if (n === 'volver') lista();
      if (n === 'cerrar') { olvidar(); pedirClave(); }
      if (n === 'quitar-candado') { abierta.llave = null; abierta.sal = null; await guardarNotas(abierta.notas); lista(); msj('Se quitó el candado.'); }
      if (n === 'borrar-todo') {
        if (!confirmarTodo) { confirmarTodo = true; b.textContent = 'toca otra vez para borrarlas todas'; return; }
        try { localStorage.removeItem(CLAVE); } catch (err) { /* nada */ }
        abierta = { notas: [] }; borrador = ''; lista(); msj('Se borraron. Puedes empezar de nuevo.');
      }
    });
    inicio();
  }

  const cuantas = () => { const d = leer(); return d.cifrado ? null : (d.notas || []).length; };
  return { montar, olvidar, grosera, conCandado, cuantas };
})();
