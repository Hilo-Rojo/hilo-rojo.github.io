/* Historia extra · «Iker, bandeja de entrada». Agosto, la noche en que Iker abre @confesiones.prepalc (antes de la
   historia principal, así no la contradice: la cuenta sigue abierta y sigue siendo un secreto). Le llegan los primeros
   mensajes y decide qué se publica; al día siguiente ve lo que pasa en la prepa y escribe las reglas de la cuenta.
   Mecánicas: un adelanto; la bandeja en vivo (minijuegos.js: los mensajes llegan solos y los seguidores suben con cada
   publicación), una reacción con tiempo y las reglas. Al final, dos meses después, lo sigue @prepalc.memes. */
EXTRAS.iker = (() => {
  /* La primera noche: diez mensajes que llegan solos a la bandeja (minijuego «bandeja»). Los c1…c5 son los que la
     historia recuerda (tejido, notas, finales); los f1…f5 son de relleno, como pasa en cualquier cuenta así. */
  const pub = (seg, pensar, t = 'Publicar') => ({ v: 'pub', t, seg, clase: 'publica', pensar });
  const borra = (pensar, t = 'Borrar') => ({ v: 'desc', t, lado: 'izq', pensar });
  const COLA = [
    { id: 'c1', de: 'Anónimo', hora: '23:14', texto: 'Me gusta alguien de 2°C que siempre se sienta junto a la ventana. Nunca se lo voy a decir 🙈',
      pensar: 'Esta es fácil. No dice quién, nadie sale raspado.', ops: [pub(18, 'Dieciocho corazones en un minuto.'), borra('Mejor no. Ni sé por qué.')] },
    { id: 'f1', tej: false, de: 'Anónimo', hora: '23:21', texto: '¿Alguien sabe si mañana hay educación física? 🙏 No traje tenis',
      pensar: 'Para eso está el grupo del salón, ¿no?', ops: [pub(4, 'Cuatro «me gusta». La gente no quiere tenis, quiere chisme.'), borra('Borrado. Esto no es la sección de avisos.')] },
    { id: 'f2', tej: false, de: 'Anónimo', hora: '23:30', texto: 'A la señora de las tortas de la entrada: las de jamón son lo único bueno de los lunes. Te amamos 🥪',
      pensar: 'Jajaja. Esto le va a gustar a todos.', ops: [pub(26, 'Hasta la señora de las tortas va a ser famosa.'), borra('Borrado. Ni modo, señora.')] },
    { id: 'c2', de: 'Anónimo', hora: '23:40', foto: true, texto: 'Karen P. de 3°B anda con el novio de su prima. Aquí está la prueba 👀',
      pensar: 'Esto lo van a compartir todos. Todos. …Y Karen va a ir a la escuela mañana.',
      ops: [{ v: 'pub', t: 'Publicar con la foto', seg: 140, clase: 'publica', pensar: 'Ya está arriba. Cuarenta compartidos en cinco minutos. Mi celular no deja de vibrar.' },
        { v: 'sin', t: 'Publicar sin nombre ni foto', seg: 25, pensar: 'Sin nombre y sin foto ya no es tan chisme. Pero igual alguien va a adivinar.' },
        borra('Lo borré. Si quieren chisme, que lo cuenten ellos en su cara.')] },
    { id: 'f3', tej: false, de: 'Anónimo', hora: '23:48', texto: 'Confieso que llevo tres semanas sin hacer la tarea de inglés y la maestra no se ha dado cuenta 🤫',
      pensar: 'Héroe.', ops: [pub(15, 'Quince. La maestra de inglés no tiene Instagram, ¿verdad?'), borra('Mejor no. Luego la maestra sí se da cuenta.')] },
    { id: 'c3', de: 'Anónimo', hora: '00:02', texto: 'El de química deja tarea los viernes para arruinarnos la vida. Profe, si lee esto: los viernes son sagrados.',
      pensar: 'Jajaja. Hasta el profe se va a reír. Creo.', ops: [pub(30, 'Publicado. Ya me están etiquetando al profe.'), borra('Descartado. Igual era buena.')] },
    { id: 'f4', tej: false, de: 'Anónimo', hora: '00:11', texto: 'Al de 1°A que se cayó en la cancha hoy: ¿estás bien? jajaja pero sí fue épico. Alguien lo grabó 😂',
      pensar: 'Se cayó. ¿Y? …Alguien lo grabó. Si lo subo, mañana me llega el video.',
      ops: [{ ...pub(48, 'Ya me llegaron tres videos de la caída. Uno en cámara lenta.'), fx: s => { s.m.caida = true; } }, borra('Lo borré. Si yo me cayera, no querría que me grabaran.')] },
    { id: 'c4', de: 'Anónimo', hora: '00:21', texto: 'Ya no quiero ir a la prepa. En el camión de la mañana me dicen cosas todos los días y nadie hace nada. No sé a quién decirle.',
      pensar: 'Esto no es una confesión. Es alguien pidiendo ayuda… ¿a mí? Yo nomás abrí la cuenta para echar relajo.',
      ops: [{ v: 'resp', t: 'Contestarle en privado', pensar: 'Le escribí: «No sé quién eres, pero en la prepa está la maestra Lucía, de Orientación, aula 8. Si quieres, ve. Si no, aquí te leo.»' },
        pub(12, 'Lo publiqué. A lo mejor alguien que lo lea le ayuda… ¿o no?'), borra('Lo descarté. No sabría qué contestarle.')] },
    { id: 'f5', tej: false, de: 'Anónimo', hora: '00:37', texto: 'Busco a alguien que me enseñe a tocar guitarra. Pago con tortas 🎸',
      pensar: 'Yo toco guitarra. Bueno, tres canciones.', ops: [pub(6, 'Seis «me gusta». Ninguno de alguien que sepa tocar.'), borra('Borrado. Que pregunte en el salón.')] },
    { id: 'c5', de: 'mau.r', av: 'M', hora: '00:48', texto: 'Yo te mando material bueno para la cuenta. Fotos de gente dormida en clase, salen buenísimas 😂 Tú nomás las subes, yo no doy la cara.',
      pensar: 'Mau, el de 3°B. Si él me manda cosas, la cuenta crece rapidísimo.',
      ops: [{ v: 'si', t: '«Va, mándamelas.»', seg: 0, pensar: 'Le dije que sí. Me mandó un pulgar arriba y «el lunes empiezo».', fx: s => { s.m.mau = 'si'; } },
        { v: 'no', t: '«Nel. Aquí no se suben fotos de nadie.»', lado: 'izq', pensar: 'Le dije que no. Me contestó «uy, el santito». Ni modo.', fx: s => { s.m.mau = 'no'; } },
        { v: 'desc', t: 'Dejarlo en visto', lado: 'izq', pensar: 'Lo dejé en visto. Que piense lo que quiera.', fx: s => { s.m.mau = 'desc'; } }] }
  ];
  const nodos = {
    /* ----- Adelanto: la primera noche, a media bandeja ----- */
    k00: { tipo: 'avance', sup: 'Agosto · 23:40 · el cuarto de Iker', efecto: 'vibra', lineas: [
      ['Anónimo', 'Karen P. de 3°B anda con el novio de su prima. Aquí está la prueba 👀', 'chat'],
      [null, 'El celular no deja de vibrar. Doscientas personas esperan lo que yo decida subir. Ninguna sabe que soy yo.']
    ], sig: 'k0' },
    k0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Iker, bandeja de entrada', sub: 'Tepetlán · agosto, la primera semana de clases', sig: 'k1' },
    k1: { tipo: 'narra', escena: 'recamara', actores: [['iker', .28, { cel: true }]], alEntrar: s => { s.m.seg = 212; },
      texto: 'Abrí la cuenta a las once de la noche, con la idea de que iba a durar una semana: @confesiones.prepalc. De foto, el escudo de la prepa con lentes oscuros. A los veinte minutos ya tenía 212 seguidores.', sig: 'k2' },
    k2: { tipo: 'narra', texto: 'Y empezaron a llegar los mensajes. La gente quiere contar cosas, pero que no sepan que fueron ellos. Yo nomás tenía que decidir qué subir. Fácil, ¿no?', sig: 'k3' },
    k3: { tipo: 'juego', juego: 'bandeja', cola: COLA, seguidores: 212, cada: 3800, horaFin: '1:12 a.m.', botonFin: 'Dejar el celular y dormir',
      resumen: s => `Diez mensajes en dos horas. ${s.m.c2 === 'pub' ? 'Lo de Karen ya se compartió más de cuarenta veces. ' : ''}Nadie sabe que la cuenta es tuya. Ni Yare.`, sig: 'k4' },

    /* ----- Al día siguiente, en la prepa ----- */
    k4: { tipo: 'narra', escena: 'prepa', actores: [['iker', .3, { cel: true }], ['yare', .62]],
      texto: s => `En la mañana la cuenta ya tenía ${s.m.seg} seguidores. En la entrada, Yare me enseñó su celular: «¿Ya viste la cuenta nueva de confesiones?». Le dije que algo había visto. No era mentira. Tampoco era verdad.`, sig: s => s.m.c2 === 'pub' ? 'k5' : 'k7' },
    k5: { tipo: 'dice', quien: 'Una de 3°B', escena: 'jardinera', actores: [['iker', .22, { cel: true }], ['gente', .62, { color: '#4A3659', semilla: 5, pose: 'sentada', abs: 930 }], ['gente', .78, { color: '#4A3659', semilla: 9, voltea: true, abs: 1120 }]],
      texto: 'Karen no vino. Su prima tampoco. Y la foto ni siquiera es de este año: es de cuando todavía eran novios ellos dos. ¿Quién maneja esa cuenta?', sig: 'k6' },
    k6: { tipo: 'elige', texto: 'La publicación de Karen ya tiene 300 «me gusta». Tu celular sigue vibrando en la bolsa.', tiempo: 12,
      silencio: { tej: ['karen', 'deja'], fx: s => { s.m.karen = 'deja'; }, dice: [[null, 'No hice nada. Para la tarde ya tenía 500. Karen no regresó en toda la semana.']] },
      opciones: [
        { t: 'Borrar la publicación ahí mismo.', tej: ['karen', 'borra'], fx: s => { s.m.karen = 'borra'; s.m.seg -= 30; }, dice: [[null, 'La borré. Treinta personas dejaron de seguir la cuenta en una hora. Ya la habían descargado como veinte.']] },
        { t: 'Dejarla. Ya la vio todo el mundo; borrarla no cambia nada.', tej: ['karen', 'deja'], fx: s => { s.m.karen = 'deja'; }, dice: [[null, 'La dejé. Para la tarde ya tenía 500. Karen no regresó en toda la semana.']] },
        { t: 'Borrarla y publicar: «Nos equivocamos. La foto era vieja. Perdón, Karen.»', tej: ['karen', 'disculpa'], fx: s => { s.m.karen = 'disculpa'; s.m.seg -= 12; }, hilo: 'Karen recordará esto.', dice: [[null, 'La disculpa tuvo 40 «me gusta». La foto había tenido 300. Así funciona esto.']] }
      ], sig: 'k7' },

    /* ----- Las reglas de la cuenta ----- */
    k7: { tipo: 'elige', escena: 'recamara', actores: [['iker', .28, { cel: true }]],
      texto: s => `Esa noche abrí la descripción de la cuenta. Seguía vacía. ${s.m.seg} personas iban a leer lo que pusiera ahí.`,
      opciones: [
        { t: '«Todo se vale 😈 Manda tu chisme.»', tej: ['reglas', 'todo'], fx: s => { s.m.reglas = 'todo'; } },
        { t: '«Solo humor 😂 Nada personal.»', tej: ['reglas', 'humor'], fx: s => { s.m.reglas = 'humor'; } },
        { t: '«Sin nombres, sin fotos. ¿Te pasa algo grave? Orientación, aula 8.»', tej: ['reglas', 'cuida'], fx: s => { s.m.reglas = 'cuida'; } }
      ], sig: 'k8' },

    /* ----- Las notas del celular de Iker ----- */
    k8: { tipo: 'diario', fecha: 'Agosto · notas del celular', firma: '— I. (no le digan a nadie)', parrafos: s => [
      'Abrí una cuenta de confesiones. Para echar relajo. Ya van ' + s.m.seg + ' seguidores y no le he dicho a nadie que es mía.',
      ({ pub: 'Subí lo de Karen con todo y foto.', sin: 'Lo de Karen lo subí sin nombre y sin foto. Igual todos adivinaron.', desc: 'Lo de Karen no lo subí.' })[s.m.c2] || 'Lo de Karen se quedó sin abrir en la bandeja.',
      s.m.karen === 'borra' ? 'Al día siguiente lo borré. Ya era tarde para la mitad de la prepa.' : s.m.karen === 'disculpa' ? 'Al día siguiente pedí perdón desde la cuenta. Nadie sabe que el perdón fue mío.' : s.m.karen === 'deja' ? 'Karen no fue a la escuela. Yo sí. Nadie me vio raro, porque nadie sabe.' : '',
      ({ resp: 'Alguien me escribió que ya no quiere ir a la prepa. Le contesté. No sé si sirvió.', pub: 'Alguien me escribió que ya no quiere ir a la prepa. Lo publiqué. Ahora que lo pienso, no sé para qué.', desc: 'Alguien me escribió que ya no quiere ir a la prepa. No le contesté. Sigo pensando en eso.' })[s.m.c4] || '',
      s.m.caida ? 'Subí lo del de 1°A que se cayó en la cancha. Me llegaron tres videos. No los subí. Tampoco los borré.' : '',
      ({ si: 'Mau me va a mandar fotos. Dice que el lunes empieza.', no: 'Mau quería mandarme fotos de gente dormida. Le dije que no.', desc: 'Mau quería mandarme fotos. Lo dejé en visto.' })[s.m.mau] || '',
      ({ todo: 'En la descripción puse «Todo se vale».', humor: 'En la descripción puse «Solo humor». Eso es lo que es. ¿Verdad?', cuida: 'En la descripción puse reglas: sin nombres, sin fotos.' })[s.m.reglas]
    ].filter(Boolean), sig: 'k9' },
    k9: { tipo: 'tejido', titulo: 'El tejido de Iker', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (en la historia principal)', filas: () => EXTRAS.iker.tejido, sueltos: s => [
      s.m.c2 === 'pub' && s.m.karen !== 'borra' && s.m.karen !== 'disculpa' && 'La foto de Karen sigue en la cuenta.',
      !s.m.c4 && 'El mensaje de quien ya no quería ir a la prepa se quedó sin abrir.',
      s.m.mau === 'si' && 'Mau ya sabe a quién mandarle fotos.',
      s.m.caida && 'Tienes en tu celular tres videos de alguien cayéndose.'
    ].filter(Boolean), sig: 'k9b' },
    /* ----- Dos meses después ----- */
    k9b: { tipo: 'avance', sup: 'Octubre · 2:03 a.m.', efecto: 'notif', lineas: [
      ['@prepalc.memes', 'empezó a seguirte.', 'chat'],
      [null, 'De foto de perfil, un sticker de alguien dormido en clase. No sé quién maneja esa cuenta. Me imagino quién.']
    ], sig: 'k10' },
    k10: { tipo: 'fin',
      sup: 'Historia extra · Iker, bandeja de entrada',
      titulo: s => s.m.reglas === 'cuida' ? (s.m.c4 === 'resp' ? 'El que contesta' : 'Con reglas') : s.m.c2 === 'pub' && s.m.karen === 'deja' ? 'Quinientos me gusta' : 'Solo humor',
      texto: s => s.m.reglas === 'cuida'
        ? (s.m.c4 === 'resp' ? 'Abriste una cuenta para echar relajo y la primera noche alguien te pidió ayuda. Contestaste. Las reglas están en la descripción; cumplirlas, cada noche, es otra cosa.'
          : 'La cuenta tiene reglas. Sin nombres, sin fotos. La pregunta es qué vas a hacer la noche que te llegue algo que las rompa y sea buenísimo.')
        : s.m.c2 === 'pub' && s.m.karen === 'deja' ? 'La cuenta creció más rápido que cualquier otra de la prepa. Karen no regresó en toda la semana. Las dos cosas pasaron por lo mismo.'
        : 'Solo humor. Eso dice la descripción. Lo que es humor para quien publica no siempre lo es para quien sale en la publicación.' }
  };
  const tejido = [
    { clave: 'c2', titulo: 'La primera noche · Lo de Karen', opciones: [['pub', 'Con foto'], ['sin', 'Sin nombre'], ['desc', 'Descartado']] },
    { clave: 'c4', titulo: 'La primera noche · «No sé a quién decirle»', opciones: [['resp', 'Le contestaste'], ['pub', 'Lo publicaste'], ['desc', 'Descartado']] },
    { clave: 'c5', titulo: 'La primera noche · Mau', opciones: [['si', 'Sí'], ['no', 'No'], ['desc', 'En visto']] },
    { clave: 'karen', titulo: 'Al día siguiente · La publicación', opciones: [['borra', 'La borraste'], ['disculpa', 'Pediste perdón'], ['deja', 'La dejaste']] },
    { clave: 'reglas', titulo: 'En la noche · La descripción', opciones: [['todo', 'Todo se vale'], ['humor', 'Solo humor'], ['cuida', 'Con reglas']] }
  ];
  return {
    id: 'iker', extra: true, prota: 'iker', clave: 'hilorojo:extra:iker', escenaPortada: 'recamara',
    titulo: 'Iker, bandeja de entrada', sub: 'Agosto, la noche que abrió la cuenta.',
    nota: 'Una historia corta del mismo mundo, unos 10 minutos. Tu avance aquí se guarda aparte.',
    inicio: 'k00', nodos, tejido,
    finales: ['El que contesta', 'Con reglas', 'Quinientos me gusta', 'Solo humor'] // para la galería de la libreta
  };
})();
