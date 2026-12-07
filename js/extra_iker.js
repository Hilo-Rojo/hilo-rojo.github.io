/* Historia extra · «Iker, bandeja de entrada». Agosto, la noche en que Iker abre @confesiones.prepalc (antes de la
   historia principal, así no la contradice: la cuenta sigue abierta y sigue siendo un secreto). Le llegan los primeros
   mensajes y decide qué se publica; al día siguiente ve lo que pasa en la prepa y escribe las reglas de la cuenta.
   Mecánicas: bandeja de mensajes (celular explorable con seguidores arriba), una reacción con tiempo y las reglas. */
EXTRAS.iker = (() => {
  /* los cinco mensajes de la primera noche */
  const MSJS = {
    c1: { de: 'Anónimo', hora: '23:14', texto: 'Me gusta alguien de 2°C que siempre se sienta junto a la ventana. Nunca se lo voy a decir 🙈',
      pensar: 'Esta es fácil. No dice quién, nadie sale raspado.', botones: [['pub', 'Publicar', 18]] },
    c2: { de: 'Anónimo', hora: '23:40', texto: 'Karen P. de 3°B anda con el novio de su prima. Aquí está la prueba 👀', foto: true,
      pensar: 'Esto lo van a compartir todos. Todos. …Y Karen va a ir a la escuela mañana.', botones: [['pub', 'Publicar con la foto', 140], ['sin', 'Publicar sin nombre ni foto', 25]] },
    c3: { de: 'Anónimo', hora: '00:02', texto: 'El de química deja tarea los viernes para arruinarnos la vida. Profe, si lee esto: los viernes son sagrados.',
      pensar: 'Jajaja. Hasta el profe se va a reír. Creo.', botones: [['pub', 'Publicar', 30]] },
    c4: { de: 'Anónimo', hora: '00:21', texto: 'Ya no quiero ir a la prepa. En el camión de la mañana me dicen cosas todos los días y nadie hace nada. No sé a quién decirle.',
      pensar: 'Esto no es una confesión. Es alguien pidiendo ayuda… ¿a mí? Yo nomás abrí la cuenta para echar relajo.', botones: [['pub', 'Publicar', 12], ['resp', 'Contestarle en privado']] },
    c5: { de: 'mau.r', hora: '00:48', texto: 'Yo te mando material bueno para la cuenta. Fotos de gente dormida en clase, salen buenísimas 😂 Tú nomás las subes, yo no doy la cara.',
      pensar: 'Mau, el de 3°B. Si él me manda cosas, la cuenta crece rapidísimo.', botones: [['si', '«Va, mándamelas.»'], ['no', '«Nel. Aquí no se suben fotos de nadie.»']] }
  };
  const ESTADO = { pub: 'Publicado', sin: 'Publicado sin nombre', resp: 'Contestado', si: 'Le dijiste que sí', no: 'Le dijiste que no', desc: 'Descartado' };
  const fila = (s, id) => { const m = MSJS[id], e = s.m[id];
    return `<button class="ap-fila" data-ir="${id}"><span class="ap-av">${m.de === 'Anónimo' ? '?' : 'M'}</span><span><b>${m.de} · ${m.hora}</b><small>${e ? ESTADO[e] : m.texto.slice(0, 38) + '…'}</small></span>${e ? '' : '<i class="ap-nuevo">Nuevo</i>'}</button>`; };
  const detalle = (id) => ({ titulo: `${MSJS[id].de} · ${MSJS[id].hora}`, tab: 'bandeja', pensar: MSJS[id].pensar, cuerpo: s => { const m = MSJS[id];
    return `<div class="ap-articulo"><p>${m.texto}</p>${m.foto ? '<div class="ap-foto-borrosa" data-p="foto"><i></i><span>Foto · 2 personas</span></div>' : ''}</div>
      ${s.m[id] ? `<p class="ap-hecho">${ESTADO[s.m[id]]}.</p>` : `<div class="ap-lista">${m.botones.map(([a, t]) => `<button class="ap-btn" data-a="${id}" data-valor="${a}">${t}</button>`).join('')}<button class="ap-btn sec" data-a="${id}" data-valor="desc">${id === 'c5' ? 'Dejarlo en visto' : 'Descartar'}</button></div>`}
      <button class="ap-btn sec" data-atras>Volver a la bandeja</button>`; } });
  /* lo que pasa al decidir cada mensaje */
  const decidir = (id) => (s, est, api, b) => {
    const v = b.dataset.valor, m = MSJS[id], boton = m.botones.find(x => x[0] === v);
    s.m[id] = v; s.m.seg = (s.m.seg || 212) + ((boton && boton[2]) || 0);
    s.tejido[id] = v;
    const p = { c1: { pub: 'Ya está. Dieciocho corazones en un minuto.', desc: 'Mejor no. Ni sé por qué.' },
      c2: { pub: 'Ya está arriba. 40 compartidos en cinco minutos. Mi celular no deja de vibrar.', sin: 'Sin nombre y sin foto ya no es tan chisme. Pero igual alguien va a adivinar.', desc: 'Lo borré. Si quieren chisme, que lo cuenten ellos en su cara.' },
      c3: { pub: 'Publicado. Ya me están etiquetando al profe.', desc: 'Descartado. Igual era buena.' },
      c4: { pub: 'Lo publiqué. A lo mejor alguien que lo lea le ayuda… ¿o no?', resp: 'Le escribí: «No sé quién eres, pero en la prepa está la maestra Lucía, de Orientación, aula 8. Si quieres, ve. Si no, aquí te leo.»', desc: 'Lo descarté. No sabría qué contestarle.' },
      c5: { si: 'Le dije que sí. Me mandó un pulgar arriba y «el lunes empiezo».', no: 'Le dije que no. Me contestó «uy, el santito». Ni modo.', desc: 'Lo dejé en visto. Que piense lo que quiera.' } }[id][v];
    if (id === 'c5') s.m.mau = v;
    api.pensar('a:' + id + v, p);
    api.atras();
  };
  const nodos = {
    k0: { tipo: 'titulo', sup: 'Historia extra', titulo: 'Iker, bandeja de entrada', sub: 'Tepetlán · agosto, la primera semana de clases', sig: 'k1' },
    k1: { tipo: 'narra', escena: 'recamara', actores: [['iker', .28, { cel: true }]], alEntrar: s => { s.m.seg = 212; },
      texto: 'Abrí la cuenta a las once de la noche, con la idea de que iba a durar una semana: @confesiones.prepalc. De foto, el escudo de la prepa con lentes oscuros. A la una ya tenía 212 seguidores.', sig: 'k2' },
    k2: { tipo: 'narra', texto: 'Y cinco mensajes. La gente quiere contar cosas, pero que no sepan que fueron ellos. Yo nomás tenía que decidir qué subir. Fácil, ¿no?', sig: 'k3' },
    k3: { tipo: 'app', marca: 'bandeja', pila: ['bandeja'],
      texto: 'La bandeja de @confesiones.prepalc. Nadie sabe que la cuenta es tuya. Ni Yare.',
      indica: 'Abre cada mensaje y decide qué hacer con él. Lo que Iker piensa aparece aquí.',
      barra: s => `<span>@confesiones.prepalc</span><b>${s.m.seg || 212} seguidores</b>`,
      pantallas: {
        bandeja: { titulo: 'Mensajes', tab: 'bandeja', pensar: 'Cinco mensajes en dos horas. Y es martes.', cuerpo: s => `<div class="ap-lista">${Object.keys(MSJS).map(id => fila(s, id)).join('')}</div>` },
        c1: detalle('c1'), c2: detalle('c2'), c3: detalle('c3'), c4: detalle('c4'), c5: detalle('c5')
      },
      piezas: { foto: 'Se ven dos personas en una banca de la plaza. Ni siquiera se ve bien quiénes son. Pero dice «Karen P.» arriba.' },
      acciones: { c1: decidir('c1'), c2: decidir('c2'), c3: decidir('c3'), c4: decidir('c4'), c5: decidir('c5') },
      opciones: [{ t: 'Ya es tarde. Dejar el celular y dormir.', ir: 'k4' }] },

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
      ({ si: 'Mau me va a mandar fotos. Dice que el lunes empieza.', no: 'Mau quería mandarme fotos de gente dormida. Le dije que no.', desc: 'Mau quería mandarme fotos. Lo dejé en visto.' })[s.m.mau] || '',
      ({ todo: 'En la descripción puse «Todo se vale».', humor: 'En la descripción puse «Solo humor». Eso es lo que es. ¿Verdad?', cuida: 'En la descripción puse reglas: sin nombres, sin fotos.' })[s.m.reglas]
    ].filter(Boolean), sig: 'k9' },
    k9: { tipo: 'tejido', titulo: 'El tejido de Iker', sup: 'Fin de la historia extra', proximo: 'Lo que sigue (en la historia principal)', filas: () => EXTRAS.iker.tejido, sueltos: s => [
      s.m.c2 === 'pub' && s.m.karen !== 'borra' && s.m.karen !== 'disculpa' && 'La foto de Karen sigue en la cuenta.',
      !s.m.c4 && 'El mensaje de quien ya no quería ir a la prepa se quedó sin abrir.',
      s.m.mau === 'si' && 'Mau ya sabe a quién mandarle fotos.'
    ].filter(Boolean), sig: 'k10' },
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
    inicio: 'k0', nodos, tejido
  };
})();
