/* Historia extra · «Mari, ese martes». El mismo martes del capítulo 2, desde el otro lado: Mari se entera del
   sticker, cruza el patio sabiendo que todos lo vieron y decide (o no) a quién contarle. Cuadra con la historia
   principal: Mari no está en el grupo de 3°B, en el recreo se sienta en la jardinera y Yare llega a sentarse con ella.
   Mecánicas: un adelanto; bordar en la combi mientras el celular vibra (minijuegos.js), chat, caminata con Mari, su
   celular (privacidad y capturas) y una decisión con tiempo en la noche. Al final, la tía Elena la invita a la feria. */
EXTRAS.mari = (() => {
  const { STICKER_MARI } = CAPITULO2.util;
  const evidencia = (s) => (s.m.capturas || 0) > 0;
  const nodos = {
    /* ----- Adelanto: en la combi ----- */
    x00: { tipo: 'avance', sup: 'Martes · 7:50 de la mañana · en la combi', efecto: 'vibra', lineas: [
      [null, 'Cruz, cruz, vuelta. Cruz, cruz, vuelta.'],
      [null, 'El celular vibra en la bolsa del suéter. Una vez. Otra. Otra.']
    ], sig: 'x0' },
    x0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Mari, ese martes', sub: 'Las Ánimas · 5:40 de la mañana', sig: 'x1' },
    x1: { tipo: 'narra', escena: 'animas', actores: [['mari', .32], ['tia', .66, { voltea: true }]],
      texto: 'En Las Ánimas el gallo de los Ramírez canta antes que cualquier alarma. Me dormí a las dos: mi tía y yo terminamos once servilleteros para la feria del sábado.', sig: 'x2' },
    x2: { tipo: 'dice', quien: 'tia', texto: 'Llévate tu taco, mija. Y no te vayas a dormir en el salón como ayer, que luego te regañan.', sig: 'x3' },
    x3: { tipo: 'narra', texto: '«Como ayer.» Ayer me dormí en la clase de química, con la cara en el suéter. Nadie me despertó. Pensé que era un favor.', sig: 'x4' },
    x4: { tipo: 'narra', escena: 'combi', actores: [], texto: 'En la combi nadie habla. Saqué el bastidor que traigo en la mochila: cuando bordo, cuento las puntadas, y contar es lo único que me calma.', sig: 'x4j' },
    /* Bordar al ritmo (minijuegos.js) mientras el celular vibra cada vez más: se puede seguir bordando… hasta que ya no */
    x4j: { tipo: 'juego', juego: 'puntadas', desde: 3, verDesde: 2, verTexto: 'Ver el celular', notifs: [
      { de: 'Dulce', texto: 'Mari ¿ya viste esto? 😟' },
      { de: 'Dulce', texto: 'Sticker' },
      { de: 'Dulce', texto: 'lo están pasando en el de 3°A' },
      { de: 'Dulce', texto: 'Mari?' },
      { de: 'Dulce', texto: 'perdón, pero si fuera yo querría saber' }
    ], sig: 'x5' },

    /* ----- Dulce le manda lo que circula ----- */
    x5: { tipo: 'tel', chat: 'Dulce', sub: 'en línea', avatar: 'D', hora: '7:52', mensajes: [
      { de: 'Dulce', texto: 'Mari ¿ya viste esto? 😟' },
      { de: 'Dulce', img: STICKER_MARI },
      { de: 'Dulce', texto: 'lo están pasando en el de 3°A. dicen que lo hizo alguien de tu salón' }
    ], opciones: [
      { t: '«¿Me puedes mandar todo lo que veas? Con la hora.»', tej: ['dulce', 'pruebas'], fx: s => { s.m.dulce = 'pruebas'; s.m.capturas = 2; }, hilo: 'Dulce guardará lo que vea.',
        respuesta: [{ de: 'Dulce', texto: 'va. ya te mandé dos capturas, del grupo y de quién lo mandó primero' }, { de: 'Dulce', texto: 'no le hagas caso a esos menso' }] },
      { t: '«¿Quién tomó la foto?»', tej: ['dulce', 'quien'], fx: s => { s.m.dulce = 'quien'; },
        respuesta: [{ de: 'Dulce', texto: 'no sé. alguien de tu salón, ayer en química' }, { de: 'Dulce', texto: 'si quieres le pregunto a Kari' }] },
      { t: '«Ya no me mandes nada.»', tej: ['dulce', 'nada'], fx: s => { s.m.dulce = 'nada'; },
        respuesta: [{ de: 'Dulce', texto: 'ok perdón 😔' }] },
      { t: 'Dejarlo en visto y guardar el celular.', yo: false, tej: ['dulce', 'visto'], fx: s => { s.m.dulce = 'visto'; } }
    ], sig: 'x6' },
    x6: { tipo: 'narra', escena: 'prepa', actores: [['mari', .5, { cel: true }]],
      texto: s => s.m.dulce === 'pruebas' ? 'Me llegaron las capturas antes que la combi a la prepa. Las guardé en una carpeta que se llama «Escuela». No sé para qué. Bueno, sí sé.'
        : s.m.dulce === 'nada' ? 'Apagué los datos. Fue como cerrar los ojos en una película de miedo: la película sigue.'
        : 'Bajé de la combi con el celular apretado en la mano, como si alguien me lo fuera a quitar.', sig: 'x7' },

    /* ----- El recreo, del otro lado ----- */
    x7: { tipo: 'caminar', mundo: 'patio', jugador: 'mari', musica: null, intro: 'Recreo. Siento que todos me ven. A lo mejor es cierto.',
      puntos: [
        { x: 640, mira: s => s.m.dulce === 'pruebas' ? 'El tablero de avisos. Hay un papelito nuevo: «¿Te está pasando algo? Buzón de Orientación, maestra Lucía, aula 8». Lo leí dos veces.' : 'El tablero de avisos: el concurso de ofrendas, un perro perdido y un papelito: «¿Te está pasando algo? Orientación, aula 8».',
          etiqueta: 'Mirar el tablero', alto: 300, objeto: 'tablero' },
        { x: 900, figuras: [['lupita', -80, { color: '#4A3659', escala: .95 }], ['rocio', 5, { color: '#4A3659', voltea: true, cel: true }], ['iker', 90, { color: '#4A3659', voltea: true, escala: .97 }]],
          ambiente: ['¿Ya viste el sticker?', 'Ahí viene, ahí viene', 'Jajaja ronca bien feo', 'Shhh, que te oye'],
          interaccion: { etiqueta: 'Decir algo', texto: 'Tres de 3°A se pasan un celular. Cuando paso, lo esconden. Muy tarde.', opciones: [
            { t: '«¿Me lo pueden borrar, por favor?»', tej: ['patio', 'pidio'], fx: s => { s.m.patio = 'pidio'; }, tras: [[1, 'baja']],
              dice: [['Una de 3°A', 'Ay, no es para tanto. Pero va, ya lo borré.'], [null, 'Lo borró de su celular. Del de los demás, no.']] },
            { t: 'Tomarle foto a la pantalla, con la hora.', tej: ['patio', 'foto'], fx: s => { s.m.patio = 'foto'; s.m.capturas = (s.m.capturas || 0) + 1; }, hilo: 'Esa foto tiene fecha y hora.',
              dice: [['Uno de 3°A', '¿Qué haces? ¿Nos vas a acusar o qué?'], [null, 'No contesté. Me temblaban las manos, pero la foto salió bien.']] },
            { t: 'Pasar de largo, como si no hubiera visto.', tej: ['patio', 'paso'], fx: s => { s.m.patio = 'paso'; },
              dice: [[null, 'Pasé de largo. Atrás de mí, alguien hizo un ronquido de mentiras. Se rieron.']] }
          ] } },
        { x: 1500, figuras: [['lupita', -45, { color: '#4A3659', voltea: true, cel: true }], ['rocio', 45, { color: '#4A3659', escala: .97 }]], ambiente: ['Ni se defiende', 'Pobre, ¿no?', '¿Pobre? Jajaja'], oido: 420 },
        { x: 2100, mira: 'El bebedero. El agua sale tibia, como siempre. Me lavé la cara para que no se notara nada.', etiqueta: 'Mirar el bebedero', alto: 150, objeto: 'bebedero' },
        { x: 3990, radio: 220, interaccion: { etiqueta: 'Sentarte en la jardinera', fin: true } }
      ], sig: 'x7b' },
    /* como en la historia principal: Yare siempre llega a sentarse. Lo que cambia es cuánto le dice Mari */
    x7b: { tipo: 'narra', escena: 'jardinera', actores: [['yare', .4, { pose: 'sentada', abs: 690 }], ['mari', .6, { pose: 'sentada', abs: 900 }]],
      texto: 'Me senté en la orilla de la jardinera del fondo, donde nunca hay nadie. Yaretzi, la de El Encinal, se sentó a un lado con su torta, sin preguntar. Casi no hemos hablado nunca.', sig: 'x7c' },
    x7c: { tipo: 'elige', texto: 'Yaretzi no dice nada. Come. Espera.', opciones: [
      { t: '«¿Tú también lo viste?»', tej: ['jardinera', 'si'], fx: s => { s.m.yare = true; }, hilo: 'Yaretzi recordará esto.', dice: [['yare', 'Sí. No está bien, ¿eh? No es tu culpa.'], ['mari', 'Ya sé que no es mi culpa. Igual da vergüenza.'], ['yare', 'Pásame tu número. Por si necesitas algo.']] },
      { t: 'Quedarte callada hasta que suene el timbre.', tej: ['jardinera', 'callada'], fx: s => { s.m.yare = false; }, dice: [[null, 'No le dije nada. Ella tampoco. Cuando sonó el timbre, me dejó la mitad de su torta en la orilla.']] }
    ], sig: 'x8' },

    /* ----- 15:20, ya en la combi de regreso ----- */
    x8: { tipo: 'narra', escena: 'combi:atardecer', actores: [], texto: s => s.m.yare
      ? 'En la tarde, en la combi, me llegó un mensaje de Yaretzi. Le di mi número en la jardinera, casi sin pensarlo.'
      : 'En la tarde, en la combi, me llegó un mensaje de un número que no tenía guardado.', sig: 'x9' },
    x9: { tipo: 'tel', chat: s => s.m.yare ? 'Yaretzi' : '+52 246 155 2081', sub: 'en línea', avatar: s => s.m.yare ? 'Y' : '?', hora: '15:24', mensajes: s => s.m.yare
      ? [{ de: 'Yaretzi', texto: 'Hola, soy Yare 👋 Lo subieron al grupo de 3°B hace rato. Tomé capturas por si las necesitas.' }, { de: 'Yaretzi', texto: 'Mañana en la mañana podemos ir con la maestra Lucía. Si quieres. Yo te acompaño.' }]
      : [{ de: '+52 246 155 2081', texto: 'jajaja ya eres famosa 😴😴' }, { de: '+52 246 155 2081', img: STICKER_MARI }],
    opciones: s => s.m.yare ? [
      { t: '«Mándamelas, porfa. Y sí, vamos.»', tej: ['tarde', 'acepta'], fx: s => { s.m.capturas = (s.m.capturas || 0) + 3; s.m.acompana = true; }, respuesta: [{ de: 'Yaretzi', texto: 'Ya te las mandé. Mañana a las 7:10 en la puerta 🧵' }] },
      { t: '«Gracias. Lo pienso.»', tej: ['tarde', 'piensa'], fx: s => { s.m.capturas = (s.m.capturas || 0) + 3; }, respuesta: [{ de: 'Yaretzi', texto: 'Va. Te las mando de todos modos, para que las tengas.' }] }
    ] : [
      { t: 'Tomar captura y bloquear el número.', yo: false, tej: ['tarde', 'bloqueo'], fx: s => { s.m.capturas = (s.m.capturas || 0) + 1; s.m.bloqueo = true; }, hilo: 'La captura tiene el número completo.' },
      { t: '«¿Quién eres?»', tej: ['tarde', 'pregunta'], fx: s => { s.m.pregunta = true; }, respuesta: [{ de: '+52 246 155 2081', texto: 'tu fan #1 💀' }, { de: '+52 246 155 2081', texto: 'ya duérmete jajaja' }] },
      { t: 'Borrar el chat para no verlo.', yo: false, tej: ['tarde', 'borro'], fx: s => { s.m.borro = true; }, hilo: 'El chat ya no está. El número tampoco.' }
    ], sig: 'x10' },

    /* ----- En la noche: su celular ----- */
    x10: { tipo: 'narra', escena: 'animas:noche', actores: [['mari', .3, { cel: true }], ['tia', .72, { voltea: true }]],
      texto: 'En la noche mi tía bordaba con la tele prendida. Yo hacía como que hacía la tarea. En realidad estaba viendo mi celular, otra vez.', sig: 'x11' },
    x11: { tipo: 'app', marca: 'vioMari', pila: ['inicio'],
      texto: 'Tu celular. Antes de dormir, revisas qué puede ver la gente de ti… y qué tienes guardado.',
      indica: 'Puedes moverte por el celular: los ajustes, tus fotos y tus chats. Lo que Mari piensa aparece aquí.',
      tabs: [['inicio', '⚙️ Ajustes'], ['fotos', '🖼️ Fotos']],
      pantallas: {
        inicio: { titulo: 'Ajustes · Privacidad', tab: 'inicio', pensar: 'Nunca había entrado aquí. Todo dice «Todos».', cuerpo: s => `<div class="ap-lista">
          ${filaAjuste('foto', 'Foto de perfil', s.m.foto || 'Todos')}${filaAjuste('grupos', 'Quién puede agregarme a grupos', s.m.grupos || 'Todos')}${filaAjuste('estados', 'Estados', s.m.estados || 'Mis contactos')}
          <button class="ap-fila" data-ir="bloqueados"><span class="ap-av">⛔</span><span><b>Bloqueados</b><small>${s.m.bloqueo ? '1 contacto' : 'Ninguno'}</small></span></button></div>` },
        foto: { titulo: 'Foto de perfil', tab: 'inicio', pensar: 'Mi foto de perfil es con mi tía en la feria del año pasado. Cualquiera con mi número la puede ver.', cuerpo: s => opcionesAjuste('foto', s.m.foto || 'Todos', ['Todos', 'Mis contactos', 'Nadie']) },
        grupos: { titulo: 'Quién puede agregarme a grupos', tab: 'inicio', pensar: 'Si me meten a un grupo, ven mi número y mi foto. Y me ven a mí viendo.', cuerpo: s => opcionesAjuste('grupos', s.m.grupos || 'Todos', ['Todos', 'Mis contactos']) },
        estados: { titulo: 'Estados', tab: 'inicio', pensar: 'Subí un estado de los servilleteros. Me da miedo que hasta eso lo usen.', cuerpo: s => opcionesAjuste('estados', s.m.estados || 'Mis contactos', ['Mis contactos', 'Solo compartir con…']) },
        bloqueados: { titulo: 'Bloqueados', tab: 'inicio', cuerpo: s => `<div class="ap-articulo">${s.m.bloqueo ? '+52 246 155 2081 · bloqueado hoy 15:26' : 'No has bloqueado a nadie.'}</div>` },
        fotos: { titulo: 'Fotos · Escuela', tab: 'fotos', recordar: true, pensar: s => evidencia(s) ? `${s.m.capturas} capturas. Con hora, con nombres. Si alguien me pregunta qué pasó, no tengo que acordarme: está aquí.` : 'No tengo ninguna captura. Si alguien me pregunta qué pasó, solo tengo lo que me acuerdo.',
          cuerpo: s => evidencia(s) ? `<div class="ap-fotos">${Array.from({ length: Math.min(6, s.m.capturas) }, (_, i) => `<button class="ap-captura" data-p="cap${i % 3}"><i></i><i class="d"></i><i class="st"></i><i></i><span>${['7:58', '10:41', '15:22', '15:23', '15:24', '15:26'][i]}</span></button>`).join('')}</div>` : '<div class="ap-articulo">La carpeta «Escuela» está vacía.</div>' }
      },
      piezas: {
        cap0: 'La primera captura, la que mandó Dulce. Se ve quién la subió al grupo de 3°A.',
        cap1: 'La del recreo. Se ve el celular de la de 3°A con mi cara.',
        cap2: 'Las del grupo de 3°B. «Nuevo sticker oficial del salón.» Treinta y ocho personas.'
      },
      acciones: {
        /* cada opción tiene su propio pensamiento: «Nadie» no es lo mismo que «Mis contactos» */
        foto: (s, est, api, b) => { const v = b.dataset.valor; s.m.foto = v; api.pensar('a:foto' + v, {
          Todos: 'Así se queda. Cualquiera con mi número la sigue viendo.',
          'Mis contactos': 'Listo. Ahora mi foto solo la ve la gente que yo tengo guardada.',
          Nadie: 'Ya nadie ve mi foto. Ni mi tía, ni Dulce. Un círculo gris, como si no estuviera. Por ahora prefiero eso.' }[v]); api.atras(); },
        grupos: (s, est, api, b) => { const v = b.dataset.valor; s.m.grupos = v; api.pensar('a:grupos' + v, v === 'Todos'
          ? 'Así se queda. Cualquiera que tenga mi número me puede meter a cualquier grupo.'
          : 'Ya solo me meten a un grupo quienes tengo guardados. Los demás tendrían que mandarme una invitación, y yo decido.'); api.atras(); },
        estados: (s, est, api, b) => { const v = b.dataset.valor; s.m.estados = v; api.pensar('a:estados' + v, v === 'Mis contactos'
          ? 'Que los vean mis contactos, como siempre. Aunque ahí también está gente del salón.'
          : 'Ya. Mis estados, solo para las personas que yo escoja.'); api.atras(); }
      },
      opciones: [{ t: 'Dejar el celular y apagar la luz.', ir: 'x12' }] },

    /* ----- La decisión de la noche ----- */
    x12: { tipo: 'elige', escena: 'animas:noche', actores: [['mari', .3], ['tia', .72, { voltea: true }]], tiempo: 12,
      texto: 'Mi tía apagó la tele. «¿Todo bien en la escuela, mija?» Tengo unos segundos para contestar antes de que se meta a dormir.',
      silencio: { tej: ['noche', 'calla'], fx: s => { s.m.conto = 'nadie'; }, dice: [['tia', 'Bueno. Descansa, mija.'], [null, 'Se fue a dormir. Yo me quedé viendo el techo hasta que se hizo de día.']] },
      opciones: s => [
        { t: '«No, tía. Me tomaron una foto dormida y la están pasando.»', tej: ['noche', 'tia'], fx: s => { s.m.conto = 'tia'; }, dice: [['tia', '¿Cómo que te tomaron una foto? ¿Quién?'], ['mari', 'No sé bien. Pero la tengo. Todo.'], ['tia', 'Ven acá.']] },
        s.m.acompana && { t: '«Sí. Mañana voy con Yaretzi a Orientación, temprano.»', tej: ['noche', 'yare'], fx: s => { s.m.conto = 'yare'; }, dice: [['tia', '¿A Orientación? ¿Pues qué pasó?'], ['mari', 'Mañana te cuento. Te lo prometo.']] },
        { t: '«Todo bien.»', tej: ['noche', 'calla'], fx: s => { s.m.conto = 'nadie'; }, dice: [['tia', 'Bueno. Descansa, mija.'], [null, 'Se fue a dormir. Yo me quedé viendo el techo hasta que se hizo de día.']] }
      ].filter(Boolean),
      sig: s => s.m.conto === 'nadie' ? 'x16' : s.m.conto === 'tia' ? 'x13' : 'x14' },

    /* ----- Le cuenta a su tía ----- */
    x13: { tipo: 'dice', quien: 'tia', texto: s => evidencia(s)
      ? 'A ver, enséñame. …No, mija. Esto no es broma. Tú no hiciste nada malo: el que toma una foto así y la reparte es el que está mal. Mañana voy contigo a la escuela, y no me voy a ir hasta que nos atiendan.'
      : '¿Y no tienes cómo enseñarme? …Bueno. Tú no hiciste nada malo, ¿me oyes? Mañana voy contigo a la escuela. Aunque sea tu palabra, mija, tu palabra cuenta.', sig: 'x14' },

    /* ----- Orientación, el miércoles ----- */
    x14: { tipo: 'narra', escena: 'orientacion', actores: s => [['mari', .32], s.m.conto === 'yare' ? ['yare', .2] : ['tia', .2], ['lucia', .72, { voltea: true }]],
      texto: s => s.m.conto === 'yare' ? 'El miércoles a las 7:10, Yaretzi ya estaba en la puerta. Entramos juntas a la oficina de la maestra Lucía. Olía a café de olla.'
        : 'El miércoles mi tía pidió permiso en el trabajo. Llegamos antes que la maestra Lucía y la esperamos en la banca del pasillo, sin hablar.', sig: 'x15' },
    x15: { tipo: 'dice', quien: 'lucia', texto: s => evidencia(s)
      ? 'Con esto puedo hablar hoy mismo con el grupo y con las familias de quien lo subió y de quien lo reenvió. Nadie va a decir que fuiste tú quien vino. Y si lo vuelven a hacer, ya hay un antecedente.'
      : 'Te creo. Pero sin capturas no puedo hacer mucho más que hablar en general con el grupo. Si vuelve a pasar, guarda todo: hora, quién lo mandó, en qué grupo. Eso no es acusar: es cuidarte.', sig: 'x17' },

    /* ----- Nadie supo ----- */
    x16: { tipo: 'narra', escena: 'animas:dia', actores: [['mari', .36]], texto: 'El miércoles no fui a la escuela. Le dije a mi tía que me dolía el estómago, y no era mentira. El jueves alguien abrió una cuenta con mi nombre y mi foto de perfil.', sig: 'x17' },

    /* ----- La libreta de Mari ----- */
    x17: { tipo: 'diario', fecha: 'Martes (y un poco del miércoles)', firma: '— M.', parrafos: s => [
      'Ayer me dormí en química y hoy medio salón tiene mi cara en el celular. No hice nada. Eso es lo que más coraje me da: no hice nada y aun así.',
      s.m.vioCel === false && (s.m.aguanto || 0) > 2 ? `En la combi seguí bordando aunque el celular no paraba. ${s.m.bordo} puntadas, cruz, cruz, vuelta. No sirvió de mucho, pero algo sirvió.` : s.m.bordo ? `En la combi alcancé a dar ${s.m.bordo} puntadas antes de ver el celular.` : '',
      ({ pruebas: 'Dulce me mandó todo con la hora. No le pedí que lo hiciera por chismosa: le pedí que lo hiciera por mí.', quien: 'Le pregunté a Dulce quién la tomó. Todavía no sé. A lo mejor no importa tanto quién, sino que ya nadie la vuelva a pasar.', nada: 'Le dije a Dulce que ya no me mandara nada. Fue como taparme los oídos.', visto: 'A Dulce la dejé en visto. Mañana le pido perdón.' })[s.m.dulce] || '',
      s.m.yare ? 'Yaretzi se sentó conmigo en la jardinera. No dijo nada importante. Bueno, sí: que no era mi culpa.' : 'Yaretzi se sentó conmigo en la jardinera. No le dije nada. Me dejó media torta.',
      (() => { const c = [s.m.foto && s.m.foto !== 'Todos' && 'quién puede ver mi foto', s.m.grupos && s.m.grupos !== 'Todos' && 'quién me puede meter a grupos', s.m.estados && s.m.estados !== 'Mis contactos' && 'quién ve mis estados'].filter(Boolean);
        return c.length ? `Cambié ${c.length > 1 ? c.slice(0, -1).join(', ') + ' y ' + c[c.length - 1] : c[0]}. No arregla lo de hoy, pero sí lo de mañana.` : ''; })(),
      ({ tia: 'Se lo conté a mi tía. Se enojó, pero no conmigo.', yare: 'Fui a Orientación con Yaretzi. Le prometí a mi tía que hoy le cuento.', nadie: 'No le conté a nadie. Pensé que si no lo decía, iba a dejar de existir.' })[s.m.conto] || ''
    ], sig: 'x18' },
    x18: { tipo: 'tejido', titulo: 'El tejido de Mari', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (en la historia principal)', filas: () => EXTRAS.mari.tejido, sueltos: s => [
      !evidencia(s) && 'No guardaste ninguna captura: lo que pasó solo vive en tu memoria.',
      s.m.conto === 'nadie' && 'Nadie de tu familia ni de la escuela supo lo que pasaba.',
      s.m.borro && 'Borraste el chat del número que se burló: ya no hay cómo saber quién era.'
    ].filter(Boolean), sig: 'x18b' },
    /* ----- Esa semana (la tía Elena pone su puesto el sábado de la historia principal) ----- */
    x18b: { tipo: 'avance', sup: 'Esa misma semana · Las Ánimas', lineas: [
      ['tia', 'El sábado llevo los servilleteros a la feria de Tepetlán, mija. Me apartaron lugar junto a las de El Encinal. ¿Vienes?'],
      [null, 'Todavía no le contesto.']
    ], sig: 'x19' },
    x19: { tipo: 'fin',
      sup: 'Historia extra · Mari, ese martes',
      titulo: s => s.m.conto === 'nadie' ? 'Lo que no se dijo' : !evidencia(s) ? 'Tu palabra cuenta' : s.m.conto === 'yare' ? 'Juntas' : 'Alguien escuchó',
      texto: s => s.m.conto === 'nadie' ? 'Lo que no se dice no desaparece: se queda esperando. En la historia principal, el jueves, alguien usa tu nombre. Esta vez, tú ya sabes lo que está pasando del otro lado.'
        : !evidencia(s) ? 'Contaste lo que pasó, aunque no tenías cómo enseñarlo. Te creyeron. La próxima vez vas a guardar todo, por ti.'
        : s.m.conto === 'yare' ? 'Fuiste con alguien que llegó a sentarse contigo cuando nadie más lo hizo. Con las capturas, la maestra Lucía pudo actuar ese mismo día.'
        : 'Tu tía y la maestra Lucía vieron lo mismo que tú: no fue una broma. Ese mismo día se habló con el grupo, y nadie supo que fuiste tú quien fue.' }
  };
  /* filas de ajustes del celular de Mari */
  function filaAjuste(id, titulo, valor) { return `<button class="ap-fila" data-ir="${id}"><span class="ap-av">🔒</span><span><b>${titulo}</b><small>${valor}</small></span></button>`; }
  function opcionesAjuste(id, actual, valores) { return `<div class="ap-lista">${valores.map(v => `<button class="ap-fila" data-a="${id}" data-valor="${v}"><span class="ap-av">${v === actual ? '●' : '○'}</span><span><b>${v}</b></span></button>`).join('')}</div><button class="ap-btn sec" data-atras>Volver</button>`; }

  const tejido = [
    { clave: 'dulce', titulo: 'En la combi · Lo que mandó Dulce', opciones: [['pruebas', 'Pediste todo'], ['quien', '¿Quién fue?'], ['nada', 'Ya no'], ['visto', 'En visto']] },
    { clave: 'patio', titulo: 'Recreo · El celular de 3°A', opciones: [['pidio', 'Pediste que lo borraran'], ['foto', 'Le tomaste foto'], ['paso', 'Pasaste de largo']] },
    { clave: 'jardinera', titulo: 'Recreo · La jardinera', opciones: [['si', 'Le hablaste'], ['callada', 'Callada']] },
    { clave: 'tarde', titulo: 'En la tarde · El mensaje', opciones: [['acepta', 'Aceptaste ir'], ['piensa', 'Lo pensaste'], ['bloqueo', 'Captura y bloqueo'], ['pregunta', '¿Quién eres?'], ['borro', 'Lo borraste']] },
    { clave: 'noche', titulo: 'En la noche · Tu tía', opciones: [['tia', 'Le contaste'], ['yare', 'Irás con Yaretzi'], ['calla', 'Nada']] }
  ];

  return {
    id: 'mari', extra: true, prota: 'mari', clave: 'hilorojo:extra:mari', escenaPortada: 'jardinera',
    titulo: 'Mari, ese martes', sub: 'El mismo martes, desde la jardinera del fondo.',
    nota: 'Una historia corta del mismo mundo, unos 10 minutos. Tu avance aquí se guarda aparte.',
    inicio: 'x00', nodos, tejido,
    finales: ['Lo que no se dijo', 'Tu palabra cuenta', 'Juntas', 'Alguien escuchó'] // para la galería de la libreta
  };
})();
