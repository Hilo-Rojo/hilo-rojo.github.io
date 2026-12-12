/* Historia extra · «Del otro lado». Rompe la cuarta pared: Mari, la que nota todo, se da cuenta de que alguien las ve
   desde la pantalla, y Yare descubre que ese alguien es quien eligió por ella toda la semana. Quien juega no es un
   personaje: es «tú». No pasa en ningún día de la semana (no contradice la historia principal): es la jardinera de
   siempre, pero con el ruido del patio lejos, como debajo del agua.
   Mecánicas (pared.js): la cámara se acerca, ellas voltean a la pantalla en primer plano y siguen tu puntero o tu dedo;
   Yare recuerda lo que TÚ elegiste en su semana (leído de tu partida, sin spoilers: solo lo que ya jugaste); Mari dice
   lo que esta página sabe de ti sin preguntar (la hora, tu aparato, el idioma, la batería, cuánto llevas aquí…) y
   que no lo manda a ningún lado; Yare te pide tu nombre (no se guarda); Yare no te deja pasar hasta que le picas
   varias veces (lee tu ritmo: con calma son cinco clics y contesta a cada uno; si le picas sin parar, contesta a la
   prisa; si obedeces y no le picas en diez segundos, te suelta y lo nota); su mano se pega al vidrio y el hilo rojo que sale de la pantalla. No cuenta para la puntada de oro (oro: false). */
