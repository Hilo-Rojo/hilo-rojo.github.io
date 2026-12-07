/* Historia extra · «Chela y la llamada». Septiembre, un mes antes de la feria (antes de la historia principal): en el
   taller de la cooperativa, a la abuela Chela le llama «su nieto» desde un número nuevo, metido en un problema.
   Mecánicas: un adelanto; la llamada en vivo (minijuegos.js: el timbre, la voz, Tere a un lado y un botón para colgar
   en cualquier momento), la tienda de don Chuy, su celular (recientes y contactos) y qué hace con lo que le pasó. Al
   final, un mes después, «Toño» le escribe desde su propio WhatsApp (la madrugada del miércoles de la historia principal). Una pregunta que solo el nieto de verdad sabe contestar: el burro del abuelo. */
EXTRAS.chela = (() => {
  const VOZ = 'voz';
  const nodos = {
    /* ----- Adelanto: a media llamada ----- */
    a00: { tipo: 'avance', sup: 'Jueves · 10:44 de la mañana', efecto: 'timbre', lineas: [
      [VOZ, 'Si no pago la multa ahorita, me llevan. Y por favor no le digas a mi mamá.'],
      [null, 'Cuatro mil quinientos pesos. Lo que juntamos todo el año para los hilos de la feria.']
    ], sig: 'a0' },
    a0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Chela y la llamada', sub: 'El Encinal · septiembre, un mes antes de la feria', sig: 'a1' },
    a1: { tipo: 'narra', escena: 'taller', actores: [['abuela', .4, { pose: 'sentada', abs: 640 }], ['tere', .62, { pose: 'sentada', abs: 900 }]],
      texto: 'Los jueves nos juntamos en el taller a bordar para la feria. Tere trae el café y yo los chismes, dice ella. Ese jueves sonó el celular que me regaló Lupita, el de las letras grandotas. Un número que no conocía.', sig: 'a2' },

    /* ----- La llamada, en vivo (minijuegos.js): contestar, la voz, Tere a un lado, colgar cuando quieras ----- */
    a2: { tipo: 'juego', juego: 'llamada', prota: 'abuela', numero: '55 4180 2297', donde: 'Ciudad de México',
      intro: { sup: 'Chela · jueves, 10:41', titulo: 'Una llamada', boton: 'Tomar el celular',
        texto: 'Vas a oír la llamada como la oyó Chela, sin pausa. Las respuestas tienen poco tiempo; el botón rojo cuelga cuando quieras.' },
      pasos: [
      { timbre: true, max: 3, alRechazar: (s, v) => { s.m.rechazos = v; }, obliga: ['tere', 'Contéstale, Chela, a ver qué quiere. Ya van tres.'] },
      { voz: '¿Bueno? ¿Abuelita? ¿A poco no sabes quién te habla?' },
      { elige: { tiempo: 9,
        opciones: [
          { t: '«¿Beto? ¿Eres tú, mijo?»', yo: true, tej: ['nombre', 'dio'], fx: s => { s.m.nombre = 'dio'; }, pasos: [{ voz: '¡Sí, abue! Soy Beto. Cambié de número, por eso no me tenías.' }] },
          { t: '«No sé. ¿Quién habla?»', yo: true, tej: ['nombre', 'pregunta'], fx: s => { s.m.nombre = 'pregunta'; }, pasos: [{ voz: 'Tu nieto, abue. El de Monterrey. El que te quiere más.' }] }
        ],
        silencio: { tej: ['nombre', 'calla'], fx: s => { s.m.nombre = 'calla'; }, pasos: [{ voz: 'Tu nieto, abue. El que vive lejos. ¿Ya no me reconoces?' }] },
        colgar: { tej: ['nombre', 'colgo'], fx: s => { s.m.nombre = 'colgo'; }, pasos: [
          { piensa: 'Colgué. No conozco ese número.' },
          { timbre: true, max: 1, obliga: ['tere', 'Ya volvió a sonar. Contéstale, a ver qué quiere.'] },
          { voz: 'Abue, no me cuelgues, soy yo, tu nieto. El de Monterrey.' }] } } },
      { lado: ['tere', '¿Quién es, Chela?'] },
      { voz: 'Me agarraron en un retén con la camioneta de un amigo. Dicen que es robada y no es cierto.' },
      { fondo: 'Una voz de hombre, lejos: «¡Ya, joven, que no tengo su tiempo!»' },
      { voz: 'Si no pago la multa ahorita, me llevan. Son cuatro mil quinientos. Y por favor no le digas a mi mamá, se va a morir del coraje.' },
      { lado: ['tere', 'Ponlo en altavoz, Chela. ¿Qué te está diciendo?'] },
      { elige: { tiempo: 12,
        opciones: [
          { t: '«Ahorita voy a la tienda a depositar, mijo.»', yo: true, tej: ['decide', 'deposita'], fx: s => { s.m.decide = 'deposita'; }, termina: true,
            pasos: [{ voz: 'Gracias, abue. No me cuelgues, ¿eh? Vete así, con el teléfono.' }] },
          { t: '«Te marco ahorita al número que tengo guardado.»', yo: true, tej: ['decide', 'marca'], fx: s => { s.m.decide = 'marca'; }, termina: true,
            pasos: [{ voz: '¡No, abue! Ese celular me lo quitaron, por eso te hablo de este… ¡Apúrate, porfa!' }, { piensa: 'Y colgó él.' }] },
          { t: '«A ver, mijo: ¿cómo se llamaba el burro de tu abuelo?»', yo: true, tej: ['decide', 'prueba'], fx: s => { s.m.decide = 'prueba'; }, termina: true,
            pasos: [{ voz: '¿El burro? Ay, abue… pues el burro, ¿no? No me acuerdo, estoy muy nervioso.' }, { piensa: 'Beto le puso nombre a ese burro cuando tenía seis años. Canelo. Beto no se olvidaría de Canelo ni nervioso.' }] }
        ],
        silencio: { tej: ['decide', 'tere'], fx: s => { s.m.decide = 'tere'; }, termina: true, pasos: [{ lado: ['tere', 'Dame eso, Chela.'] }, { piensa: 'Me quedé callada. Tere me quitó el teléfono de la mano y colgó.' }] },
        colgar: { tej: ['decide', 'cuelga'], fx: s => { s.m.decide = 'cuelga'; }, termina: true, pasos: [{ piensa: 'Colgué. Me temblaban las manos.' }] } } }
    ], sig: s => s.m.decide === 'deposita' ? 'a6' : 'a8' },

    /* ----- Camino a depositar ----- */
    a6: { tipo: 'narra', escena: 'tienda', actores: [['abuela', .3, { cel: true }], ['chuy', .5]],
      texto: 'Caminé a la tienda de don Chuy con el sobre de la lata de galletas: el dinero de los hilos para la feria. Iba con el celular pegado a la oreja; la voz no me dejaba colgar.', sig: 'a7' },
    a7: { tipo: 'dice', quien: 'chuy', texto: '¿Un depósito a Monterrey, doña Chela? Ya van dos señoras esta semana, y las dos con un nieto en un retén. ¿Ya le marcó a su nieto? Al número de siempre, digo.', sig: 'a7b' },
    a7b: { tipo: 'elige', texto: 'La voz, en el teléfono: «¿Ya, abue? ¿Ya estás ahí?».', tiempo: 10,
      silencio: { tej: ['tienda', 'deposita'], fx: s => { s.m.deposito = true; }, dice: [[null, 'No contesté a ninguno de los dos. Le di el sobre a Chuy. Él lo contó despacito, como dándome tiempo. No lo usé.']] },
      opciones: [
        { t: '«Deposítelo, Chuy. Es mi nieto.»', tej: ['tienda', 'deposita'], fx: s => { s.m.deposito = true; }, hilo: 'El dinero de los hilos ya no está en la lata.',
          dice: [['chuy', '…Como usted diga, doña.'], [null, 'Me dio un papelito con un número de cuenta. Cuando quise darle las gracias a «Beto», ya había colgado. No volvió a contestar.']] },
        { t: '«Espéreme, Chuy. Primero le marco al de siempre.»', tej: ['tienda', 'marca'], fx: s => { s.m.decide = 'marca'; s.m.tienda = true; } }
      ], sig: s => s.m.deposito ? 'a10' : 'a8' },

    /* ----- Su celular: recientes y contactos ----- */
    a8: { tipo: 'app', marca: 'celChela', pila: ['recientes'],
      texto: 'Tu celular. Lupita te puso las letras grandes; Yare, los contactos con foto.',
      indica: 'Puedes ver las llamadas y tus contactos. Lo que la abuela piensa aparece aquí.',
      tabs: [['recientes', '📞 Recientes'], ['contactos', '👤 Contactos']],
      pantallas: {
        recientes: { titulo: 'Llamadas recientes', tab: 'recientes', pensar: 'Tres llamadas del mismo número. Hoy.', cuerpo: () => `<div class="ap-lista">
          <button class="ap-fila" data-p="lada"><span class="ap-av">?</span><span><b>55 4180 2297</b><small>Hoy, 10:42 · 6 min</small></span></button>
          <button class="ap-fila" data-p="lada"><span class="ap-av">?</span><span><b>55 4180 2297</b><small>Hoy, 10:41 · perdida</small></span></button>
          <button class="ap-fila" data-p="lupita"><span class="ap-av">L</span><span><b>Lupita</b><small>Ayer, 19:05 · 2 min</small></span></button>
          <button class="ap-fila" data-p="beto"><span class="ap-av">B</span><span><b>Beto (Monterrey)</b><small>Domingo · 24 min</small></span></button></div>` },
        contactos: { titulo: 'Contactos', tab: 'contactos', cuerpo: () => `<div class="ap-lista">
          <button class="ap-fila" data-ir="beto"><span class="ap-av">B</span><span><b>Beto (Monterrey)</b><small>81 1734 5520</small></span></button>
          <button class="ap-fila" data-p="tere"><span class="ap-av">T</span><span><b>Tere</b><small>246 118 0941</small></span></button>
          <button class="ap-fila" data-p="yare"><span class="ap-av">Y</span><span><b>Yare</b><small>246 102 7783</small></span></button></div>` },
        beto: { titulo: 'Beto (Monterrey)', tab: 'contactos', recordar: true, pensar: '81. El de Beto empieza con 81, como todos los de Monterrey. El de la llamada empieza con 55.',
          cuerpo: () => `<div class="ap-articulo"><p><b>81 1734 5520</b></p><p>Mi nieto. Trabaja en la planta, de lunes a sábado.</p></div><button class="ap-btn" data-elige="llama">Llamarle</button><button class="ap-btn sec" data-atras>Volver</button>` }
      },
      piezas: {
        lada: 'El 55 es de la Ciudad de México, me dijo Yare una vez. ¿Qué hace Beto allá, si vive en Monterrey?',
        lupita: 'Lupita me habló ayer para preguntar por los servilleteros.',
        beto: 'El domingo hablamos veinticuatro minutos. Me contó de su trabajo. No me dijo nada de ninguna camioneta.',
        tere: 'Tere está aquí junto. Ella sí sabe de estas cosas: a su compadre le pasó.',
        yare: 'Yare está en la escuela. Mejor no la preocupo.'
      },
      opciones: [{ id: 'llama', t: 'Llamarle a Beto, al número de siempre.', ir: 'a9' }] },
    a9: { tipo: 'dice', quien: 'beto', escena: s => s.m.decide === 'marca' && s.m.tienda ? 'tienda' : 'taller',
      actores: s => s.m.decide === 'marca' && s.m.tienda ? [['abuela', .3, { cel: true }], ['chuy', .5]] : [['abuela', .4, { pose: 'sentada', abs: 640, cel: true }], ['tere', .62, { pose: 'sentada', abs: 900 }]],
      texto: '¿Abue? ¿Qué pasó? Estoy en la planta, en mi descanso. ¿Estás bien? …No, abue, yo no te he hablado. Mi celular lo traigo aquí en la mano. Y no tengo camioneta, ¿de dónde?', sig: 'a10' },

    /* ----- Después ----- */
    a10: { tipo: 'narra', escena: 'taller', actores: [['abuela', .4, { pose: 'sentada', abs: 640 }], ['tere', .62, { pose: 'sentada', abs: 900 }]],
      texto: s => s.m.deposito ? 'En la noche le marqué a Beto al número de siempre. Estaba en su casa, viendo el futbol. Nunca hubo retén. El jueves siguiente regresé al taller con la lata vacía.'
        : 'Al jueves siguiente regresé al taller. Tere no le había dicho nada a nadie. «Eso te toca contarlo a ti, Chela», me dijo, y me sirvió café.', sig: 'a11' },
    a11: { tipo: 'elige', texto: 'Tere te pregunta si les vas a contar a las demás. Bien, con todo y lo que dijiste.',
      opciones: s => [
        { t: '«Sí. Que nos pase a una y no a todas.»', tej: ['taller', 'todas'], fx: s => { s.m.conto = 'todas'; }, hilo: 'Las bordadoras recordarán esto.',
          dice: [[null, 'Les conté todo. Doña Mago dijo que a su comadre le hablaron igualito, con la voz resfriada y todo. Quedamos en una palabra para cada familia: el que no la sepa, no es de la familia.']] },
        s.m.deposito && { t: '«Sí. Y Yare me va a ayudar a reportar ese número.»', tej: ['taller', 'reporta'], fx: s => { s.m.conto = 'reporta'; }, hilo: 'El número quedó reportado.',
          dice: [[null, 'Les conté todo. Yare marcó al 088 conmigo y reportamos el número y la cuenta del papelito. El dinero no regresó, pero el número ya está en una lista.']] },
        { t: '«No. Me da vergüenza.»', tej: ['taller', 'nadie'], fx: s => { s.m.conto = 'nadie'; }, dice: [['tere', 'Vergüenza el que roba, Chela. No tú.'], [null, 'Igual no les dije.']] }
      ].filter(Boolean), sig: 'a12' },

    /* ----- El cuaderno de la abuela ----- */
    a12: { tipo: 'diario', fecha: 'Jueves de septiembre', titulo: 'El cuaderno de la abuela', firma: '— Chela', parrafos: s => [
      'Hoy me habló un muchacho diciendo que era mi nieto.',
      ({ dio: 'Yo misma le dije «¿Beto?». Él nomás dijo que sí.', pregunta: 'Le pregunté quién era y nunca dijo su nombre. Nomás «tu nieto».', colgo: 'Le colgué tres veces. A la cuarta le contesté.', calla: 'No supe qué decir y él dijo «tu nieto».' })[s.m.nombre] || '',
      s.m.deposito ? 'Le deposité el dinero de los hilos. Cuatro mil quinientos. Chuy me preguntó si ya le había marcado a Beto. No le hice caso.'
        : s.m.decide === 'prueba' ? 'Le pregunté por Canelo. No se acordaba. Beto se acuerda de Canelo hasta dormido.'
        : s.m.decide === 'tere' ? 'Tere me quitó el teléfono. Gracias a Dios por Tere.'
        : s.m.decide === 'cuelga' ? 'Le colgué. Luego le marqué a Beto al número de siempre. Estaba trabajando. Nunca hubo retén.'
        : 'Le marqué a Beto al número de siempre. Estaba trabajando. Nunca hubo retén.',
      ({ todas: 'Se lo conté a las bordadoras. Cada familia va a tener su palabra.', reporta: 'Se lo conté a las bordadoras, y con Yare lo reportamos.', nadie: 'No le conté a nadie más que a este cuaderno.' })[s.m.conto] || '',
      s.m.conto === 'nadie' ? '' : 'La palabra de la familia la apunté aquí, en la última hoja, para que no se me olvide.'
    ].filter(Boolean), sig: 'a13' },
    a13: { tipo: 'tejido', titulo: 'El tejido de Chela', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (en la historia principal)', filas: () => EXTRAS.chela.tejido, sueltos: s => [
      s.m.deposito && 'El dinero de los hilos para la feria se fue a una cuenta que nadie conoce.',
      s.m.nombre === 'dio' && 'El nombre de tu nieto lo dijiste tú.',
      s.m.conto === 'nadie' && 'Las demás bordadoras no saben que esta llamada existe.'
    ].filter(Boolean), sig: 'a13b' },
    /* ----- Un mes después (la madrugada del miércoles de la historia principal) ----- */
    a13b: { tipo: 'avance', sup: 'Un mes después · miércoles, 5:48 de la mañana', efecto: 'notif', lineas: [
      ['Toño', 'Abue, ocupo un favor. Pero no le digas a Yare.', 'chat'],
      [null, 'Esta vez no era una voz rara ni un número nuevo. Era el WhatsApp de Toño, con su foto y todo.']
    ], sig: 'a14' },
    a14: { tipo: 'fin',
      sup: 'Historia extra · Chela y la llamada',
      titulo: s => s.m.deposito ? (s.m.conto === 'nadie' ? 'Cuatro mil quinientos' : 'Lo que se cuenta') : s.m.decide === 'prueba' ? 'Canelo' : 'Al número de siempre',
      texto: s => s.m.deposito ? (s.m.conto === 'nadie'
        ? 'La voz sabía exactamente qué decir para que no colgaras: prisa, miedo y «no le digas a nadie». Lo que no sabía es que la vergüenza también es parte del engaño.'
        : 'El dinero no regresó. Pero en el taller ya nadie contesta igual un número que no conoce, y eso también lo bordaste tú.')
        : s.m.decide === 'prueba' ? 'Una pregunta que solo tu nieto de verdad podía contestar. La voz sabía tu nombre y el de Beto; de Canelo no sabía nada.'
        : 'Colgaste y marcaste tú, al número que ya tenías. Es lo más sencillo del mundo, y es justo lo que la voz no quería que hicieras.' }
  };
  const tejido = [
    { clave: 'nombre', titulo: 'En el taller · ¿Quién habla?', opciones: [['dio', 'Dijiste «Beto»'], ['pregunta', '¿Quién habla?'], ['colgo', 'Colgaste'], ['calla', 'Callada']] },
    { clave: 'decide', titulo: 'En el taller · Cuatro mil quinientos', opciones: [['deposita', 'A depositar'], ['marca', 'Le marcaste'], ['prueba', 'Canelo'], ['cuelga', 'Colgaste'], ['tere', 'Tere colgó']] },
    { clave: 'tienda', titulo: 'En la tienda · Don Chuy', opciones: [['deposita', 'Depositaste'], ['marca', 'Primero marcaste']] },
    { clave: 'taller', titulo: 'El jueves siguiente · Las bordadoras', opciones: [['todas', 'Les contaste'], ['reporta', 'Lo reportaste'], ['nadie', 'No les dijiste']] }
  ];
  return {
    id: 'chela', extra: true, prota: 'abuela', clave: 'hilorojo:extra:chela', escenaPortada: 'taller',
    titulo: 'Chela y la llamada', sub: 'Un mes antes, en el taller de la cooperativa.',
    nota: 'Una historia corta del mismo mundo, unos 8 minutos. Tu avance aquí se guarda aparte.',
    inicio: 'a00', nodos, tejido,
    finales: ['Cuatro mil quinientos', 'Lo que se cuenta', 'Canelo', 'Al número de siempre'] // para la galería de la libreta
  };
})();
