/* Hilo Rojo · Habla con Yare (se abre al terminar la historia principal).
   Sin IA y sin internet: eliges qué te pasa y Yare te cuenta un caso real publicado (nunca como si le hubiera pasado
   a ella), qué se puede hacer, a quién acudir y de dónde lo sacó. Si alguien está en peligro, primero la ayuda real.
   - Los casos y las cifras salen de las fuentes de cada tema (revisadas en diciembre de 2026). Si se agrega un tema,
     solo con casos verificados y su fuente; nada inventado.
   - No se guarda nada de lo que se elige aquí.
   Habla.abrir() abre la ventana; Habla.disponible() dice si ya se terminó la historia (Libreta guarda los finales). */
const Habla = (() => {
  const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => new Promise(r => setTimeout(r, reducido() ? 0 : ms));

  /* ---------- A quién acudir (números de México) ---------- */
  const A = {
    e911: { n: '911', d: 'Emergencias: si tú o alguien está en peligro ahora.', tel: '911' },
    vida: { n: 'Línea de la Vida · 800 911 2000', d: 'Gratis, las 24 horas, todos los días. Te escucha alguien que sabe de salud mental, violencia o adicciones.', tel: '8009112000' },
    g088: { n: '088 · Guardia Nacional', d: 'Para reportar ciberdelitos: robo de cuentas, fraudes, amenazas o acoso en línea.', tel: '088' },
    d089: { n: '089 · Denuncia anónima', d: 'Para reportar sin dar tu nombre.', tel: '089' },
    protejo: { n: 'Te Protejo México', d: 'Para reportar, incluso sin dar tu nombre, violencia sexual en internet contra menores de 18: fotos, grooming, sextorsión.', url: 'https://www.teprotejomexico.org' },
    consejo: { n: 'Consejo Ciudadano · 55 5533 5533', d: 'Línea de Seguridad y Chat de Confianza de la Ciudad de México, 24/7. Te orientan si te llamaron para extorsionarte.', tel: '5555335533' },
    cibercdmx: { n: 'Policía Cibernética de la CDMX · 55 5242 5100, ext. 5086', d: 'Orientación si te robaron una cuenta o detectaste una estafa.', tel: '5552425100' },
    mp: { n: 'Ministerio Público o Fiscalía de tu estado', d: 'Para denunciar. Pide el número de tu carpeta para darle seguimiento.' },
    condusef: { n: 'CONDUSEF', d: 'Para reportar perfiles, páginas o números que se hacen pasar por un banco o una empresa.', url: 'https://www.condusef.gob.mx' },
    escuela: { n: 'Orientación de tu escuela o un adulto de confianza', d: 'Tu mamá, tu papá, una tía, un maestro. No tienes que resolverlo sola o solo.' },
  };

  /* ---------- De dónde salen las historias ---------- */
  const F = {
    ssc1: ['«¿Te llegó un código de WhatsApp que no pediste? Policía Cibernética advierte sobre robo de cuentas»', 'UnoTV', 'https://www.unotv.com/ciencia-y-tecnologia/te-llego-un-codigo-de-whatsapp-que-no-pediste-policia-cibernetica-advierte-sobre-robo-de-cuentas/'],
    ssc2: ['«Así pueden robar tu cuenta de WhatsApp: Policía Cibernética advierte sobre una estafa con códigos de verificación»', 'Milenio', 'https://www.milenio.com/comunidad/como-roban-cuenta-whatsapp-estafa-codigo-verificacion'],
    olimpia1: ['«¿Quién es Olimpia Coral Melo, la mexicana que dio nombre a la ley contra la violencia digital?»', 'UnoTV, 7 de marzo de 2023', 'https://www.unotv.com/nacional/quien-es-olimpia-coral-melo-mexicana-ley-olimpia-violencia-digital/'],
    olimpia2: ['Olimpia Coral Melo', 'Wikipedia en español', 'https://es.wikipedia.org/wiki/Olimpia_Coral_Melo'],
    ley: ['Infografía «Ley Olimpia»', 'SEP, Dirección General del Bachillerato', 'https://dgb.sep.gob.mx/storage/recursos/2024/08/Rx7c064Wb7-Infografia_LeyOlimpia.pdf'],
    guia: ['Guía de violencia digital', 'Secretaría de las Mujeres de la Ciudad de México', 'https://semujeres.cdmx.gob.mx/storage/app/media/ViolenciaDigital/Guia_Violencia_Digital.pdf'],
    mociba: ['Módulo sobre Ciberacoso (MOCIBA) 2024 · Reporte de resultados', 'INEGI, 17 de julio de 2025', 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/mociba/MOCIBA2024_RR.pdf'],
    freefire: ['«Caso Free Fire: Gobierno de AMLO presenta decálogo para juego seguro en línea»', 'Expansión Política, 20 de octubre de 2021', 'https://politica.expansion.mx/mexico/2021/10/20/caso-free-fire-gobierno-de-amlo-presenta-decalogo-para-juego-seguro-en-linea'],
    unicef: ['«Nuevo estudio: uno de cada ocho adolescentes en México sufrió explotación o abuso sexual en línea» (Disrupting Harm México)', 'UNICEF México, 23 de junio de 2026', 'https://www.unicef.org/mexico/comunicados-prensa/nuevo-estudio-uno-de-cada-ocho-adolescentes-en-m%C3%A9xico-sufri%C3%B3-explotaci%C3%B3n-o-abuso'],
    protejo: ['Te Protejo México', 'teprotejomexico.org', 'https://www.teprotejomexico.org'],
    consejo: ['Consejo Ciudadano para la Seguridad y Justicia de la Ciudad de México', 'consejociudadanomx.org', 'https://consejociudadanomx.org/'],
    extorsion: ['«33 chilangos son extorsionados cada hora, ¿sabes qué hacer?»', 'Chilango', 'https://www.chilango.com/ciudad/metodos-extorsion-telefonica-cdmx/'],
    condusef1: ['«Condusef alerta suplantación de identidad de entidades financieras: recomendaciones»', 'ADN40, 23 de octubre de 2025', 'https://www.adn40.mx/finanzas/2025-10-23/condusef-alerta-suplantacion-identidad-entidades-financieras-recomendaciones/'],
    condusef2: ['«Alerta Condusef la suplantación de identidad de 18 instituciones en solo un mes»', 'El Imparcial, 23 de diciembre de 2025', 'https://www.elimparcial.com/dinero/2025/12/23/alerta-condusef-la-suplantacion-de-identidad-de-18-instituciones-en-solo-un-mes/'],
    vida: ['«La Línea de la Vida, te escucha»', 'CONASAMA, Secretaría de Salud, 23 de octubre de 2025', 'https://www.gob.mx/conasama/articulos/linea-de-la-vida-800-911-2000'],
  };

  /* ---------- Los temas: lo que cuenta Yare (casos reales, contados como de otras personas), qué hacer y a quién acudir ---------- */
  const TEMAS = [
    { id: 'cuenta', boton: 'Me robaron una cuenta (o me piden un código)',
      yare: ['Uf. En la historia a mí casi me pasa con la página de la cooperativa. Pero esto no es inventado:',
        'La Policía Cibernética de la Ciudad de México ha alertado varias veces de lo mismo: te llega un mensaje que parece de soporte, o de alguien que conoces, pidiéndote «el código que te acaba de llegar».',
        'Ese código de seis números es la llave para abrir tu WhatsApp en otro celular. Con él se quedan con tu cuenta y les escriben a tus contactos pidiendo dinero, con tu nombre y tu foto.',
        'Lo que más me sorprendió: casi nunca «te hackean». Te lo piden con prisa, y uno lo da por ayudar.'],
      hacer: ['Ese código no se le da a nadie: ni a «soporte», ni a un amigo, ni a tu prima.',
        'Activa la verificación en dos pasos (un PIN de seis números). En WhatsApp está en Ajustes › Cuenta.',
        'Si ya la perdiste, vuelve a registrar tu número en WhatsApp con el código que te llegue: eso saca al otro celular. Si te pide un PIN que tú no pusiste, quizá tengas que esperar unos días para entrar.',
        'Avísales a tus contactos por otro lado (una llamada, otra red) que no hagan caso a mensajes pidiendo dinero.',
        'Si alguien conocido te pide algo raro por chat, llámale antes de hacer nada.'],
      acudir: ['g088', 'cibercdmx'], fuentes: ['ssc1', 'ssc2'] },
    { id: 'foto', boton: 'Circula una foto o un video mío (o de alguien más)',
      yare: ['Esto le pasó a una chava de verdad: Olimpia Coral Melo, de Huauchinango, Puebla. Ella lo ha contado en público muchas veces.',
        'Tenía 18 años cuando un video íntimo suyo empezó a circular sin su permiso. En su pueblo le pusieron un apodo, un periódico local se aprovechó y ella se encerró en su casa durante meses.',
        'Cuando fue a denunciar, le dijeron que eso no era delito. Su mamá la apoyó, y ella decidió cambiar la ley.',
        'En Puebla se aprobó en 2018 y en 2021 se aprobó en todo el país: hoy se conoce como Ley Olimpia. Difundir contenido íntimo de alguien sin su permiso es delito.',
        'Lo que más se me quedó: la culpa nunca es de quien sale en la foto. Es de quien la comparte.'],
      hacer: ['Antes de que lo borren, guarda pruebas: capturas donde se vea quién lo publicó, la fecha y el enlace.',
        'Repórtalo en la red social: casi todas tienen una opción para desnudos o contenido íntimo compartido sin permiso.',
        'Díselo a un adulto de confianza. Si tienes menos de 18, también puedes reportarlo en Te Protejo México sin dar tu nombre.',
        'Puedes denunciar ante el Ministerio Público o la Fiscalía de tu estado.',
        'Si te llega la foto de alguien más: no la reenvíes ni la comentes. Repórtala y, si conoces a la persona, pregúntale cómo la puedes acompañar.'],
      acudir: ['escuela', 'protejo', 'mp', 'g088', 'vida'], fuentes: ['olimpia1', 'olimpia2', 'ley', 'guia'] },
    { id: 'acoso', boton: 'Me molestan o se burlan de mí en redes',
      yare: ['A Mari le pasó en la historia, con el sticker. Pero no es cosa de un juego:',
        'Según el INEGI, en 2024 una de cada cinco personas de 12 años o más que usan internet vivió ciberacoso: el 21 %. Entre los hombres de 12 a 19 años fue el 22.9 %.',
        'Lo más común fue que alguien los buscara con una identidad falsa: le pasó al 36 % de quienes lo vivieron. Después vienen los mensajes ofensivos.',
        'Y algo que me hizo sentir menos sola: la mayoría hizo algo. Siete de cada diez mujeres que lo vivieron bloquearon a la persona o la cuenta.'],
      hacer: ['No contestes en caliente: casi siempre lo hace crecer.',
        'Guarda capturas, con la fecha y el usuario, antes de bloquear o reportar.',
        'Bloquea y reporta la cuenta. Si es en un grupo, puedes salirte.',
        'Cuéntale a alguien: un amigo, tu familia u Orientación. No tienes que aguantarlo en silencio.',
        'Si hay amenazas, o publican dónde vives o tus datos, eso ya se puede denunciar.',
        'Si se lo hacen a alguien más: no le des «me gusta», no lo compartas y escríbele a esa persona.'],
      acudir: ['escuela', 'g088', 'vida'], fuentes: ['mociba'] },
    { id: 'fotos', boton: 'Alguien que conocí en línea me pide fotos o que nos veamos',
      yare: ['Esto es de lo más serio que hay. En una de las historias extra le pasa a alguien que quiero mucho.',
        'En 2021, tres menores de edad desaparecieron después de que alguien los «enganchó» a través de un videojuego en línea. El caso llegó hasta la conferencia del Gobierno de México, que publicó recomendaciones para jugar seguro.',
        'Y un estudio de UNICEF de 2026 dice algo que no me esperaba: uno de cada ocho adolescentes que usan internet en México sufrió explotación o abuso sexual en línea, y casi dos de cada tres conocían a quien lo hizo.',
        'El 32 % no se lo contó a nadie, casi siempre por vergüenza. Por eso te lo digo: si te está pasando, no es tu culpa, y contarlo sí sirve.'],
      hacer: ['No mandes fotos ni videos, aunque te prometan algo o te digan que «es solo para ti».',
        'Si ya mandaste y ahora te amenazan: no pagues ni mandes más. Eso no lo detiene.',
        'Guarda capturas del chat y del perfil, y después bloquea.',
        'Díselo hoy a un adulto de confianza, no mañana.',
        'Nunca vayas sola o solo a ver a alguien que conociste en línea.',
        'Puedes reportarlo en Te Protejo México sin dar tu nombre, o al 088.'],
      acudir: ['escuela', 'protejo', 'g088', 'e911'], fuentes: ['freefire', 'unicef', 'protejo'] },
    { id: 'llamada', boton: 'Me llamaron diciendo que tienen a alguien de mi familia',
      yare: ['Esto le pasó a mi abuela en una de las historias extra. Y pasa de verdad, mucho.',
        'El Consejo Ciudadano de la Ciudad de México lo llama extorsión telefónica o «falso secuestro»: te llaman con gritos, llanto y prisa, y te piden un depósito «ya» para no hacerle daño a tu familiar.',
        'Funciona porque no te dejan colgar ni pensar. Por eso la recomendación es al revés de lo que te piden: colgar y buscar a tu familiar por su número de siempre.'],
      hacer: ['Cuelga. No des nombres ni datos: a veces usan lo que tú misma dices.',
        'Llama a tu familiar a su número de siempre, o a alguien que esté con él.',
        'No deposites ni compres tarjetas, por más que insistan.',
        'Pónganse de acuerdo en casa con una palabra clave para emergencias.',
        'Reporta el número para que no le llamen a alguien más.'],
      acudir: ['consejo', 'd089', 'e911'], fuentes: ['consejo', 'extorsion'] },
    { id: 'perfil', boton: 'Alguien se hace pasar por mí o por una página',
      yare: ['Lo de la página gemela me lo inventaron para la historia, pero el truco es real.',
        'En octubre de 2025, la CONDUSEF alertó de perfiles falsos en Facebook, Instagram y TikTok que se hacen pasar por bancos y personas conocidas, hasta con la palomita azul.',
        'Y en diciembre avisó que, en un solo mes, encontró suplantaciones de 18 instituciones. Si les pasa a los bancos, a una página chiquita o a una persona también le puede pasar.'],
      hacer: ['Repórtalo en la red social con la opción «se hace pasar por mí» o «por alguien que conozco».',
        'Pide a tus amigos que también lo reporten y que no le respondan.',
        'Avisa desde tu cuenta real que hay un perfil falso, con una captura.',
        'Guarda capturas del perfil falso y de lo que publique.',
        'Si alguien ya perdió dinero, que avise a su banco de inmediato y lo reporte a la CONDUSEF.',
        'Para la próxima: revisa tu privacidad. Entre menos fotos y datos públicos, más difícil es copiarte.'],
      acudir: ['g088', 'condusef', 'mp'], fuentes: ['condusef1', 'condusef2'] },
    { id: 'otro', boton: 'Es otra cosa, o no sé cómo decirlo',
      yare: ['No tengo una historia para todo, y no quiero inventarte una.',
        'Lo que sí sé: casi nada de esto se arregla aguantándolo sola o solo. Hablarlo con alguien de confianza ayuda más de lo que parece.',
        'Y si es algo que te pesa mucho, en la Línea de la Vida te escucha alguien que sabe, gratis y a cualquier hora.'],
      hacer: [], acudir: ['escuela', 'vida', 'e911'], fuentes: ['vida'] },
  ];
  const YA = { id: 'ya', boton: 'Necesito ayuda ya',
    yare: ['Primero lo primero: si tú o alguien está en peligro ahora, llama al 911.',
      'Si te sientes muy mal, en la Línea de la Vida te contestan a cualquier hora y es gratis.',
      'Y si puedes, díselo ahora mismo a alguien que esté cerca de ti.'],
    hacer: [], acudir: ['e911', 'vida', 'escuela', 'g088', 'protejo'], fuentes: ['vida'] };

  const disponible = () => {
    try { return ((JSON.parse(localStorage.getItem('hilorojo:libreta')) || {}).finales?.principal || []).length > 0; } catch (e) { return false; }
  };

  /* ---------- Piezas de la ventana ---------- */
  const burbuja = (texto, yo = false) => `<div class="hb-msj ${yo ? 'yo' : ''}">${esc(texto)}</div>`;
  const contacto = (k) => {
    const c = A[k];
    const link = c.tel ? `<a class="hb-llamar" href="tel:${c.tel}">Llamar</a>` : c.url ? `<a class="hb-llamar" href="${c.url}" target="_blank" rel="noopener">Abrir</a>` : '';
    return `<li><div><b>${esc(c.n)}</b><small>${esc(c.d)}</small></div>${link}</li>`;
  };
  const fuente = (k) => { const [t, m, u] = F[k]; return `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a><small>${esc(m)}</small></li>`; };
  const tarjetas = (t) => `
    ${t.hacer.length ? `<section class="hb-tarjeta"><h3>Lo que puedes hacer</h3><ol>${t.hacer.map(h => `<li>${esc(h)}</li>`).join('')}</ol></section>` : ''}
    <section class="hb-tarjeta"><h3>A quién acudir</h3><ul class="hb-contactos">${t.acudir.map(contacto).join('')}</ul><p class="hb-nota">Números de México.</p></section>
    <section class="hb-tarjeta hb-fuentes"><h3>De dónde lo saqué</h3><ul>${t.fuentes.map(fuente).join('')}</ul></section>`;
  const temas = () => `<div class="hb-ops">${TEMAS.map(t => `<button type="button" class="hb-op" data-tema="${t.id}">${esc(t.boton)}</button>`).join('')}
    <button type="button" class="hb-op hb-ya" data-tema="ya">${esc(YA.boton)}</button></div>`;

  function abrir() {
    if (document.querySelector('.habla-capa')) return;
    const capa = document.createElement('div');
    capa.className = 'extras-capa habla-capa';
    capa.innerHTML = `<div class="extras-caja habla-caja" role="dialog" aria-label="Habla con Yare">
      <div class="hb-cab">${Personajes.retrato('yare', { clase: 'hb-retrato' })}<div><p class="sup">Al terminar la historia</p><h2>Habla con Yare</h2></div></div>
      <p class="hb-aviso">Yare es un personaje. Lo que te cuenta son casos reales que se publicaron, y siempre te dice de dónde salen. No es una persona ni una profesional, y nada de lo que elijas aquí se guarda.</p>
      <div class="hb-chat" aria-live="polite"></div>
      <div class="hb-abajo"></div>
      <button class="boton vacio" data-a="cerrar">Volver</button></div>`;
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('visible'));
    const chat = capa.querySelector('.hb-chat'), abajo = capa.querySelector('.hb-abajo');
    let turno = 0; // si se cierra o se elige otra cosa a media respuesta, lo anterior deja de escribir
    const bajar = (n) => n.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block: 'nearest' });
    const decir = async (lineas, t) => {
      for (const l of lineas) {
        if (t !== turno) return false;
        const escribe = document.createElement('div');
        escribe.className = 'hb-msj escribiendo'; escribe.innerHTML = '<i></i><i></i><i></i>';
        chat.appendChild(escribe); bajar(escribe);
        await espera(Math.min(1800, 500 + l.length * 14));
        if (t !== turno) { escribe.remove(); return false; }
        escribe.outerHTML = burbuja(l);
        bajar(chat.lastElementChild);
        await espera(350);
      }
      return true;
    };
    const mostrarTemas = (pregunta) => { abajo.innerHTML = `<p class="hb-pregunta">${esc(pregunta)}</p>${temas()}`; };
    async function elegir(id) {
      const t = id === 'ya' ? YA : TEMAS.find(x => x.id === id);
      if (!t) return;
      const mio = ++turno;
      abajo.innerHTML = '';
      chat.insertAdjacentHTML('beforeend', burbuja(t.boton, true));
      if (id === 'ya') chat.insertAdjacentHTML('beforeend', t.yare.map(l => burbuja(l)).join('')); // en una emergencia, sin esperar a que «escriba»
      else if (!await decir(t.yare, mio)) return;
      abajo.innerHTML = `${tarjetas(t)}<p class="hb-pregunta">¿Quieres contarme otra cosa?</p>${temas()}`;
      bajar(abajo.firstElementChild);
    }
    (async () => {
      const mio = turno;
      if (await decir(['Hola. Ya me conoces: soy Yare, la de la historia.', 'Si algo de lo que viviste en la historia te está pasando de verdad, a ti o a alguien que conoces, cuéntame qué es. Te digo lo que le pasó a otras personas, qué se puede hacer y a quién acudir.'], mio)) {
        mostrarTemas('¿Qué está pasando?');
        abajo.querySelector('.hb-op')?.focus({ preventScroll: true });
      }
    })();
    const cerrar = () => { turno++; capa.classList.remove('visible'); removeEventListener('keydown', tecla, true); setTimeout(() => capa.remove(), 350); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', tecla, true);
    capa.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('a')) return; // llamar o abrir una fuente: lo hace el navegador
      const b = e.target.closest('[data-tema]');
      if (b) { elegir(b.dataset.tema); return; }
      if (e.target === capa || e.target.closest('[data-a="cerrar"]')) cerrar();
    });
    capa.querySelector('[data-a="cerrar"]').focus({ preventScroll: true });
  }

  return { abrir, disponible, TEMAS };
})();
