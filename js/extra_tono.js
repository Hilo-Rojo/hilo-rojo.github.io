/* Historia extra · «Toño, nivel 12». Tres semanas antes de la semana de la historia principal (así no la contradice):
   Toño juega Cráter en el ciber de Rocío y alguien del «clan de los Lobos» le ofrece una capa a cambio de su
   contraseña; en la noche le pide su número, una foto con el uniforme y que no le diga a nadie.
   Mecánicas: empieza con un adelanto de la noche; una partida de Cráter que se juega (minijuegos.js); chat del juego, una
   página para revisar (celular explorable), una decisión con tiempo y su perfil del juego. Al final, tres semanas después,
   alguien más le escribe con el mismo fueguito (el xGhost.mx del martes de la historia principal). */
EXTRAS.tono = (() => {
  const LOBO = 'Lobo_Real';
  const nodos = {
    /* ----- Adelanto: esa misma noche ----- */
    t00: { tipo: 'avance', sup: 'Sábado · 21:37 · el cuarto de Toño', efecto: 'vibra', lineas: [
      [LOBO, 'pasame tu whats, aqui en el juego no se puede hablar bien', 'chat'],
      [LOBO, 'pero no le digas a nadie eh. el clan es secreto 🤫', 'chat'],
      [null, 'Diez horas antes yo nomás quería una capa.']
    ], sig: 't0' },
    t0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Toño, nivel 12', sub: 'Ciber El Cometa · un sábado, tres semanas antes de la feria', sig: 't1' },
    t1: { tipo: 'narra', escena: 'ciber', actores: [['tono', .34], ['rocio', .7]],
      texto: 'Los sábados la abuela me da veinte pesos: una hora en el ciber de Rocío. En la casa el internet se cae cada que pasa una nube, y en Cráter, si te desconectas, pierdes todo lo de la partida.', sig: 't2' },
    t2: { tipo: 'dice', quien: 'rocio', texto: 'Máquina cuatro, Toño. Y sin gritar como la otra vez, que me espantas a la clientela.', sig: 't3' },
    t3: { tipo: 'narra', actores: [['tono', .5]], texto: 'Voy en el nivel 12. Para entrar al clan de los Lobos necesito la capa de cometa: 800 gemas. Tengo 35. Hoy toca la lluvia de meteoros, la que más gemas da.', sig: 't3j' },
    t3j: { tipo: 'juego', juego: 'crater', gemas: 35, meta: 800, dura: 40, sig: 't4' },

    /* ----- El chat del juego ----- */
    t4: { tipo: 'tel', app: 'juego', chat: LOBO, sub: 'Clan Lobos · nivel 87', avatar: 'L', hora: '11:42', mensajes: s => [
      { de: LOBO, texto: (s.m.gemasPartida || 0) >= 100 ? `oye q buena partida 🔥 ${s.m.gemasPartida} gemas en una lluvia, tienes manos` : 'oye vi tu partida 🔥 te faltan gemas pero tienes manos' },
      { de: LOBO, texto: 'cuantos años tienes? yo 14' },
      { de: LOBO, texto: 'el clan busca gente. si quieres te regalo la capa de cometa' }
    ], opciones: [
      { t: '«¿En serio? ¿Qué tengo que hacer?»', tej: ['lobo', 'acepta'], fx: s => { s.m.lobo = 'acepta'; },
        respuesta: [{ de: LOBO, texto: 'facil. entra con tu usuario y contraseña de Cráter para pasarte las gemas' }, { de: LOBO, texto: 'crater-regalos.net/clan-lobos' }] },
      { t: '«Tengo 12. ¿Por qué me la regalarías?»', tej: ['lobo', 'pregunta'], fx: s => { s.m.lobo = 'pregunta'; s.m.edad = true; }, hilo: 'Lobo_Real ya sabe cuántos años tienes.',
        respuesta: [{ de: LOBO, texto: 'xq me caes bien jaja. los del clan nos ayudamos' }, { de: LOBO, texto: 'entra aqui con tu usuario y contraseña: crater-regalos.net/clan-lobos' }] },
      { t: '«No, gracias.»', tej: ['lobo', 'no'], fx: s => { s.m.lobo = 'no'; },
        respuesta: [{ de: LOBO, texto: 'ok 😂 todos en el clan la tienen menos tu' }, { de: LOBO, texto: 'te dejo el link x si cambias de opinion: crater-regalos.net/clan-lobos' }] }
    ], sig: 't5' },

    /* ----- La página del link ----- */
    t5: { tipo: 'app', marca: 'vioPagina', pila: ['web'],
      texto: 'Abriste el link en la máquina cuatro. Te quedan 18 minutos de la hora que pagaste.',
      indica: 'Toca lo que te llame la atención de la página. Lo que Toño piensa aparece aquí.',
      pantallas: {
        web: { titulo: '🔒 crater-regalos.net/clan-lobos', tab: 'web', pensar: '¡Sí era cierto! Dice mi nombre de jugador y todo.', cuerpo: () => `<div class="ap-web">
          <div class="web-cab" data-p="logo"><b>CRÁTER</b><small>Regalos de clan</small></div>
          <p class="web-premio">🎉 <b>Lobo_Real</b> te regala <b>800 gemas</b><br><small>y la capa de cometa</small></p>
          <p class="web-reloj" data-p="reloj">La oferta se acaba en <b>04:59</b></p>
          <label>Usuario<input disabled value="TonoGamer_EncinaL"></label>
          <label>Contraseña<input disabled type="password" value="••••••••"></label>
          <label data-p="codigo">Código que te llegó por SMS <small>(para confirmar que eres tú)</small><input disabled placeholder="6 dígitos"></label>
          <button class="ap-btn" data-elige="entrar">Recibir gemas</button>
          <p class="web-pie" data-p="pie">© Cráter Games 2019 · Términos · Privacidad</p>
          <p class="web-url" data-p="url">crater-regalos.net</p></div>` }
      },
      piezas: {
        logo: 'El logo se ve igualito al del juego. Bueno, tantito borroso.',
        reloj: 'Cinco minutos. Si me espero a preguntarle a alguien, se acaba.',
        codigo: 'Pide el código que me llega por mensaje. Es el mismo que me pide Cráter cuando entro desde otra compu… ¿Para qué lo quieren ellos?',
        pie: 'Dice 2019. Igual nadie lee eso.',
        url: 'La página del juego es crater.com. Esta dice crater-regalos.net. A lo mejor es una página aparte, para los eventos… ¿o no?'
      },
      opciones: [
        { id: 'entrar', t: 'Escribir tu usuario, tu contraseña y el código.', tej: ['link', 'entro'], fx: s => { s.m.link = 'entro'; }, hilo: 'Tu contraseña ya no es solo tuya.', ir: 't6' },
        { t: 'Gritarle a Rocío que venga a ver la página.', tej: ['link', 'rocio'], fx: s => { s.m.link = 'rocio'; }, ir: 't9' },
        { t: 'Cerrar la página y seguir jugando.', tej: ['link', 'cerro'], fx: s => { s.m.link = 'cerro'; }, ir: 't10' }
      ] },

    /* ----- Escribió la contraseña ----- */
    t6: { tipo: 'narra', escena: 'ciber', actores: [['tono', .34], ['rocio', .82, { fija: true }]],
      texto: 'Le piqué a «Recibir gemas». La página se quedó pensando… y pensando. Cuando regresé a Cráter, salió un letrero: «Tu sesión se cerró porque alguien entró desde otro dispositivo».', sig: 't7' },
    t7: { tipo: 'elige', texto: 'Mi cuenta. Dos meses de partidas. Rocío está en el mostrador, cobrando unas copias.', tiempo: 10,
      silencio: { tej: ['cuenta', 'calla'], fx: s => { s.m.cuenta = 'calla'; }, dice: [[null, 'No dije nada. Abrí una cuenta nueva, nivel 1, con cero gemas. Nadie se dio cuenta.']] },
      opciones: [
        { t: '«¡Rocío! Creo que me robaron la cuenta.»', tej: ['cuenta', 'rocio'], fx: s => { s.m.cuenta = 'rocio'; }, hilo: 'Rocío recordará esto.' },
        { t: 'Hacer otra cuenta y no decirle a nadie.', tej: ['cuenta', 'calla'], fx: s => { s.m.cuenta = 'calla'; }, dice: [[null, 'Abrí una cuenta nueva, nivel 1, con cero gemas. Me dio vergüenza que se notara.']] }
      ], sig: s => s.m.cuenta === 'rocio' ? 't8' : 't11' },
    t8: { tipo: 'dice', quien: 'rocio', actores: [['tono', .34], ['rocio', .56]],
      texto: 'A ver. Entra a «¿Olvidaste tu contraseña?»… ¿Te llega el correo? Ándale. Ponle una nueva, y que no sea tu nombre con tu cumpleaños, ¿eh? Luego le picas a «Cerrar sesión en todos los dispositivos». Ahí se le cierra a quien haya entrado.',
      alEntrar: s => { s.m.recupero = true; }, sig: 't8b' },
    t8b: { tipo: 'narra', texto: s => `Recuperé la cuenta. Las ${s.m.gemas || 35} gemas ya no estaban, ni mi espada de nivel 10. Pero la cuenta es mía otra vez, y Rocío no me cobró los diez minutos.`, sig: 't11' },

    /* ----- Le habló a Rocío ----- */
    t9: { tipo: 'dice', quien: 'rocio', escena: 'ciber', actores: [['tono', .34], ['rocio', .56]],
      texto: 'A ver… crater-regalos punto net. No, mijo: la página del juego es otra. Y nadie que te quiera regalar algo te pide tu contraseña. Ni yo te la pido, y eso que te fío las horas.', alEntrar: s => { s.m.rocio = true; }, sig: 't11' },

    /* ----- Cerró la página ----- */
    t10: { tipo: 'narra', escena: 'ciber', actores: [['tono', .34], ['rocio', .82, { fija: true }]],
      texto: 'Cerré la página. Lobo_Real me mandó «ok bebé llorón 😂» y se salió de la partida. Igual me quedé pensando en la capa todo el camino a la casa.', sig: 't11' },

    /* ----- En la noche ----- */
    t11: { tipo: 'narra', escena: 'cuarto', actores: [['tono', .42, { cel: true }]],
      texto: s => s.m.cuenta === 'calla' ? 'En la noche me metí a Cráter desde el celular, con mi cuenta nueva. No sé cómo, pero Lobo_Real me encontró. Me escribió como si nada.'
        : 'En la noche, ya en la casa, me metí a Cráter desde el celular. El internet aguantó. Lobo_Real me escribió otra vez.', sig: 't12' },
    t12: { tipo: 'tel', app: 'juego', chat: LOBO, sub: 'Clan Lobos · nivel 87', avatar: 'L', hora: '21:37', mensajes: s => [
      { de: LOBO, texto: s.m.link === 'entro' ? 'ya no estes enojado jaja. las gemas eran pal clan' : 'oye sin rencor eh' },
      { de: LOBO, texto: 'de donde eres? yo de tepetlan' },
      { de: LOBO, texto: 'pasame tu whats, aqui en el juego no se puede hablar bien' },
      { de: LOBO, texto: 'y mandame una foto tuya con el uniforme de la secu. es pa la credencial del clan' },
      { de: LOBO, texto: 'pero no le digas a nadie eh. el clan es secreto 🤫' }
    ], opciones: [
      { t: '«Soy de El Encinal. Te paso mi número.»', tej: ['noche', 'dio'], fx: s => { s.m.noche = 'dio'; s.m.dato = true; }, hilo: 'Lobo_Real sabe de dónde eres y tiene tu número.',
        respuesta: [{ de: LOBO, texto: 'va 😎 ahorita te escribo' }, { de: LOBO, texto: 'y la foto?' }] },
      { t: '«¿Para qué quieres una foto mía?»', tej: ['noche', 'pregunta'], fx: s => { s.m.noche = 'pregunta'; },
        respuesta: [{ de: LOBO, texto: 'ya te dije, pa la credencial' }, { de: LOBO, texto: 'si no quieres no pasa nada… pero entonces no entras al clan' }] },
      { t: 'Tomar captura, bloquearlo y reportarlo.', yo: false, tej: ['noche', 'bloqueo'], fx: s => { s.m.noche = 'bloqueo'; s.m.captura = true; }, hilo: 'La captura tiene su nombre de jugador y lo que te pidió.' },
      { t: 'Dejar el celular e ir a la cocina con Yare.', yo: false, tej: ['noche', 'yare'], fx: s => { s.m.noche = 'yare'; s.m.conto = true; s.tejido.cocina = 'conto'; } }
    ], sig: s => s.m.noche === 'yare' ? 't14' : 't13' },
    t13: { tipo: 'elige', escena: 'cuarto', actores: [['tono', .42, { cel: true }]], tiempo: 12,
      texto: s => s.m.noche === 'bloqueo' ? 'Lo bloqueé. El cuarto se quedó en silencio. Desde la cocina se oye a Yare tecleando en la página de la abuela.'
        : '«Lobo_Real está escribiendo…» Desde la cocina se oye a Yare tecleando en la página de la abuela.',
      silencio: { tej: ['cocina', 'nada'], fx: s => { s.m.conto = false; }, dice: [[null, 'No hice nada. Me quedé viendo la pantalla hasta que se me cerraron los ojos.']] },
      opciones: s => [
        { t: 'Ir a la cocina y enseñarle todo a Yare.', tej: ['cocina', 'conto'], fx: s => { s.m.conto = true; }, hilo: 'Yare recordará esto.' },
        s.m.noche === 'bloqueo'
          ? { t: 'Quedártelo. Ya lo bloqueaste, ya pasó.', tej: ['cocina', 'nada'], fx: s => { s.m.conto = false; } }
          : { t: 'Mandarle la foto. Nada más es para el clan.', tej: ['cocina', 'foto'], fx: s => { s.m.conto = false; s.m.foto = true; }, hilo: 'Esa foto tiene el escudo de tu secundaria.' }
      ], sig: s => s.m.conto ? 't14' : 't17' },

    /* ----- Con Yare, en la cocina ----- */
    t14: { tipo: 'narra', escena: 'cocina', actores: [['tono', .3, { cel: true }], ['yare', .62]],
      texto: 'Yare estaba en la mesa de la cocina, contestando pedidos de la página de la abuela en su celular. Le enseñé el chat sin decir nada. Lo leyó dos veces.', sig: 't15' },
    t15: { tipo: 'dice', quien: 'yare', texto: s => `«No le digas a nadie, el clan es secreto.» Mira, Toño: cuando alguien que no conoces te pide un secreto, ese es justo el que hay que contar. Hiciste bien.${s.m.dato ? ' Ya tiene tu número, ni modo: lo bloqueamos aquí y en el WhatsApp, y mañana le decimos a la abuela.' : ''}`, sig: 't16' },
    t16: { tipo: 'app', marca: 'perfilTono', pila: ['perfil'],
      texto: 'Tu perfil de Cráter, en el celular. Yare se sienta a un lado, pero te deja a ti picarle.',
      indica: 'Toca cada renglón para cambiarlo. Lo que Toño piensa aparece aquí.',
      pantallas: {
        perfil: { titulo: 'Cráter · Mi perfil', tab: 'perfil', pensar: 'Nunca había visto esta parte. Pensé que nomás se veía mi nivel.', cuerpo: s => `<div class="ap-lista">
          ${filaJuego('nombre', '👤', 'Nombre que se ve', s.m.p_nombre ? 'TonoGamer' : 'Antonio Coronel')}
          ${filaJuego('lugar', '📍', 'Ubicación', s.m.p_lugar ? 'Oculta' : 'El Encinal, Tlax.')}
          ${filaJuego('chat', '💬', 'Quién me puede escribir', s.m.p_chat ? 'Solo amigos' : 'Todos')}
          ${filaJuego('foto', '🖼️', 'Foto de perfil', s.m.p_foto ? 'Un cometa' : 'Mi cara con la gorra')}</div>` }
      },
      acciones: {
        nombre: (s, est, api, b) => cambia(s, api, b, 'p_nombre', 'TonoGamer', 'Antonio Coronel', 'Ahora dice TonoGamer. Mi nombre completo no lo tiene por qué saber nadie del juego.', 'Que diga mi nombre. Total, nadie lo busca.'),
        lugar: (s, est, api, b) => cambia(s, api, b, 'p_lugar', 'Oculta', 'El Encinal, Tlax.', 'Oculta. Si alguien quiere saber de dónde soy, que me lo pregunte… y yo no le contesto.', 'El Encinal otra vez. En El Encinal somos como trescientos.'),
        chat: (s, est, api, b) => cambia(s, api, b, 'p_chat', 'Solo amigos', 'Todos', 'Solo amigos. Los del clan tendrían que mandarme solicitud, y yo decido.', 'Todos otra vez. Así cualquiera me escribe.'),
        foto: (s, est, api, b) => cambia(s, api, b, 'p_foto', 'Un cometa', 'Mi cara con la gorra', 'Puse un cometa. Se ve más chido que mi cara, la neta.', 'Mi cara otra vez.')
      },
      opciones: [{ t: 'Listo. Apagar el celular.', ir: 't17' }] },

    /* ----- El cuaderno de Toño ----- */
    t17: { tipo: 'diario', fecha: 'Sábado · tres semanas antes de la feria', firma: '— Toño (nivel 12)', parrafos: s => [
      'Hoy casi entro al clan de los Lobos. Bueno, eso creí.',
      `En la lluvia de meteoros junté ${s.m.gemasPartida || 0} gemas. ${(s.m.gemasPartida || 0) >= 150 ? 'Mi récord.' : 'No es mi récord.'} Lobo_Real estaba viendo la partida.`,
      ({ entro: s.m.cuenta === 'rocio' ? 'Puse mi contraseña en una página que no era del juego y me sacaron de mi cuenta. Rocío me ayudó a recuperarla. Perdí mis gemas pero no mi cuenta.' : 'Puse mi contraseña en una página que no era del juego y me sacaron de mi cuenta. Hice otra. No le dije a nadie.',
        rocio: 'Le enseñé la página a Rocío antes de escribir nada. Dice que nadie que te quiere regalar algo te pide tu contraseña.',
        cerro: 'Cerré la página sin escribir nada. Me dijeron bebé llorón. Me dio coraje, pero no tanto.' })[s.m.link] || '',
      ({ dio: 'En la noche le pasé mi número y le dije de dónde soy. Era para el clan.', pregunta: 'En la noche me pidió una foto con el uniforme. Le pregunté para qué. Me dijo que para la credencial.', bloqueo: 'En la noche lo bloqueé. Antes le tomé captura, por si acaso.', yare: 'En la noche me pidió mi número y una foto, y que no le dijera a nadie. Fui directo con Yare.' })[s.m.noche] || '',
      s.m.foto ? 'Le mandé la foto. No sé por qué siento feo si nomás es una foto.' : '',
      s.m.conto ? 'Yare dice que hice bien en contarle. Cambiamos mi perfil. Ahora soy un cometa.' : 'No le conté a nadie. El clan es secreto.'
    ].filter(Boolean), sig: 't18' },
    t18: { tipo: 'tejido', titulo: 'El tejido de Toño', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (en la historia principal)', filas: () => EXTRAS.tono.tejido, sueltos: s => [
      s.m.link === 'entro' && !s.m.recupero && 'Tu cuenta vieja se quedó con alguien más.',
      s.m.dato && 'Alguien que no conoces sabe de dónde eres y tiene tu número.',
      s.m.foto && 'Una foto tuya con el escudo de tu escuela está en el celular de un desconocido.',
      !s.m.conto && 'Nadie en tu casa sabe del «clan».'
    ].filter(Boolean), sig: 't18b' },
    /* ----- Tres semanas después (el martes de la historia principal) ----- */
    t18b: { tipo: 'avance', sup: 'Tres semanas después · martes, 21:40', efecto: 'vibra', lineas: [
      ['xGhost.mx', 'qué onda toño buen juego 🔥 de dónde eres?', 'chat'],
      [null, 'Otro nombre. El mismo fueguito.']
    ], sig: 't19' },
    t19: { tipo: 'fin',
      sup: 'Historia extra · Toño, nivel 12',
      titulo: s => s.m.conto ? (s.m.dato ? 'A tiempo' : 'Partida guardada') : s.m.noche === 'bloqueo' ? 'Bloqueado' : 'Modo secreto',
      texto: s => s.m.conto ? (s.m.dato
        ? 'Lobo_Real alcanzó a saber de dónde eres y tu número, pero no se quedó con el secreto: lo bloquearon juntos y mañana la abuela va a saber. Lo que se cuenta a tiempo pesa menos.'
        : 'Le contaste a tu hermana antes de que el «clan» supiera dónde vives. La capa de cometa sigue costando 800 gemas. Las vas a juntar tú.')
        : s.m.noche === 'bloqueo' ? 'Lo bloqueaste sin que nadie te lo dijera. La captura se quedó en tu celular, y nadie más sabe que el «clan» existe. ¿Y si le escribe a otro niño de El Encinal?'
        : 'Guardaste el secreto que te pidieron guardar. Lobo_Real sigue en el clan, y el clan sigue buscando gente.' }
  };
  function filaJuego(id, icono, titulo, valor) { return `<button class="ap-fila" data-a="${id}"><span class="ap-av">${icono}</span><span><b>${titulo}</b><small>${valor}</small></span></button>`; }
  /* cambia un ajuste del perfil (va y viene) y escribe el valor nuevo en el renglón */
  function cambia(s, api, b, marca, si, no, pensarSi, pensarNo) {
    s.m[marca] = !s.m[marca];
    const sm = b.querySelector('small'); if (sm) sm.textContent = s.m[marca] ? si : no;
    api.pensar('a:' + marca + s.m[marca], s.m[marca] ? pensarSi : pensarNo);
  }
  const tejido = [
    { clave: 'lobo', titulo: 'En el ciber · La capa de cometa', opciones: [['acepta', '¿Qué hago?'], ['pregunta', 'Dijiste tu edad'], ['no', 'No, gracias']] },
    { clave: 'link', titulo: 'En el ciber · La página', opciones: [['entro', 'Escribiste la contraseña'], ['rocio', 'Le hablaste a Rocío'], ['cerro', 'La cerraste']] },
    { clave: 'cuenta', titulo: 'En el ciber · Tu cuenta', opciones: [['rocio', 'Pediste ayuda'], ['calla', 'Hiciste otra']] },
    { clave: 'noche', titulo: 'En la noche · El clan', opciones: [['dio', 'Diste tu número'], ['pregunta', '¿Para qué?'], ['bloqueo', 'Captura y bloqueo'], ['yare', 'Fuiste con Yare']] },
    { clave: 'cocina', titulo: 'En la noche · La cocina', opciones: [['conto', 'Le contaste a Yare'], ['foto', 'Mandaste la foto'], ['nada', 'Nada']] }
  ];
  return {
    id: 'tono', extra: true, prota: 'tono', clave: 'hilorojo:extra:tono', escenaPortada: 'cuarto',
    titulo: 'Toño, nivel 12', sub: 'Tres semanas antes, en el ciber y en su cuarto.',
    nota: 'Una historia corta del mismo mundo, unos 10 minutos. Tu avance aquí se guarda aparte.',
    inicio: 't00', nodos, tejido,
    finales: ['A tiempo', 'Partida guardada', 'Bloqueado', 'Modo secreto'] // para la galería de la libreta
  };
})();
