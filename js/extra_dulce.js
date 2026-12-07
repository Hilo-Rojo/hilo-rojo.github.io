/* Historia extra · «Dulce, en el grupo». El mismo martes del sticker, desde 3°A: Dulce es la que le avisa a Mari a las
   7:52 (cuadra con «Mari, ese martes»: le manda el sticker y Mari le pide todo lo que vea, con la hora). En el grupo del
   salón, Kari hace una encuesta; en el cambio de hora, el pasillo hasta Orientación.
   Mecánicas: chat de grupo, encuesta, una caminata como Dulce y qué hace con lo que guardó. */
EXTRAS.dulce = (() => {
  const { STICKER_MARI, COLOR_GENTE } = CAPITULO2.util;
  const caps = (s) => s.m.capturas || 0;
  const nodos = {
    d0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Dulce, en el grupo', sub: 'Prepa Lázaro Cárdenas · martes, 7:40 de la mañana', sig: 'd1' },
    d1: { tipo: 'narra', escena: 'salon', actores: [['dulce', .42, { cel: true }]],
      texto: 'Llegué temprano para copiar la tarea de Ética. El grupo de 3°A ya iba en 112 mensajes, y ni siquiera había empezado la primera hora.', sig: 'd2' },
    d2: { tipo: 'tel', grupo: true, chat: '3°A 🔥', sub: 'Kari, Pepe, Majo y 31 más', avatar: '3A', hora: '7:44', mensajes: [
      { de: 'Pepe', texto: 'jajajaja ya vieron el sticker nuevo' },
      { de: 'Kari', img: STICKER_MARI },
      { de: 'Kari', texto: 'la de 3°B 😴 dicen q lo hizo alguien de su salón' },
      { de: 'Majo', texto: 'JAJAJA ronca o q' },
      { de: 'Pepe', texto: '😂😂😂' }
    ], opciones: [
      { t: '«😂»', tej: ['grupo', 'rie'], fx: s => { s.m.grupo = 'rie'; }, hilo: 'El grupo recordará que te reíste.' },
      { t: '«Ya, no manchen. Es Mari.»', tej: ['grupo', 'defiende'], fx: s => { s.m.grupo = 'defiende'; }, hilo: 'Kari recordará esto.',
        respuesta: [{ de: 'Kari', texto: 'uy la abogada' }, { de: 'Pepe', texto: 'ya dulce es broma' }] },
      { t: 'Tomar captura sin escribir nada.', yo: false, tej: ['grupo', 'captura'], fx: s => { s.m.grupo = 'captura'; s.m.capturas = caps(s) + 1; }, hilo: 'La captura tiene la hora y quién lo mandó.' },
      { t: 'No escribir nada.', yo: false, tej: ['grupo', 'nada'], fx: s => { s.m.grupo = 'nada'; } }
    ], sig: 'd3' },
    d3: { tipo: 'narra', texto: 'Mari no está en ese grupo. Mari casi no está en ningún grupo. Le escribí. No sabía si mandarle el sticker o no; al final se lo mandé: si fuera yo, querría saber.', sig: 'd4' },
    /* lo mismo que Mari ve en su historia, del otro lado */
    d4: { tipo: 'tel', chat: 'Mari', sub: 'en línea', avatar: 'M', hora: '7:52', mensajes: [
      { de: 'yo', texto: 'Mari ¿ya viste esto? 😟', hora: '7:52' },
      { de: 'yo', img: STICKER_MARI, hora: '7:52' },
      { de: 'yo', texto: 'lo están pasando en el de 3°A. dicen que lo hizo alguien de tu salón', hora: '7:52' },
      { de: 'Mari', texto: '¿Me puedes mandar todo lo que veas? Con la hora.' }
    ], opciones: [
      { t: '«Va. Te mando todo.»', tej: ['mari', 'manda'], fx: s => { s.m.mari = 'manda'; s.m.capturas = caps(s) + 1; }, hilo: 'Mari recordará esto.',
        yo: s => caps(s) > 1 ? 'va. ya te mandé dos capturas, del grupo y de quién lo mandó primero' : 'va. ya te mandé la del grupo. lo que vea te lo mando' },
      { t: '«¿Para qué? Mejor ya no lo veas.»', tej: ['mari', 'no'], fx: s => { s.m.mari = 'no'; },
        respuesta: [{ de: 'Mari', texto: 'porque es mi cara, Dulce.' }] }
    ], sig: 'd5' },

    /* ----- La encuesta ----- */
    d5: { tipo: 'narra', escena: 'salon', actores: [['dulce', .42, { cel: true }], ['kari', .78, { fija: true, voltea: true, cel: true }]],
      texto: 'En la segunda hora, mientras el maestro escribía en el pizarrón, Kari se reía sola con el celular debajo de la banca. A los dos minutos me vibró el mío.', sig: 'd6' },
    d6: { tipo: 'tel', grupo: true, chat: '3°A 🔥', sub: 'Kari, Pepe, Majo y 31 más', avatar: '3A', hora: '10:31', mensajes: [
      { de: 'Kari', texto: '📊 ENCUESTA: ¿quién se duerme más bonito en la prepa? 😴' },
      { de: 'Kari', clase: 'encuesta', texto: '**Mari V. (3°B)** · 14 votos\nLalo (3°C) · 6 votos\nLa maestra de química · 9 votos' },
      { de: 'Majo', texto: 'jajaja la de quimica 💀' },
      { de: 'Pepe', texto: 'ya voté x la de 3°B obvio' }
    ], opciones: [
      { t: 'Votar, para no quedar mal.', yo: false, tej: ['encuesta', 'voto'], fx: s => { s.m.encuesta = 'voto'; }, hilo: 'En la encuesta, tu voto sale con tu nombre.' },
      { t: '«Kari, bórrala. Esto ya no es broma.»', tej: ['encuesta', 'pide'], fx: s => { s.m.encuesta = 'pide'; }, hilo: 'Kari recordará esto.',
        respuesta: [{ de: 'Kari', texto: 'ay ya dulce relájate' }, { de: 'Kari', texto: 'nadie te pidió tu opinión' }] },
      { t: 'Tomar captura y reportar la encuesta.', yo: false, tej: ['encuesta', 'reporta'], fx: s => { s.m.encuesta = 'reporta'; s.m.capturas = caps(s) + 1; }, hilo: 'Al reportar un mensaje, no se le avisa a quien lo mandó.' },
      { t: 'Salirte del grupo.', yo: false, tej: ['encuesta', 'sale'], fx: s => { s.m.encuesta = 'sale'; }, hilo: 'Kari es administradora: ella sí ve quién se sale.' }
    ], sig: 'd7' },

    /* ----- El cambio de hora: el pasillo ----- */
    d7: { tipo: 'caminar', mundo: 'pasillo', jugador: 'dulce', musica: null, intro: 'Cambio de hora. Tengo diez minutos para llegar al laboratorio. Orientación está al fondo del pasillo, pasando los baños.',
      puntos: [
        { x: 760, figuras: [['iker', -80, { color: COLOR_GENTE, voltea: true }], ['lupita', 10, { color: COLOR_GENTE, voltea: true, cel: true }], ['rocio', 90, { color: COLOR_GENTE, voltea: true, escala: .97 }]],
          ambiente: s => ['¿Ya votaste?', 'Jajaja la de 3°B', s.m.encuesta === 'pide' ? 'La Dulce ya se puso intensa' : 'Kari es bien mala', '¿Y qué? Si es broma'] },
        { x: 1450, mira: 'Periódico mural: «Semana de la convivencia». La foto del director tiene bigotes pintados desde hace un mes. Nadie los ha borrado.', etiqueta: 'Mirar el periódico mural', alto: 311, objeto: 'mural' },
        { x: 2150, figuras: [['kari', 0, { voltea: true, cel: true }]], ambiente: ['Dulce. Ven tantito.'], claro: true,
          interaccion: { etiqueta: 'Hablar con Kari', texto: s => s.m.encuesta === 'sale' ? 'Kari está recargada en los casilleros. «¿Y por qué te saliste del grupo, eh?»' : 'Kari está recargada en los casilleros, con el celular en la mano.', opciones: s => [
            { t: '«Bórrala, Kari. Mari no te hizo nada.»', tej: ['kari', 'encara'], fx: s => { s.m.kari = 'encara'; }, tras: [['kari', 'baja']],
              dice: [['kari', '¿Y tú desde cuándo eres su amiga?'], ['dulce', 'Desde la primaria. Y tú lo sabes.'], [null, 'Kari no contestó. Bajó el celular, pero no lo guardó.']] },
            { t: '«No quiero problemas.»', tej: ['kari', 'evita'], fx: s => { s.m.kari = 'evita'; },
              dice: s.m.encuesta === 'reporta' ? [['kari', 'Entonces no te metas. Alguien reportó mi encuesta y me la quitaron. Tú no fuiste, ¿verdad?'], [null, 'No contesté. Kari no puede saber quién fue. Pero me vio la cara.']]
                : [['kari', 'Entonces no te metas.'], [null, 'Me hice a un lado. Ella siguió escribiendo.']] }
          ] } },
        { x: 2395, mira: 'Un casillero con una calcomanía: «Si lo ves, dilo». Abajo, con plumón: «y te dicen chismosa».', etiqueta: 'Mirar el casillero', alto: 246, objeto: 'casillero' },
        { x: 3635, radio: 200, interaccion: { etiqueta: 'Tocar la puerta de Orientación', fin: true } }
      ],
      alSalir: s => { s.m.kari = s.m.kari || 'nada'; s.tejido.kari = s.m.kari; }, sig: 'd8' },

    /* ----- Orientación ----- */
    d8: { tipo: 'elige', escena: 'orientacion', actores: [['dulce', .32], ['lucia', .72, { voltea: true }]],
      texto: 'Toqué. La maestra Lucía me abrió y me dijo «pásale» antes de que yo dijera nada. Olía a café de olla.',
      opciones: s => [
        caps(s) > 0 && { t: `Enseñarle las capturas (${caps(s)}).`, tej: ['orient', 'capturas'], fx: s => { s.m.orient = 'capturas'; }, hilo: 'La maestra Lucía recordará esto.' },
        { t: 'Contarle lo que viste, aunque no traigas nada guardado.', tej: ['orient', 'cuenta'], fx: s => { s.m.orient = 'cuenta'; } },
        { t: '«Nada, maestra. Me equivoqué de salón.»', tej: ['orient', 'nada'], fx: s => { s.m.orient = 'nada'; }, dice: [[null, 'Salí más rápido de lo que entré. Llegué tarde al laboratorio de todos modos.']] }
      ].filter(Boolean), sig: s => s.m.orient === 'nada' ? 'd10' : 'd9' },
    d9: { tipo: 'dice', quien: 'lucia', texto: s => s.m.orient === 'capturas'
      ? 'Gracias por traérmelo. No tienes que decirme quién eres en el grupo ni nada más: aquí se ve la hora y quién lo mandó. Hoy hablo con quien administra ese grupo. Y si Mari quiere venir, aquí la espero. Contigo o sola.'
      : 'Te creo. Sin capturas me cuesta más, pero ya sé dónde mirar. Si vuelve a pasar, guarda la hora y quién lo mandó. Eso no es acusar: es cuidar a alguien.', sig: 'd10' },

    /* ----- En la tarde ----- */
    d10: { tipo: 'narra', escena: 'combi:atardecer', actores: [], texto: 'En la tarde, de regreso, me escribió Mari.', sig: 'd11' },
    d11: { tipo: 'tel', chat: 'Mari', sub: 'en línea', avatar: 'M', hora: '16:05', mensajes: s => [
      { de: 'Mari', texto: s.m.mari === 'manda' ? 'gracias por mandarme todo. de verdad' : 'ya lo vi. creo que ya lo vio todo el mundo' },
      s.m.orient && s.m.orient !== 'nada' && { de: 'Mari', texto: 'la maestra lucía me mandó llamar. dijo que alguien fue a verla. fuiste tú, verdad?' }
    ].filter(Boolean), opciones: s => [
      { t: '«Mañana me siento contigo en el recreo. Donde tú quieras.»', tej: ['tarde', 'junto'], fx: s => { s.m.tarde = 'junto'; }, respuesta: [{ de: 'Mari', texto: 'en la jardinera del fondo. ahí casi no va nadie' }] },
      s.m.orient && s.m.orient !== 'nada' && { t: '«Sí. Perdón si no te pregunté primero.»', tej: ['tarde', 'perdon'], fx: s => { s.m.tarde = 'perdon'; }, respuesta: [{ de: 'Mari', texto: 'no. gracias. yo no me hubiera atrevido hoy' }] },
      { t: '«Ya no te preocupes, mañana nadie se va a acordar.»', tej: ['tarde', 'olvida'], fx: s => { s.m.tarde = 'olvida'; }, respuesta: [{ de: 'Mari', texto: 'ok' }] }
    ].filter(Boolean), sig: 'd12' },

    /* ----- Las notas de Dulce ----- */
    d12: { tipo: 'diario', fecha: 'Martes', firma: '— Dulce', parrafos: s => [
      'Hoy pasaron el sticker de Mari en el grupo del salón. Mari y yo íbamos juntas en la primaria, en Las Ánimas. Nadie en 3°A se acuerda de eso.',
      ({ rie: 'Puse un 😂. Lo borré a los dos minutos, pero ya todos lo habían visto.', defiende: 'Escribí que ya no mancharan. Me dijeron abogada.', captura: 'Tomé captura sin decir nada. No sabía para qué.', nada: 'No escribí nada. Me quedé viendo cómo se reían.' })[s.m.grupo],
      ({ voto: 'Voté en la encuesta de Kari. Mi nombre sale ahí, junto a los demás.', pide: 'Le pedí a Kari que borrara la encuesta. No la borró.', reporta: 'Reporté la encuesta. Se la quitaron. Kari no sabe que fui yo.', sale: 'Me salí del grupo. Kari sí se dio cuenta.' })[s.m.encuesta],
      ({ encara: 'En el pasillo le dije a Kari que Mari no le hizo nada.', evita: 'En el pasillo Kari me habló y le dije que no quería problemas.' })[s.m.kari] || '',
      ({ capturas: 'Le enseñé las capturas a la maestra Lucía.', cuenta: 'Le conté a la maestra Lucía lo que vi, aunque no traía nada guardado.', nada: 'Toqué la puerta de Orientación y luego me eché para atrás.' })[s.m.orient] || ''
    ].filter(Boolean), sig: 'd13' },
    d13: { tipo: 'tejido', titulo: 'El tejido de Dulce', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (en la historia principal)', filas: () => EXTRAS.dulce.tejido, sueltos: s => [
      s.m.encuesta === 'voto' && 'Tu nombre aparece en la encuesta de Kari.',
      caps(s) === 0 && 'No guardaste ninguna captura.',
      s.m.orient === 'nada' && 'La maestra Lucía no sabe lo que pasa en 3°A.'
    ].filter(Boolean), sig: 'd14' },
    d14: { tipo: 'fin',
      sup: 'Historia extra · Dulce, en el grupo',
      titulo: s => s.m.orient === 'capturas' ? 'Testigo' : s.m.kari === 'encara' ? 'Desde la primaria' : s.m.encuesta === 'voto' ? 'Un voto más' : 'En el grupo',
      texto: s => s.m.orient === 'capturas' ? 'Guardaste lo que pasaba, con la hora y con nombres, y se lo llevaste a alguien que podía hacer algo. Nadie en 3°A sabe que fuiste tú. Mari, sí.'
        : s.m.kari === 'encara' ? 'Le dijiste a Kari, en su cara, lo que en el grupo nadie se animó a escribir. No borró la encuesta. Pero ya sabe que alguien la está viendo.'
        : s.m.encuesta === 'voto' ? 'Votaste para no quedar mal. Catorce votos, y uno era tuyo. Mari no está en el grupo, pero los votos sí salen con nombre.'
        : 'En el grupo de 3°A eran 34. Casi todos vieron el sticker y casi nadie dijo nada. Tú tampoco, o casi.' }
  };
  const tejido = [
    { clave: 'grupo', titulo: '7:44 · El sticker en el grupo', opciones: [['rie', '😂'], ['defiende', 'Es Mari'], ['captura', 'Captura'], ['nada', 'Nada']] },
    { clave: 'mari', titulo: '7:52 · Mari', opciones: [['manda', 'Le mandaste todo'], ['no', 'Mejor no lo veas']] },
    { clave: 'encuesta', titulo: '10:31 · La encuesta', opciones: [['voto', 'Votaste'], ['pide', 'Pediste que la borrara'], ['reporta', 'La reportaste'], ['sale', 'Te saliste']] },
    { clave: 'kari', titulo: 'En el pasillo · Kari', opciones: [['encara', 'La encaraste'], ['evita', 'No quieres problemas'], ['nada', 'Pasaste']] },
    { clave: 'orient', titulo: 'Orientación', opciones: [['capturas', 'Las capturas'], ['cuenta', 'Le contaste'], ['nada', 'Te echaste para atrás']] },
    { clave: 'tarde', titulo: 'En la tarde · Mari', opciones: [['junto', 'Mañana juntas'], ['perdon', 'Perdón'], ['olvida', 'Ya se olvidará']] }
  ];
  return {
    id: 'dulce', extra: true, prota: 'dulce', clave: 'hilorojo:extra:dulce', escenaPortada: 'salon',
    titulo: 'Dulce, en el grupo', sub: 'El mismo martes, desde el grupo de 3°A.',
    nota: 'Una historia corta del mismo mundo, unos 10 minutos. Tu avance aquí se guarda aparte.',
    inicio: 'd0', nodos, tejido
  };
})();
