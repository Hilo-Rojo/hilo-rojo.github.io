/* Hilo Rojo · Tu libreta: las palabras que se van anotando al vivirlas y la galería de finales y caminos.
   Todo se guarda en este navegador (hilorojo:libreta), aparte de las partidas: borrar una partida no borra la libreta.
   - palabras: { id: historia donde se anotó }  · se anotan solas cuando pasa algo en la historia (PALABRAS[].si)
   - finales:  { historia: [títulos] }           · se anotan en el nodo `fin`
   - caminos:  { historia: { clave: [valores] } } · lo que alguna vez elegiste (s.tejido), para la galería
   El motor llama a Libreta.anotar(H, s) cada vez que guarda y a Libreta.final(H, titulo) al terminar. */
const Libreta = (() => {
  const CLAVE = 'hilorojo:libreta';
  const leer = () => { try { return Object.assign({ palabras: {}, finales: {}, caminos: {} }, JSON.parse(localStorage.getItem(CLAVE))); } catch (e) { return { palabras: {}, finales: {}, caminos: {} }; } };
  const escribir = (d) => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) { /* sin almacenamiento */ } };
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hay = (v) => v !== undefined && v !== null;

  /* Cada palabra se anota cuando la historia la hace vivir (si(s, historia, t = s.tejido, m = s.m)).
     Sin sermones: qué es, cómo se ve y qué se puede hacer. */
  const PALABRAS = [
    { id: 'contrasena', p: 'Contraseña fuerte', si: (s, h, t) => hay(t.clave),
      def: 'Una contraseña que no se adivina aunque te conozcan: sin tu nombre, el del pueblo, fechas ni «123». Casi siempre, la más fuerte es la más larga: una frase de varias palabras que no van juntas.',
      hacer: 'Una distinta para cada cuenta. Y si hay que apuntarla, que no sea donde todos la ven.' },
    { id: 'datos', p: 'Datos personales', si: (s, h, t) => hay(t.ine) || hay(t.curp) || hay(t.fer),
      def: 'CURP, INE, dirección, teléfono, escuela. Sueltos parecen poca cosa; juntos alcanzan para que alguien pida un préstamo o se haga pasar por ti.',
      hacer: 'Antes de mandarlos: ¿quién los pide, para qué y por dónde? Si es por chat y con prisa, pregunta por otro lado.' },
    { id: 'sesion', p: 'Sesión abierta', si: (s, h, t) => hay(t.ramiro) || hay(t.salida),
      def: 'Si entras a tu cuenta en una computadora que no es tuya y no sales, el siguiente que se sienta ahí entra como tú, sin contraseña.',
      hacer: 'Cerrar sesión, no solo la pestaña. En un ciber, que el navegador no recuerde la contraseña.' },
    { id: 'alerta', p: 'Aviso de inicio de sesión', si: (s, h, t) => hay(t.alerta),
      def: 'El «¿Fuiste tú?» que llega cuando alguien entra a tu cuenta desde otro lugar. Es de las pocas veces que la app te avisa a tiempo.',
      hacer: 'Si no fuiste tú: cambia la contraseña desde la app (no desde un enlace) y cierra las sesiones que no reconozcas.' },
    { id: 'dospasos', p: 'Verificación en dos pasos', si: (s, h, t, m) => hay(t.dos) || !!m.dosPasos,
      def: 'Además de la contraseña, la cuenta pide un código que llega a tu celular. Aunque alguien sepa la contraseña, sin tu celular no entra.',
      hacer: 'Se activa en la configuración de seguridad de cada app. Son dos minutos.' },
    { id: 'phishing', p: 'Phishing', si: (s, h, t) => hay(t.meta) || hay(t.enlace),
      def: 'Un mensaje que se hace pasar por una empresa, un banco o la escuela para que escribas tu contraseña en una página que parece la de verdad. Casi siempre trae prisa: «tu cuenta se eliminará en 24 horas».',
      hacer: 'Lee la dirección completa del enlace. Mejor todavía: no entres por el enlace; abre tú la app y revisa ahí.' },
    { id: 'codigo', p: 'Código de verificación', si: (s, h, t) => hay(t.codigo) || (h === 'principal' && hay(t.tono)),
      def: 'Los seis números que llegan por SMS o WhatsApp para confirmar que eres tú. Quien tiene el código entra a tu cuenta.',
      hacer: 'Nadie de verdad te lo va a pedir: ni la app, ni el banco, ni un juego que regala diamantes.' },
    { id: 'clonada', p: 'Página clonada', si: (s, h, t, m) => hay(m.pistasGemela) || hay(t.capGemela) || hay(t.gemReporte),
      def: 'Una cuenta que copia el nombre, las fotos y las publicaciones de otra para cobrarles a sus clientes. Suele tener menos seguidores, una letra cambiada o un número de cuenta distinto.',
      hacer: 'Captura, reporta la página y avisa por dónde sí se paga.' },
    { id: 'suplantacion', p: 'Suplantación de identidad', si: (s, h, t, m) => hay(m.pistasMari) || hay(t.capFalsa) || hay(t.repFalsa) || (h === 'chela' && hay(t.nombre)),
      def: 'Alguien usa tu nombre, tu foto o tu voz para hablar como si fuera tú: un perfil falso, un número nuevo, una llamada.',
      hacer: 'Reporta la cuenta como suplantación, avisa a tu gente por otro medio y guarda capturas.' },
    { id: 'ciberacoso', p: 'Ciberacoso', si: (s, h, t) => (h === 'principal' || h === 'dulce') && hay(t.grupo) || hay(t.acoso3) || (h === 'mari' && hay(t.dulce)),
      def: 'Burlas, stickers, encuestas o amenazas que se repiten por internet y no se quedan en la pantalla: siguen en el salón, en el recreo, en la casa. Los que solo miran también cuentan.',
      hacer: 'No reenviar. Guardar evidencia. Decirle a alguien que pueda hacer algo: un adulto de confianza, Orientación.' },
    { id: 'evidencia', p: 'Guardar evidencia', si: (s, h, t, m) => m.grupo === 'evidencia' || !!m.capCom || !!m.capGemela || !!m.capFalsa || m.capturas > 0,
      def: 'Capturas con el nombre de la cuenta, la fecha y la hora, antes de que borren algo. Sin evidencia, lo que pasó es tu palabra contra la de alguien más.',
      hacer: 'Primero la captura; después reportar, bloquear o borrar.' },
    { id: 'privacidad', p: 'Configuración de privacidad', si: (s, h, t) => hay(t.priv),
      def: 'Quién puede ver tus fotos, tus amigos, tu escuela o dónde vives. Casi todo viene en «Público» de fábrica.',
      hacer: 'Abre tu perfil en «Ver como público» de vez en cuando: lo que ves ahí lo ve cualquiera.' },
    { id: 'foto', p: 'Lo que dice una foto', si: (s, h, t) => hay(t.foto1),
      def: 'Un letrero, un uniforme, una ventana, una hoja en la mesa: las fotos enseñan más de lo que uno quería. La ubicación sugerida dice el resto.',
      hacer: 'Antes de publicar, ábrela en grande y mira las orillas.' },
    { id: 'doxeo', p: 'Exponer datos (doxeo)', si: (s, h, t, m) => hay(m.pistasEcos) || hay(t.repDir) || hay(t.moderar),
      def: 'Publicar la dirección, el teléfono o la escuela de alguien para que otros la busquen o la molesten.',
      hacer: 'Reportarlo como información personal, guardar capturas y avisar en casa. Se puede denunciar.' },
    { id: 'denuncia', p: 'Reportar y denunciar', si: (s, h, t) => (h === 'principal' || h === 'dulce') && hay(t.orient) || hay(t.lucia4) || hay(t.repDir) || hay(t.gemReporte) || hay(t.repFalsa),
      def: 'Reportar es avisarle a la app; denunciar es avisarle a alguien con autoridad. En la escuela, Orientación. Afuera, la Policía Cibernética: en México, al 088.',
      hacer: 'Lleva las capturas. Contar lo que pasó, con pruebas, mueve cosas que un reporte solo no mueve.' },
    { id: 'grooming', p: 'Grooming', si: (s, h, t) => h === 'tono' && (hay(t.cuenta) || hay(t.noche)),
      def: 'Alguien mayor (o que dice ser de tu edad) se gana tu confianza en un juego o una red con regalos, halagos y secretos, para después pedirte datos, fotos o verte.',
      hacer: 'Las señales: regalos, «no le digas a nadie», preguntas de dónde vives. Cuéntalo en tu casa y bloquea.' },
    { id: 'extorsion', p: 'Extorsión telefónica', si: (s, h, t) => h === 'chela' && hay(t.decide),
      def: 'Una llamada que finge ser un familiar en problemas o una autoridad, con prisa y miedo, para que deposites antes de pensar. Sabe nombres porque los busca en redes.',
      hacer: 'Cuelga y marca al número que ya tienes guardado. Una pregunta que solo tu familiar sabría también sirve.' },
    { id: 'anonimas', p: 'Cuentas anónimas', si: (s, h, t, m) => (h === 'iker' && hay(t.reglas)) || (h === 'principal' && hay(m.sabiaIker)),
      def: 'Cuentas de «confesiones» o de «memes» donde no se sabe quién publica. Lo anónimo no hace que una burla duela menos; solo hace que nadie se haga cargo.',
      hacer: 'Antes de mandar algo: ¿lo dirías con tu nombre? Y si administras una, las reglas se ponen antes de la primera publicación.' }
  ];

  const historiaDe = (H) => (H.extra ? H.id : 'principal');
  const filasDe = (H) => (H.tejidos ? H.tejidos.flat() : H.tejido || []).filter(f => f && f.clave && f.opciones);

  function aviso(texto) {
    const cont = document.getElementById('avisos');
    if (!cont) return;
    if (typeof Sonido !== 'undefined') Sonido.efecto('papel');
    const a = document.createElement('div');
    a.className = 'hilo-aviso libreta-aviso';
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M9 8h6M9 12h5"/></svg><span>${esc(texto)}</span>`;
    cont.appendChild(a);
    setTimeout(() => a.classList.add('fuera'), 4200);
    setTimeout(() => a.remove(), 5000);
  }

  /* Se llama cada vez que el motor guarda (anota los caminos) y, con palabras = true, al cerrar el día
     (nodos `tejido` y `fin`): así una palabra nunca le pone nombre a algo antes de que el jugador decida. */
  function anotar(H, s, palabras = false) {
    if (!H || !s) return;
    const d = leer(), h = historiaDe(H), t = s.tejido || {}, m = s.m || {};
    const cam = d.caminos[h] = d.caminos[h] || {};
    for (const [k, v] of Object.entries(t)) {
      if (v === undefined || v === null) continue;
      const vs = cam[k] = cam[k] || [];
      if (!vs.includes(v)) vs.push(v);
    }
    const nuevas = [];
    if (palabras) for (const w of PALABRAS) {
      if (d.palabras[w.id]) continue;
      let ok = false;
      try { ok = !!w.si(s, h, t, m); } catch (e) { ok = false; }
      if (ok) { d.palabras[w.id] = h; nuevas.push(w); }
    }
    escribir(d);
    if (nuevas.length === 1) aviso(`Anotaste en tu libreta: ${nuevas[0].p}`);
    else if (nuevas.length > 1) aviso(`Anotaste ${nuevas.length} palabras en tu libreta`);
  }

  function final(H, titulo) {
    if (!H || !titulo) return;
    const d = leer(), h = historiaDe(H);
    const f = d.finales[h] = d.finales[h] || [];
    if (!f.includes(titulo)) f.push(titulo);
    escribir(d);
  }

  /* Las historias que el jugador puede ver en la galería: la principal y las extras que ya encontró. */
  function historias() {
    const lista = [{ id: 'principal', titulo: 'Hilo Rojo', H: typeof HISTORIA !== 'undefined' ? HISTORIA : null }];
    const ex = typeof EXTRAS !== 'undefined' ? EXTRAS : {};
    const ya = typeof Motor !== 'undefined' && Motor.encontradas ? Motor.encontradas() : [];
    for (const x of Object.values(ex)) if (x && x.id) lista.push({ id: x.id, titulo: x.titulo, H: x, escondida: !ya.includes(x.id) });
    return lista;
  }

  /* La recompensa: haber llegado a un final en las cinco historias extra de esa semana («Del otro lado» no cuenta: oro: false). */
  function extrasCompletas() {
    const ex = typeof EXTRAS !== 'undefined' ? Object.keys(EXTRAS).filter(id => EXTRAS[id].oro !== false) : [];
    const d = leer();
    return ex.length > 0 && ex.every(id => (d.finales[id] || []).length > 0);
  }

  function cuenta() {
    const d = leer();
    return { palabras: PALABRAS.filter(w => d.palabras[w.id]).length, total: PALABRAS.length };
  }

  const NOMBRE_HIST = (id) => id === 'principal' ? 'la historia principal' : `«${(typeof EXTRAS !== 'undefined' && EXTRAS[id]?.titulo) || id}»`;

  function vistaPalabras(d) {
    const ya = PALABRAS.filter(w => d.palabras[w.id]), faltan = PALABRAS.length - ya.length;
    return `<p class="sub">Se anotan solas al terminar el día en que te pasaron.</p>
      <div class="lb-palabras">${ya.map(w => `<details class="lb-palabra"><summary><b>${esc(w.p)}</b><small>en ${esc(NOMBRE_HIST(d.palabras[w.id]))}</small></summary>
        <p>${esc(w.def)}</p><p class="lb-hacer"><b>Qué se puede hacer.</b> ${esc(w.hacer)}</p></details>`).join('')}
        ${Array.from({ length: faltan }, () => '<div class="lb-palabra oculta" aria-hidden="true"><b>· · ·</b></div>').join('')}</div>
      ${faltan ? `<p class="lb-mas">${faltan === PALABRAS.length ? 'Todavía no anotas nada.' : `Faltan ${faltan}.`} Algunas solo salen en las historias extra.</p>` : '<p class="lb-mas">Las tienes todas.</p>'}`;
  }

  function vistaFinales(d) {
    return historias().map(x => {
      if (x.escondida) return `<section class="lb-hist escondida"><h3>Historia escondida <small>Búscala con un código QR</small></h3></section>`;
      if (!x.H) return '';
      const fins = x.H.finales || [], vistos = d.finales[x.id] || [];
      const cam = d.caminos[x.id] || {};
      const filas = filasDe(x.H);
      const vivas = filas.filter(f => cam[f.clave]);
      let total = 0, vistas = 0;
      filas.forEach(f => { total += f.opciones.length; vistas += f.opciones.filter(([v]) => (cam[f.clave] || []).includes(v)).length; });
      return `<section class="lb-hist"><h3>${esc(x.titulo)} <small>${vistos.filter(t => fins.includes(t)).length} de ${fins.length} finales · ${vistas} de ${total} caminos</small></h3>
        <div class="lb-finales">${fins.map(t => vistos.includes(t) ? `<span class="lb-fin ok">${esc(t)}</span>` : '<span class="lb-fin">? ? ?</span>').join('')}</div>
        ${vivas.length ? `<details class="lb-caminos"><summary>Ver los caminos que has tejido</summary>
          ${vivas.map(f => `<div class="lb-fila"><b>${esc(f.titulo)}</b><div>${f.opciones.map(([v, e]) => (cam[f.clave] || []).includes(v) ? `<span class="lb-op ok">${esc(e)}</span>` : '<span class="lb-op">?</span>').join('')}</div></div>`).join('')}
          ${filas.length > vivas.length ? `<p class="lb-mas">Y ${filas.length - vivas.length} momentos que todavía no vives.</p>` : ''}</details>` : '<p class="lb-mas">Todavía no la juegas.</p>'}
      </section>`;
    }).join('') + (extrasCompletas() ? '<p class="lb-oro"><span class="puntada-oro" aria-hidden="true"></span> Llegaste a un final en las cinco historias extra. Tu patrón de bordado ya lleva la puntada de oro.</p>' : '');
  }

  function abrir(pestana = 'palabras') {
    if (document.querySelector('.libreta-capa')) return;
    const capa = document.createElement('div');
    capa.className = 'extras-capa libreta-capa';
    const conNotas = typeof Notas !== 'undefined';
    if (pestana === 'notas' && !conNotas) pestana = 'palabras';
    const pintar = (t) => {
      const d = leer(), c = cuenta();
      capa.innerHTML = `<div class="extras-caja libreta-caja" role="dialog" aria-label="Tu libreta"><p class="sup">Tu libreta</p>
        <div class="lb-tabs" role="tablist">
          <button role="tab" data-t="palabras" aria-selected="${t === 'palabras'}">Palabras · ${c.palabras}/${c.total}</button>
          <button role="tab" data-t="finales" aria-selected="${t === 'finales'}">Finales y caminos</button>${conNotas ? `<button role="tab" data-t="notas" aria-selected="${t === 'notas'}">Mis notas</button>` : ''}</div>
        <div class="lb-cuerpo" role="tabpanel">${t === 'palabras' ? vistaPalabras(d) : t === 'finales' ? vistaFinales(d) : '<div class="nt"></div>'}</div>
        <button class="boton vacio" data-a="cerrar">Volver</button></div>`;
      if (t === 'notas') Notas.montar(capa.querySelector('.nt'));
    };
    pintar(pestana);
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('visible'));
    const cerrar = () => { if (conNotas) Notas.olvidar(); capa.classList.remove('visible'); removeEventListener('keydown', tecla, true); setTimeout(() => capa.remove(), 350); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', tecla, true);
    capa.addEventListener('click', (e) => {
      e.stopPropagation();
      const t = e.target.closest('[data-t]');
      if (t) { if (t.dataset.t !== 'notas' && conNotas) Notas.olvidar(); pintar(t.dataset.t); capa.querySelector(`[data-t="${t.dataset.t}"]`).focus({ preventScroll: true }); return; }
      if (e.target === capa || e.target.closest('[data-a="cerrar"]')) cerrar();
    });
    capa.querySelector('[data-a="cerrar"]').focus({ preventScroll: true });
  }

  return { anotar, final, abrir, cuenta, extrasCompletas, PALABRAS };
})();
