/* Hilo Rojo · como app y para leer mejor.
   - Instalar: registra sw.js (copia del juego para jugar sin internet) y ofrece «Instalar como app»: en Android/Chrome
     con el aviso del navegador (beforeinstallprompt); en iPhone o donde no hay aviso, explica cómo agregarlo a inicio.
   - Lectura: tamaño de letra, alto contraste y letra sencilla (sin cursiva). Se guardan en hilorojo:lectura y se
     aplican como data-letra / data-contraste / data-sencilla en <html> (un script en el <head> los pone antes de pintar). */
const App = (() => {
  const CLAVE = 'hilorojo:lectura';
  const prefs = () => { try { return Object.assign({ letra: 'normal', contraste: false, sencilla: false }, JSON.parse(localStorage.getItem(CLAVE))); } catch (e) { return { letra: 'normal', contraste: false, sencilla: false }; } };
  function aplicar(p = prefs()) {
    const h = document.documentElement;
    if (p.letra === 'normal') delete h.dataset.letra; else h.dataset.letra = p.letra;
    h.toggleAttribute('data-contraste', !!p.contraste);
    h.toggleAttribute('data-sencilla', !!p.sencilla);
  }
  function guardar(cambio) {
    const p = Object.assign(prefs(), cambio);
    try { localStorage.setItem(CLAVE, JSON.stringify(p)); } catch (e) { /* sin almacenamiento */ }
    aplicar(p);
    dispatchEvent(new Event('resize')); // el escenario se vuelve a acomodar a la franja de texto
  }

  /* ---------- Instalar ---------- */
  let aviso = null; // el beforeinstallprompt guardado para cuando la persona toque «Instalar»
  const instalada = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  const ios = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aviso = e; });
  addEventListener('appinstalled', () => { aviso = null; document.querySelectorAll('[data-m="instalar"]').forEach(b => { b.hidden = true; }); });
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const v = document.querySelector('script[src*="app.js?v="]')?.src.split('?v=')[1] || '0';
    addEventListener('load', () => navigator.serviceWorker.register('sw.js?v=' + v).catch(() => { /* sin copia: se juega con internet */ }));
  }

  function ventana(html) {
    const capa = document.createElement('div');
    capa.className = 'extras-capa app-capa';
    capa.innerHTML = `<div class="extras-caja" role="dialog" aria-label="Instalar como app">${html}<button class="boton vacio" data-a="cerrar">Entendido</button></div>`;
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('visible'));
    const cerrar = () => { capa.classList.remove('visible'); removeEventListener('keydown', tecla, true); setTimeout(() => capa.remove(), 350); };
    const tecla = (e) => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', tecla, true);
    capa.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === capa || e.target.closest('[data-a="cerrar"]')) cerrar(); });
    capa.querySelector('[data-a="cerrar"]').focus({ preventScroll: true });
  }
  async function instalar() {
    if (aviso) { aviso.prompt(); try { await aviso.userChoice; } catch (e) { /* nada */ } aviso = null; return; }
    if (instalada()) return ventana('<p class="sup">Hilo Rojo</p><h2>Ya está instalado</h2><p class="sub">Lo estás jugando como app.</p>');
    const pasos = ios()
      ? '<ol class="app-pasos"><li>Ábrelo en <b>Safari</b>.</li><li>Toca el botón de <b>Compartir</b> (el cuadrito con una flecha hacia arriba).</li><li>Elige <b>«Agregar a inicio»</b>.</li></ol>'
      : '<ol class="app-pasos"><li>Abre el menú del navegador (los tres puntitos).</li><li>Elige <b>«Instalar app»</b> o <b>«Agregar a la pantalla de inicio»</b>.</li></ol>';
    ventana(`<p class="sup">Instalar como app</p><h2>Hilo Rojo en tu inicio</h2><p class="sub">Se abre a pantalla completa y, después de abrirlo una vez con internet, se puede jugar sin datos.</p>${pasos}`);
  }

  /* ---------- Ajustes de lectura en el menú ---------- */
  function montar() {
    const menu = document.querySelector('#menu-juego .menu-caja');
    if (!menu || menu.querySelector('.ajustes-lectura')) return;
    const p = prefs();
    const sec = document.createElement('div');
    sec.className = 'ajustes-sonido ajustes-lectura';
    sec.innerHTML = `<p class="sup">Lectura</p>
      <div class="lectura-letra" role="radiogroup" aria-label="Tamaño de letra">
        ${[['normal', 'A', 'Letra normal'], ['grande', 'A', 'Letra grande'], ['muygrande', 'A', 'Letra muy grande']].map(([v, t, n], i) =>
          `<button type="button" role="radio" data-letra="${v}" aria-checked="${p.letra === v}" aria-label="${n}" style="font-size:${.9 + i * .22}rem">${t}</button>`).join('')}
      </div>
      <label><input type="checkbox" data-l="contraste" ${p.contraste ? 'checked' : ''}> Alto contraste</label>
      <label><input type="checkbox" data-l="sencilla" ${p.sencilla ? 'checked' : ''}> Letra sencilla (sin cursivas)</label>`;
    menu.insertBefore(sec, menu.querySelector('.boton.solo-portada')); // antes del «Volver» de la portada
    sec.addEventListener('click', (e) => {
      const b = e.target.closest('[data-letra]');
      if (!b) return;
      guardar({ letra: b.dataset.letra });
      sec.querySelectorAll('[data-letra]').forEach(x => x.setAttribute('aria-checked', x === b));
    });
    sec.querySelectorAll('[data-l]').forEach(i => i.addEventListener('input', () => guardar({ [i.dataset.l]: i.checked })));
    const inst = menu.querySelector('[data-m="instalar"]');
    if (inst) inst.hidden = instalada();
  }

  aplicar();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  return { instalar, instalada, prefs, aplicar };
})();