EXTRAS.otro = (() => {
  const JARDINERA = [['yare', .4, { pose: 'sentada', abs: 690 }], ['mari', .6, { pose: 'sentada', come: true, abs: 900 }]];
  const AMBAS = { cerca: ['mari', 'yare'] };
  const tuNombre = () => Pared.nombre();

  /* Lo que tú elegiste en la semana de Yare (solo lo que de verdad jugaste) */
  function recuerdos() {
    const m = Pared.partida()?.m || {}, l = [];
    const c = ({
      debil: 'El domingo escogiste la contraseña de la página. Una fácil, para que todas se la aprendieran. Yo nada más moví los dedos.',
      media: 'El domingo escogiste la contraseña de la página. Ni fácil ni difícil. Como yo a esa hora de la noche.',
      fuerte: 'El domingo escogiste una contraseña que ni Lupita se pudo aprender. Se enojó conmigo, no contigo.'
    })[m.clave];
    if (c) l.push(['yare', c]);
    const mr = ({
      defendida: 'El lunes, cuando Iker enseñó mi foto, alguien le dijo que no. Yare se lo dijo. Pero ¿quién lo decidió?',
      tapada: 'El lunes le dijeron a Iker que subiera mi foto, nomás tapándome la cara. Gracias por la cara. Supongo.',
      publicada: 'El lunes Iker enseñó mi foto y nadie dijo nada. Yo creía que ahí solo estaba Yare. Ahora sé que eran dos.'
    })[m.mari];
    if (mr) l.push(['mari', mr]);
    const p = ({
      codigo: 'El martes escribiste el código que me llegó por mensaje. Con mis dedos. Desde tu lado no dolía, ¿verdad?',
      'contraseña': 'El martes pusiste mi contraseña en una página que no era la que parecía. Yo la vi escribirse y no podía detenerte.',
      lupita: 'El martes le pasaste el problema a Lupita. Ella tampoco sabía qué hacer. Nomás era más rápida.',
      casi: 'El martes cerraste todo antes de escribir el código. Yo sola no sé si lo habría hecho.'
    })[m.phish];
    if (p) l.push(['yare', p]);
    const f = Pared.finales();
    if (f.length) l.push(['yare', `Y al final me dejaste en «${f[f.length - 1]}». No te reclamo. Nomás quería que supieras que yo me quedé ahí.`]);
    else if (Pared.conPartida()) l.push(['yare', 'Empezaste mi semana y la dejaste a medias. Yo sigo ahí, en ese momento, esperando a ver qué eliges.']);
    return l;
  }
  const rec = (i) => ({
    tipo: 'dice', quien: () => (recuerdos()[i] || [])[0], texto: () => (recuerdos()[i] || [])[1],
    pared: () => ({ ...AMBAS, habla: (recuerdos()[i] || [])[0] }),
    sig: () => recuerdos()[i + 1] ? 'or' + (i + 1) : 'o20'
  });

  /* Lo que Mari nota de ti: todo sale de tu aparato, aquí mismo */
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  function notoHora() {
    const h = Pared.hora(), d = new Date().getDay(), finde = d === 5 || d === 6;
    const extra = h.h < 6 ? ' Deberías estar dormida. O dormido. Eso todavía no lo sé.'
      : h.h >= 21 ? (finde ? ' Ya es tarde. Bueno, mañana no hay clases.' : ' Ya es tarde. ¿Mañana no hay clases?')
      : h.h < 12 ? ' Buenos días, supongo.' : ' Hora de la comida. O de la tarea.';
    return `Hoy es ${DIAS[d]}. Son las ${h.texto}.${extra}`;
  }
  function notoAparato() {
    const m = Pared.modo();
    const base = m === 'tactil' ? `Me estás tocando con el dedo: es un celular o una tablet, y lo tienes ${Pared.vertical() ? 'derecho' : 'de lado'}.`
      : m === 'mando' ? 'Traes un control en las manos. Qué elegante.' : 'Tienes teclado y mouse: estás en una computadora.';
    return `${base} Y está en ${Pared.idioma()}.`;
  }
  function notoTiempo() {
    const n = Pared.minutos(), b0 = Pared.bateria(), b = b0 && !(b0.nivel === 100 && b0.carga) ? b0 : null; // una computadora sin batería dice «100 % y cargando»
    return `Llevas ${n === 1 ? 'un minuto' : n + ' minutos'} con esta página abierta.${b ? ` Te queda ${b.nivel} % de batería${b.carga ? ' y está cargando.' : ' y no está cargando.'}` : ''}`;
  }
  function notoTuyo() {
    const e = Pared.extras(), n = Pared.notas();
    let t = e > 1 ? `Encontraste ${e} historias escondidas, contando esta.` : 'Esta es la primera historia escondida que abres.';
    if (n.candado) t += ' Y tienes notas con candado en tu libreta. Esas no las puedo leer. Bien.';
    else if (n.n > 0) t += ` Y tienes ${n.n === 1 ? 'una nota' : n.n + ' notas'} en tu libreta.`;
    return t;
  }
  const aparato = () => ({ tactil: 'Quien nos tiene en la mano.', mando: 'Quien nos ve con un control en las manos.' })[Pared.modo()] || 'Quien nos está viendo desde una computadora.';

  const nodos = {
    /* ----- Adelanto ----- */
    o00: { tipo: 'avance', alEntrar: () => Pared.preparar(), sup: () => `Ahora mismo · ${Pared.hora().texto}`, lineas: [
      ['mari', 'Yare. No voltees.'],
      ['yare', '¿Qué? ¿Quién?'],
      ['mari', () => aparato()]
    ], sig: 'o0' },
    o0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Del otro lado', sub: 'La jardinera · y donde sea que estés tú', sig: 'o1' },

    /* ----- La jardinera, casi como siempre ----- */
    o1: { tipo: 'narra', escena: 'jardinera', actores: JARDINERA, pared: null,
      texto: 'Recreo. La jardinera de siempre, la torta de Mari, el ruido del patio. Pero el ruido se oye lejos, como debajo del agua.', sig: 'o2' },
    o2: { tipo: 'dice', quien: 'yare', texto: 'Te digo que Lupita no entiende. Le expliqué tres veces lo de la verificación y me contestó con un sticker de un gato. Un gato, Mari.', sig: 'o3' },
    o3: { tipo: 'dice', quien: 'mari', texto: 'Yare.', sig: 'o4' },
    o4: { tipo: 'dice', quien: 'mari', pared: { zoom: 'mari' }, texto: 'Ahí. ¿No lo sientes? Alguien nos está viendo. Desde hace mucho.', sig: 'o5' },
    o5: { tipo: 'dice', quien: 'yare', texto: 'Mari, estamos en el patio. Todo el mundo nos ve.', sig: 'o6' },
    o6: { tipo: 'dice', quien: 'mari', alEntrar: () => Sonido.musica('diario'), pared: { zoom: 'mari', cerca: ['mari'] },
      texto: 'No ellos. Tú. Sí: tú, quien está leyendo esto.', sig: 'o7' },
    o7: { tipo: 'elige', texto: 'Mari se queda quieta. Espera algo de ti.', opciones: [
      { t: '«…¿Me hablas a mí?»', tej: ['saludo', 'pregunta'], dice: [['mari', '¿Ves a alguien más de tu lado? Yo no.']] },
      { t: '«Hola, Mari.»', tej: ['saludo', 'saluda'], dice: [['mari', 'Hola. Sabes mi nombre. Yo no sé el tuyo. Eso ya dice mucho, ¿no?']] },
      { t: 'No decir nada.', tej: ['saludo', 'calla'], dice: [['mari', 'Está bien. Yo tampoco hablo mucho. Pero estás ahí: se nota.']] }
    ], sig: 'o8' },
    o8: { tipo: 'dice', quien: 'yare', texto: 'Mari, ¿con quién hablas?', sig: 'o9' },
    o9: { tipo: 'narra', pared: { ...AMBAS, habla: 'yare' }, texto: 'Yare sigue la mirada de Mari. Despacio, voltea. Y te ve.', sig: 'o10' },
    o10: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare' },
      texto: () => Pared.conPartida() ? '…Eres tú. Quien eligió por mí. Toda la semana.' : 'No te conozco. Nunca has entrado a mi semana. ¿Cómo llegaste aquí?',
      sig: () => Pared.conPartida() ? (recuerdos().length ? 'or0' : 'o20') : 'o11' },
    o11: { tipo: 'dice', quien: 'mari', texto: 'Por un código en una pared, seguro. Así llega casi todo.', sig: 'o20' },

    /* ----- Lo que tú elegiste ----- */
    or0: rec(0), or1: rec(1), or2: rec(2), or3: rec(3),
    o20: { tipo: 'elige', pared: { ...AMBAS, habla: 'yare' }, texto: 'Yare espera tu respuesta.', opciones: () => Pared.conPartida() ? [
      { t: '«Era un juego.»', tej: ['era', 'juego'], dice: [['yare', 'Para ti. Para mí era martes.'], ['mari', 'Casi todo lo que duele empezó siendo un juego para alguien.']] },
      { t: '«Sí, era yo. Perdón.»', tej: ['era', 'perdon'], dice: [['yare', 'No me pidas perdón. Todavía no sé si me debes uno.']] },
      { t: '«Lo hice lo mejor que pude.»', tej: ['era', 'mejor'], dice: [['yare', 'Te creo. Yo también lo hice lo mejor que pude. Y aun así.']] }
    ] : [
      { t: '«Encontré un código.»', tej: ['llego', 'codigo'], dice: [['mari', '¿Ves? Un cuadrito en una pared y ya estás aquí. Nadie te preguntó si querías.']] },
      { t: '«Nomás tenía curiosidad.»', tej: ['llego', 'curiosidad'], dice: [['yare', 'La curiosidad es buena. Y es justo lo que buscan los que mandan enlaces raros.']] },
      { t: '«No sé.»', tej: ['llego', 'nose'], dice: [['yare', 'Yo tampoco sé cómo llegué a la mitad de las cosas que me pasan.']] }
    ], sig: 'o21' },
    o21: { tipo: 'dice', quien: 'yare', texto: () => Pared.conPartida()
      ? 'Lo que más me da vueltas es esto: escribiste con mis dedos. Contestaste mis mensajes. Elegiste por mí. Y nadie se dio cuenta de que no era yo.'
      : 'Lo raro es esto: cualquiera que abre lo mío puede elegir por mí. Escribir con mis dedos. Contestar mis mensajes. Y nadie se daría cuenta de que no soy yo.', sig: 'o22' },
    o22: { tipo: 'dice', quien: 'mari', pared: { ...AMBAS, habla: 'mari' }, texto: 'Eso, cuando alguien lo hace con tu cuenta, tiene nombre.', sig: 'o23' },
    o23: { tipo: 'elige', texto: 'Las dos te miran.', opciones: [
      { t: '«Suplantación.»', tej: ['palabra', 'suplanta'], dice: [['yare', 'Sí. Y aunque sea con buena intención, desde adentro se siente igual.']] },
      { t: '«Jugar.»', tej: ['palabra', 'jugar'], dice: [['mari', 'Para quien juega, sí. Para quien sale en la foto, no tanto.']] },
      { t: '«Ayudar.»', tej: ['palabra', 'ayudar'], dice: [['yare', 'A veces. Lupita también me «ayudaba» con mi contraseña.']] }
    ], sig: 'o30' },

    /* ----- Lo que Mari nota de ti ----- */
    o30: { tipo: 'dice', quien: 'mari', pared: { ...AMBAS, habla: 'mari' }, texto: 'Yo noto cosas. Es lo mío. ¿Quieres saber qué noto de ti?', sig: 'o31' },
    o31: { tipo: 'elige', opciones: [
      { t: '«A ver.»', tej: ['ver', 'si'] },
      { t: '«No.»', tej: ['ver', 'no'], dice: [['mari', 'Está bien. Igual ya lo sé. Ese es el problema: las páginas no preguntan.']] }
    ], sig: 'o32' },
    o32: { tipo: 'dice', quien: 'mari', texto: () => notoHora(), sig: 'o33' },
    o33: { tipo: 'dice', quien: 'mari', texto: () => notoAparato(), sig: 'o34' },
    o34: { tipo: 'dice', quien: 'mari', texto: () => notoTiempo(), sig: 'o35' },
    o35: { tipo: 'dice', quien: 'mari', texto: () => notoTuyo(), sig: 'o36' },
    o36: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare' }, texto: 'Mari, ya. Le vas a dar miedo.', sig: 'o37' },
    o37: { tipo: 'dice', quien: 'mari', pared: { ...AMBAS, habla: 'mari' },
      texto: 'Nada de eso me lo dijiste. Lo sacó esta página sola, sin pedir permiso. Esta no lo manda a ningún lado: se queda en tu aparato. Otras sí lo mandan. Y no avisan.',
      sig: () => { const n = Pared.notas(); return n.n > 0 && !n.candado ? 'o38' : 'o40'; } },
    o38: { tipo: 'dice', quien: 'mari', texto: 'Y tus notas no las abrí. Podría: están aquí mismo. No las abrí porque son tuyas. Eso es lo único que separa a quien cuida de quien no: que pudiendo, no.', sig: 'o40' },

    /* ----- Tu nombre ----- */
    o40: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare' }, texto: () => Pared.conPartida()
      ? 'Oye. Tú ya sabes todo de mí. Mi contraseña, a mi abuela, de qué tengo miedo. Y yo no sé ni cómo te llamas.'
      : 'Oye. Tú ya sabes cómo me llamo. Yo no sé ni cómo te llamas.', sig: 'o41' },
    o41: { tipo: 'pared', accion: 'nombre', sig: s => s.m.nombre === 'dio' ? 'o42' : 'o45' },
    o42: { tipo: 'dice', quien: 'yare', texto: () => tuNombre() ? `${tuNombre()}. Mucho gusto, ${tuNombre()}.` : 'Mucho gusto.', sig: 'o43' },
    o43: { tipo: 'dice', quien: 'mari', pared: { ...AMBAS, habla: 'mari' }, texto: 'Te lo pidió bonito y se lo diste. Así empieza casi todo: alguien que te cae bien, una pregunta chiquita. Si ese es tu nombre de verdad, ya sabes que contigo funciona.', sig: 'o44' },
    o44: { tipo: 'dice', quien: 'mari', texto: 'Tranquilidad: esta historia lo olvida en cuanto termina. Lo decía abajo, en letra chiquita. ¿La leíste?', sig: 'o50' },
    o45: { tipo: 'dice', quien: 'yare', texto: 'Bien. Ni a mí.', sig: 'o46' },
    o46: { tipo: 'dice', quien: 'mari', pared: { ...AMBAS, habla: 'mari' }, texto: 'Eso. Aunque te lo pida alguien que te cae bien. Sobre todo si te cae bien.', sig: 'o50' },

    /* ----- La caja de texto ----- */
    o50: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare', caja: 'empujada' },
      texto: 'Esta caja de abajo, donde salen las palabras… así te veía yo. Una caja y alguien picándole para que pasara lo siguiente.', sig: 'o51' },
    o51: { tipo: 'dice', quien: 'yare', texto: 'Espera. No le piques todavía.', sig: 'o52',
      retiene: { clics: 5, marca: 'retuvo', espera: 10000, // motor.js (retener): cuenta los clics y lee si son con calma o sin parar
        calma: [['yare', 'Todavía no.'], ['yare', 'Te dije que esperaras.'], ['yare', '¿Ves? Le picas y no pasa nada.'], ['yare', 'Ya casi. Aguanta.']],
        prisa: [['yare', '¡Oye, oye! Así no.'], ['yare', 'Picarle más rápido no lo hace pasar antes.'], ['yare', 'Ey. Respira.'], ['yare', 'Ya entendí que tienes prisa.']],
        suelta: ['yare', 'Ya. Ahora sí, pícale.'],
        medio: ['yare', 'Así. Sin picarle.'],
        obedece: ['yare', 'Esperaste. De verdad esperaste.'],
        dejo: ['yare', 'Ya te cansaste de picarle, ¿verdad? Ya. Pícale.'] } },
    o52: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare' },
      texto: s => s.m.retuvo === 'prisa'
        ? 'Le picaste rapidísimo, como si así fuera a pasar antes. Así se siente cuando alguien más tiene tu cuenta: le picas y le picas, y no pasa nada.'
        : s.m.retuvo === 'espero'
          ? 'Nadie te obligó y esperaste. Casi nadie lo hace. Pero cuando alguien más tiene tu cuenta, no es que esperes: es que no puedes hacer nada, y no sabes hasta cuándo.'
          : s.m.retuvo === 'dejo'
            ? 'Le picaste, no pasó nada y te quedaste viendo. Así se siente cuando alguien más tiene tu cuenta: ya no le picas porque ya sabes que no sirve.'
            : 'Cinco veces le picaste y no pasó nada. Así se siente cuando alguien más tiene tu cuenta: ves todo lo que pasa y no puedes hacer nada.', sig: 'o60' },

    /* ----- El hilo ----- */
    o60: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare', vidrio: 'yare' }, texto: 'Está frío. El vidrio, digo. De este lado.', sig: 'o61' },
    o61: { tipo: 'dice', quien: 'yare', texto: 'Mi abuela dice que el hilo rojo une a la gente que se tiene que encontrar. No sé si sea cierto. Pero tú y yo ya nos encontramos.', sig: 'o62' },
    o62: { tipo: 'dice', quien: 'yare', pared: { ...AMBAS, habla: 'yare', hilo: true },
      texto: 'Te lo doy. No es mágico. Es para que te acuerdes de que de tu lado nadie elige por ti. Ni yo.', sig: 'o63' },
    o63: { tipo: 'elige', texto: 'El hilo cruza la pantalla y se pierde abajo, de tu lado.', opciones: [
      { t: 'Tomar el hilo.', tej: ['hilo', 'toma'], dice: [['yare', 'Cuídalo. Y cuida lo tuyo.']] },
      { t: '«Quédatelo. Es tuyo.»', tej: ['hilo', 'deja'], dice: [['yare', 'Tienes razón. Es mío. Tú busca el tuyo.']] },
      { t: '«¿Qué pasa con ustedes cuando cierre esto?»', tej: ['hilo', 'pregunta'], dice: [['yare', 'Me quedo en el día donde me dejes. Y Mari se queda conmigo.'], ['mari', 'Con o sin quien nos esté viendo.']] }
    ], sig: 'o64' },
    o64: { tipo: 'dice', quien: 'mari', pared: { ...AMBAS, habla: 'mari', hilo: true },
      texto: 'Ya. Cierra cuando quieras. Lo que te dijimos no salió de tu aparato.', sig: 'o65' },
    o65: { tipo: 'dice', quien: 'yare', texto: () => tuNombre() ? `Adiós, ${tuNombre()}.` : 'Adiós, quien seas.', sig: 'o66' },
    o66: { tipo: 'narra', pared: null, alEntrar: () => { Pared.olvidar(); Sonido.musica(null); },
      texto: 'El ruido del patio vuelve de golpe. Yare termina lo que decía de Lupita y el sticker del gato. Mari se ríe, bajito. Ninguna de las dos voltea.', sig: 'o67' },

    /* ----- La libreta de Mari ----- */
    o67: { tipo: 'diario', fecha: 'La libreta de Mari', firma: '— M.', parrafos: s => [
      'Hoy, en la jardinera, sentí que alguien nos veía. No era nadie del patio.',
      ({ pregunta: 'Me preguntó si le hablaba a su persona. A quién más.', saluda: 'Me saludó por mi nombre. Yo no sé el suyo.', calla: 'No dijo nada. Igual se notaba que estaba ahí.' })[s.tejido.saludo] || '',
      ({ juego: 'Le dijo a Yare que era un juego. Yare se quedó callada un rato.', perdon: 'Le pidió perdón a Yare. Yare no supo qué hacer con eso.', mejor: 'Dijo que lo hizo lo mejor que pudo. Le creo.' })[s.tejido.era] || '',
      ({ dio: 'Le dijo su nombre a Yare. No lo anoté. No es mío.', no: 'No nos dijo su nombre. Yare se rió. Creo que le dio gusto.' })[s.tejido.nombre] || '',
      ({ toma: 'Yare le dio el hilo de su muñeca. Ahora trae la muñeca sin nada. Dice que no importa.', deja: 'Yare le quiso dar su hilo y no lo aceptó. Yare se lo volvió a amarrar.', pregunta: 'Preguntó qué pasa con nosotras cuando cierra. Nunca nadie había preguntado eso.' })[s.tejido.hilo] || '',
      'Lo raro: no tengo miedo. Nomás ganas de que quien sea que fue, cuide lo suyo.'
    ].filter(Boolean), sig: 'o68' },
    o68: { tipo: 'tejido', titulo: 'El tejido del otro lado', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (de tu lado)', filas: () => EXTRAS.otro.tejido, sueltos: s => [
      s.tejido.nombre === 'dio' && 'Le dijiste tu nombre a un personaje porque te lo pidió amable. Ya lo olvidó. Otras páginas no olvidan.',
      s.tejido.ver === 'no' && 'Dijiste que no querías saber lo que la página sabía de ti. Lo supo igual.'
    ].filter(Boolean), sig: 'o69' },
    o69: { tipo: 'fin', sup: 'Historia extra · Del otro lado',
      titulo: s => ({ toma: 'El hilo de este lado', deja: 'El hilo es suyo', pregunta: 'Donde me dejes' })[s.tejido.hilo] || 'Del otro lado',
      texto: s => ({
        toma: 'Cerraste la historia con un hilo que no existe amarrado a la muñeca. Mañana alguien te va a pedir algo por mensaje: una foto, un código, tu nombre. Ese momento también es tuyo.',
        deja: 'Le dejaste a Yare lo que es de Yare. De tu lado nadie elige por ti: lo que mandas, lo que guardas y lo que callas lo decides tú.',
        pregunta: 'Yare se queda en el día donde la dejaste. Tú sigues. Lo que ella aprendió en una semana a ti te puede tomar una tarde o toda la prepa.'
      })[s.tejido.hilo] || 'Del otro lado de la pantalla siempre hay alguien. A veces eres tú.' }
  };
  const tejido = [
    { clave: 'saludo', titulo: 'Cuando te vio · Lo primero', opciones: [['pregunta', 'Preguntaste'], ['saluda', 'Saludaste'], ['calla', 'Callaste']] },
    { clave: 'era', titulo: 'La semana de Yare · Tu respuesta', opciones: [['juego', 'Era un juego'], ['perdon', 'Perdón'], ['mejor', 'Lo mejor que pude']] },
    { clave: 'llego', titulo: 'Cómo llegaste · Tu respuesta', opciones: [['codigo', 'Un código'], ['curiosidad', 'Curiosidad'], ['nose', 'No sé']] },
    { clave: 'palabra', titulo: 'Elegir por alguien · Cómo se llama', opciones: [['suplanta', 'Suplantación'], ['jugar', 'Jugar'], ['ayudar', 'Ayudar']] },
    { clave: 'ver', titulo: 'Lo que Mari nota · ¿Quieres saber?', opciones: [['si', 'Sí'], ['no', 'No']] },
    { clave: 'nombre', titulo: 'Tu nombre', opciones: [['dio', 'Se lo dijiste'], ['no', 'Te lo quedaste']] },
    { clave: 'hilo', titulo: 'El hilo', opciones: [['toma', 'Lo tomaste'], ['deja', 'Se lo dejaste'], ['pregunta', 'Preguntaste por ellas']] }
  ];
  return {
    id: 'otro', extra: true, oro: false, prota: 'yare', clave: 'hilorojo:extra:otro', escenaPortada: 'jardinera',
    titulo: 'Del otro lado', sub: 'Esta vez te hablan a ti.',
    nota: 'Una historia corta, unos 8 minutos. Lo que escribas aquí no se guarda.',
    inicio: 'o00', nodos, tejido,
    finales: ['El hilo de este lado', 'El hilo es suyo', 'Donde me dejes']
  };
})();
