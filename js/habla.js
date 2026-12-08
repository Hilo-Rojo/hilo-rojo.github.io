/* Hilo Rojo · Habla con Yare (se abre al terminar la historia principal; «Necesito ayuda» está siempre en el menú).
   Sin IA y sin internet: eliges qué te pasa y Yare te cuenta un caso real publicado (nunca como si le hubiera pasado
   a ella), qué se puede hacer, a quién acudir y de dónde lo sacó. Si alguien está en peligro, primero la ayuda real.
   - Los casos y las cifras salen de las fuentes de cada tema (revisadas en diciembre de 2026). Si se agrega un tema,
     solo con casos verificados y su fuente; nada inventado.
   - No se guarda nada de lo que se elige aquí.
   Dos modos: «Me está pasando algo» (casos reales, qué hacer, a quién acudir) y «Tú decides» (HISTORIAS inventadas).
   Habla.abrir() abre la ventana (Habla.abrir('ayuda') va directo a los números); Habla.disponible() dice si ya se terminó la historia (Libreta guarda los finales). */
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

  /* ---------- Tú decides: historias inventadas (pero que pasan) ----------
     Yare cuenta y el jugador decide. No hay respuesta correcta: cada opción cuesta algo y deja algo (costo / queda).
     Nada de clichés de quiz; dilemas donde ayudar o cuidarte también te cuesta con los tuyos. Sin finales catastróficos.
     Cada historia: intro, p1 { pregunta, ops: [{ t, pasa, luego? | costo, queda }] }, cierre (lo que piensa Yare), tema (ayuda real). */
  const HISTORIAS = [
    { id: 'ranking', titulo: 'El ranking', tema: 'acoso',
      intro: ['Esta es inventada, pero pasa más de lo que crees.',
        'Imagínate que estás en un grupo de WhatsApp con tus cinco amigos de siempre. Se llama «Los de atrás» porque se sientan hasta atrás desde primero.',
        'Un jueves en la noche, Jona, tu mejor amigo desde la secundaria, manda un «ranking» de las chavas del salón: fotos sacadas de sus perfiles, con calificación y comentarios.',
        'Todos mandan risas. Uno agrega a otra chava a la lista. Y tú tienes el chat abierto.'],
      p1: { pregunta: '¿Qué haces?', ops: [
        { t: 'Mandar un «ya bájenle» en el grupo',
          pasa: ['Kevin contesta: «uy, ya salió el sermón».', 'Jona te manda un sticker de payaso. Nadie más dice nada y el ranking sigue ahí.', 'En la mañana, Kevin te escribe en privado: «neta qué bueno que dijiste algo, yo no me animé».'],
          luego: { pregunta: 'El sábado hay carne asada en casa de Jona y no te invitan. ¿Qué haces?', ops: [
            { t: 'Hablar con Jona en persona', pasa: ['Te dice que «era broma» y que te pusiste muy intenso frente a todos.', 'Le dices que la broma eran fotos de personas reales que no sabían. Se queda callado.', 'Tampoco te invita la siguiente vez. Pero el lunes borra el ranking.'],
              costo: 'La carne asada y un rato largo de incomodidad con tu mejor amigo.', queda: 'El ranking ya no existe. Y Kevin sabe que no es el único que piensa así.' },
            { t: 'Dejarlo así y juntarte con otros', pasa: ['Pasas el sábado en tu casa viendo las historias de la carne asada.', 'El lunes todo sigue como si nada, nomás que ya no te pasan la tarea en el grupo.'],
              costo: 'Un grupo de amigos de años, que se va enfriando sin pleito.', queda: 'Lo que dijiste se quedó dicho. Y descubres quién te escribe aunque no estés en el grupo.' }] } },
        { t: 'Salirte del grupo sin decir nada',
          pasa: ['Nadie pregunta por qué. Jona te escribe «¿y tú qué?» y le dices que se te llenó la memoria.', 'El ranking sigue circulando. Ya no lo ves, pero sabes que está.'],
          luego: { pregunta: 'Dos semanas después, Itzel, una de las del ranking, te pregunta en el pasillo: «¿tú estabas en ese grupo?». ¿Qué le dices?', ops: [
            { t: 'La verdad: que estabas y te saliste', pasa: ['Se te queda viendo. «¿Y por qué no dijiste nada?»', 'No tienes una buena respuesta. Te pide la captura, si todavía la tienes.'],
              costo: 'Aguantar la pregunta de Itzel. Y que Jona se entere de que hablaste.', queda: 'Itzel tiene algo con qué ir a Orientación, y sabe que no se lo estaba imaginando.' },
            { t: 'Que no sabes de qué habla', pasa: ['Asiente y se va.', 'Al día siguiente alguien más le pasa una captura del grupo: tu nombre sale en la lista de participantes.'],
              costo: 'Itzel ya no te habla. No por lo que hiciste, sino por lo que le dijiste.', queda: 'Con Jona no se rompió nada. Eso sí.' }] } },
        { t: 'Tomar captura y mandársela a una de ellas',
          pasa: ['Se la mandas a Itzel, que va en tu taller. Te contesta «gracias» y luego nada.', 'Al día siguiente Itzel va a Orientación. En la tarde llaman a los del grupo.', 'Jona te alcanza en el pasillo: «nomás seis teníamos eso».'],
          luego: { pregunta: 'En la noche Jona te escribe: «¿fuiste tú?». ¿Qué contestas?', ops: [
            { t: '«Sí. Eran fotos de gente que no sabía.»', pasa: ['Te deja en visto. Al día siguiente te sacan del grupo y Kevin te dice que «así no se hacen las cosas».', 'Una semana después, Jona te saluda de lejos. Todavía no es lo mismo.'],
              costo: 'El grupo. Y que algunos te vean como quien acusa.', queda: 'Itzel y las demás saben quién les avisó. Y no tienes que cuidar ninguna mentira.' },
            { t: '«No, ¿cómo crees?»', pasa: ['Te cree a medias. En Orientación le preguntan a Itzel de dónde sacó la captura, y tiene que decir tu nombre.', 'Ahora Jona está enojado por dos cosas.'],
              costo: 'La confianza de Jona, más por la mentira que por la captura.', queda: 'El ranking se borró y nadie lo volvió a hacer en ese salón.' }] } }] },
      cierre: ['En historias así nadie te aplaude por lo que haces bien. A veces solo te quedas con saber de qué lado estuviste.',
        'Y quien manda el ranking casi nunca se ve como alguien que acosa. Se ve como tu amigo. Por eso cuesta.'] },

    { id: 'contrasena', titulo: 'Tu contraseña, por favor', tema: 'cuenta',
      intro: ['Esta también es inventada.',
        'Llevas cuatro meses con Ale. Te gusta mucho: es de esas personas que se acuerdan de lo que le contaste hace semanas.',
        'Un domingo, viendo una peli en su casa, te dice: «oye, ¿y si nos pasamos las contraseñas? Así no hay secretos. Yo te doy la mía».',
        'Lo dice tranquilo, sonriendo. Ya tiene su celular desbloqueado en la mano.'],
      p1: { pregunta: '¿Qué haces?', ops: [
        { t: 'Dársela: no tienes nada que esconder',
          pasa: ['Ale sonríe y te da la suya. Esa noche ves que alguien le dio like a una foto vieja tuya desde tu propia cuenta. «Jaja, fui yo.»', 'Una semana después te pregunta quién es Dani y por qué le contestas tan rápido.'],
          luego: { pregunta: 'Dani es de tu equipo de química. Ale quiere que dejes de hablarle. ¿Qué haces?', ops: [
            { t: 'Cambiar tu contraseña y decirle por qué', pasa: ['«O sea que sí tienes algo que esconder.» Se enoja dos días.', 'Al tercero te dice que tiene miedo de que lo dejes. Platican largo. No la vuelve a pedir, aunque de vez en cuando pregunta.'],
              costo: 'Dos días de pleito y una duda que no se va del todo.', queda: 'Tu cuenta vuelve a ser tuya, y Ale sabe dónde está tu límite.' },
            { t: 'Dejar de hablarle a Dani para que no haya pleito', pasa: ['Dani no entiende por qué ya no contestas. Hacen el proyecto cada quien por su lado.', 'Ale está contento. Un mes después pregunta por tu primo.'],
              costo: 'Una amistad. Y la idea de que tienes que explicar con quién hablas.', queda: 'Paz en la relación. Por ahora.' }] } },
        { t: 'Decirle que no: confías, pero cada quien la suya',
          pasa: ['Se le borra la sonrisa. «Ok.» La peli sigue, pero ya nadie se ríe.', 'En la noche te manda: «si no tienes nada que esconder no sé por qué te pusiste así».'],
          luego: { pregunta: 'Tus amigos te dicen: «ya dásela, no exageres, es normal». ¿Qué haces?', ops: [
            { t: 'Mantenerte, y hablarlo en persona', pasa: ['Le dices que no es por esconder algo: tu cuenta es tuya, igual que la suya es suya.', 'Se queda pensando. «Me engañaron una vez y me enteré por el celular», te dice. Es la primera vez que lo cuenta.'],
              costo: 'Una semana rara, y que tus amigos piensen que exageras.', queda: 'Una plática de verdad sobre lo que le da miedo. Y tu contraseña sigue siendo solo tuya.' },
            { t: 'Dársela para que se acabe el pleito', pasa: ['Se contenta en minutos. Te da su contraseña también, aunque nunca la usas.', 'Desde entonces, a veces encuentras chats abiertos que tú no abriste.'],
              costo: 'La sensación de que alguien más lee tus pláticas.', queda: 'Se acabó el pleito. Y es cierto que se quieren.' }] } },
        { t: 'Cambiar de tema con una broma',
          pasa: ['«Mi contraseña es "ale-es-lo-máximo"», le dices. Se ríe.', 'Dos semanas después lo vuelve a pedir, ya sin reírse: «¿por qué siempre te sales por la tangente?».'],
          costo: 'Que la pregunta regrese, cada vez más seria.', queda: 'Tiempo para pensar qué quieres contestar.' }] },
      cierre: ['Pedir la contraseña casi nunca se ve como control. Se ve como amor, o como miedo. Y muchas veces sí es miedo.',
        'Pero una contraseña compartida no da confianza: da acceso. La confianza es otra cosa.'] },

    { id: 'rio', titulo: 'La foto del río', tema: 'foto',
      intro: ['Inventada, pero seguro te suena.',
        'El sábado fueron al río con tu grupo. Tomaste la mejor foto del día: los siete saltando del puente, todos en el aire. La subes y en una hora tiene más likes que cualquier cosa que hayas subido.',
        'En la noche te escribe Abril, que sale en la foto: «¿la puedes bajar porfa? mis papás creen que estaba en casa de mi tía».'],
      p1: { pregunta: '¿Qué haces?', ops: [
        { t: 'Bajarla',
          pasa: ['Brayan, que también sale, te escribe: «noo, ¿por qué la borraste? era la mejor».', 'Le dices que Abril te lo pidió. «Pues que la recorten a ella y ya.»'],
          luego: { pregunta: 'Brayan quiere que la vuelvas a subir sin Abril. Pero Abril está en medio. ¿Qué haces?', ops: [
            { t: 'Preguntarle a Abril si la subes con un sticker encima', pasa: ['Dice que sí, que con el sticker no hay bronca.', 'La foto vuelve, con menos likes. Brayan dice que «ya no es lo mismo».'],
              costo: 'La foto de tu vida, con un corazón gigante en medio.', queda: 'Abril te va a confiar la próxima foto. Y ya preguntas antes de subir.' },
            { t: 'No subirla: que se quede en tu galería', pasa: ['Brayan la sube completa desde su cuenta. Tú se la habías pasado al grupo de los siete.', 'Abril te escribe: «¿se la pasaste tú?».'],
              costo: 'Que Abril dude de ti, aunque hiciste lo que te pidió.', queda: 'Algo que no sabías: cuando mandas una foto a un grupo, ya no es solo tuya.' }] } },
        { t: 'Recortarla tú, sin preguntarle',
          pasa: ['Recortas a Abril y la vuelves a subir. Queda bien, casi no se nota.', 'Pero en la orilla se ve su brazo, con la pulsera tejida que nadie más tiene.'],
          luego: { pregunta: 'Su prima la reconoce y le dice a su mamá. Abril te escribe muy enojada. ¿Qué haces?', ops: [
            { t: 'Bajarla y pedirle perdón', pasa: ['Te contesta «ya para qué».', 'Una semana después te pide la foto completa, para ella.'],
              costo: 'Un pleito con Abril y su castigo, que en parte es tuyo.', queda: 'Ella sabe que la escuchaste, aunque tarde.' },
            { t: 'Decirle que tú no tienes la culpa de que ella mienta', pasa: ['Es cierto que ella mintió. También es cierto que te pidió algo y no lo hiciste.', 'Abril se sale del grupo de los siete.'],
              costo: 'Abril. Y el grupo se parte en dos.', queda: 'Tu foto sigue arriba.' }] } },
        { t: 'Dejarla: nadie de su familia te sigue',
          pasa: ['Es cierto, su familia no te sigue. Pero su tía sí sigue a Brayan, y Brayan compartió tu foto en sus historias.', 'A las once de la noche, Abril te escribe: «ya me vieron».'],
          costo: 'Abril castigada un mes, y una amiga que ya no te manda fotos.', queda: 'Los likes. Siguen ahí.' }] },
      cierre: ['En una foto de grupo, cada quien tiene su razón para no querer salir. No siempre te la dicen, y no siempre es una buena razón.',
        'Pero la foto es de todos los que salen en ella. Preguntar antes de subirla cuesta diez segundos.'] },

    { id: 'sofi', titulo: 'Lo que te contó Sofi', tema: 'fotos',
      intro: ['Esta es inventada, y es de las que más cuestan.',
        'Tu amiga Sofi lleva semanas contenta. Te cuenta que conoció a alguien en un juego en línea: Marco, de 21, que estudia en Monterrey. «Es súper lindo, me entiende mejor que nadie.»',
        'Hoy te enseña el chat. Marco le pide fotos «nomás para él» y le dice que no le cuente a nadie, que la gente no entendería lo suyo.',
        '«Prométeme que no le vas a decir a nadie», te dice Sofi. «Neta. Si dices algo, ya no te cuento nada.»'],
      p1: { pregunta: '¿Qué haces?', ops: [
        { t: 'Prometérselo y guardar el secreto',
          pasa: ['Sofi se relaja. Te sigue contando todo, y por eso ves cómo cambian los mensajes.', 'Dos semanas después, Marco ya no le pide fotos: le pide que no lo bloquee, porque «tiene las que ya le mandó».'],
          luego: { pregunta: 'Sofi está asustada, pero te vuelve a pedir que no digas nada. ¿Qué haces?', ops: [
            { t: 'Decirle a un adulto, aunque se enoje', pasa: ['Vas con la orientadora y le cuentas lo que sabes. Llaman a la mamá de Sofi y reportan la cuenta de Marco.', 'Sofi no te habla en un mes. Un día te deja una nota en la banca: «gracias. todavía estoy enojada».'],
              costo: 'Un mes sin tu amiga, y romper una promesa.', queda: 'Sofi ya no está sola con eso.' },
            { t: 'Ayudarla a bloquearlo y reportarlo, sin adultos', pasa: ['Lo bloquean y lo reportan en el juego. Al día siguiente Marco le escribe desde otra cuenta.', 'Sofi no duerme bien en semanas. Tú tampoco.'],
              costo: 'Cargar con algo demasiado pesado para dos personas de 16.', queda: 'Sofi sabe que estás con ella. Pero saben que no se acabó.' }] } },
        { t: 'Decirle que eso no se lo puedes prometer',
          pasa: ['«Pensé que estabas de mi lado.» Se va enojada.', 'Esa noche le escribes: «no le voy a decir a nadie hoy. pero ¿me dejas ver lo que te manda?».'],
          luego: { pregunta: 'Sofi te manda capturas. Marco ya le había pedido una foto con el uniforme de la prepa. ¿Qué haces?', ops: [
            { t: 'Ir con ella con un adulto que ella escoja', pasa: ['Escoge a su tía, la que no la regaña. La tía las acompaña a reportarlo.', 'Sofi se siente tonta. Le dices que la tonta no es quien cae: es quien engaña.'],
              costo: 'Una noche horrible, y que Sofi ya no tenga a «alguien que la entiende».', queda: 'Sofi escogió con quién ir. Eso le regresó un poco de control.' },
            { t: 'Esperar a que ella se decida', pasa: ['Pasan diez días. Sofi le manda la foto «para que no se enoje».', 'Te lo cuenta llorando. Ahora sí van con alguien.'],
              costo: 'Diez días que se sintieron como meses.', queda: 'Sofi te tuvo cerca cuando por fin quiso hablar.' }] } },
        { t: 'Decirle a un adulto ese mismo día',
          pasa: ['Le cuentas a tu mamá, que habla con la mamá de Sofi esa misma tarde.', 'Sofi se entera de que fuiste tú. «Te lo conté a ti, no a todo el mundo.»'],
          costo: 'Tu amistad con Sofi, por un buen rato. Tal vez para siempre.', queda: 'Marco no tiene ninguna foto de Sofi.' }] },
      cierre: ['Cuando alguien te pide guardar un secreto que lo pone en peligro, cualquier camino duele. No es una prueba de lealtad: es una trampa que puso otra persona.',
        'Quien pide fotos y pide silencio casi siempre sabe lo que hace. Y casi nunca es quien dice ser.'] },

    { id: 'primo', titulo: 'El favor de tu primo', tema: null,
      intro: ['Inventada, pero en México pasa seguido.',
        'Tu primo Rubén, el que te defendía cuando eras chico, te pide un favor: «¿me prestas tu cuenta del banco? Me van a depositar un dinero de un trabajo y la mía está bloqueada. Nomás me lo pasas y te dejo 300».',
        'Tu mamá está en la cocina y lo oyó: «¿pues qué tiene? Es tu primo».'],
      p1: { pregunta: '¿Qué haces?', ops: [
        { t: 'Prestarle la cuenta',
          pasa: ['Te llegan 6,000 pesos de alguien que no conoces. Le pasas 5,700 a Rubén. Fácil.', 'A la semana llega otro depósito, y otro. Rubén ya no pregunta: nomás te avisa.'],
          luego: { pregunta: 'El banco te bloquea la cuenta: hay una reclamación por fraude. ¿Qué haces?', ops: [
            { t: 'Ir al banco con tu mamá y contar todo', pasa: ['Explicas de dónde venía el dinero y enseñas los chats con Rubén.', 'Tu cuenta sigue congelada mientras investigan. Rubén dice que «tú tampoco preguntaste».'],
              costo: 'Tu cuenta, meses de vueltas al banco y una familia que se pelea en la cena.', queda: 'Quedó por escrito que no eras tú quien estafaba.' },
            { t: 'Pedirle a Rubén que lo arregle él', pasa: ['Te dice que no pasa nada, que así pasa a veces.', 'No pasa nada… hasta que el banco te pide regresar un dinero que ya no tienes.'],
              costo: 'Un problema con el banco a tu nombre, a los 17.', queda: 'Rubén todavía te saluda en las fiestas.' }] } },
        { t: 'Preguntarle de qué trabajo es el dinero',
          pasa: ['«Ay, de unos clientes, no seas así.» No te dice cuáles.', 'Tu mamá te ve raro: «¿cómo le vas a preguntar eso a tu primo?».'],
          luego: { pregunta: 'Rubén insiste: «es la última vez que te pido algo». ¿Qué haces?', ops: [
            { t: 'Decirle que no', pasa: ['Se enoja y se lo cuenta a tu tía. En la comida del domingo nadie te pasa las tortillas.', 'Un mes después, en las noticias hablan de cuentas de jóvenes usadas para mover dinero de fraudes. Tu mamá no dice nada, pero ese día te sirve primero.'],
              costo: 'Un domingo muy largo y un primo que ya no te defiende.', queda: 'Tu cuenta y tu nombre, limpios.' },
            { t: 'Prestársela solo una vez', pasa: ['La «única vez» llega con 15,000 pesos.', 'Dos días después, una señora te escribe: «¿por qué me robaste?».'],
              costo: 'Leer el nombre de la señora a la que le quitaron ese dinero.', queda: '300 pesos.' }] } },
        { t: 'Decirle que no, de entrada',
          pasa: ['«No manches, ni que fuera tanto.» Tu mamá dice que la vas a dejar mal con su hermana.', 'Rubén le pide la cuenta a otro primo, el de 15.'],
          costo: 'Quedar como quien no echa la mano en la familia.', queda: 'Tu cuenta. Y la duda de si debiste avisarle al de 15.' }] },
      cierre: ['Prestar tu cuenta parece un favor chiquito. Pero para el banco y para la ley, ese dinero pasó por ti.',
        'Y quien pide ese favor casi nunca es un desconocido: es alguien que te quiere y que sabe que no le vas a decir que no.'] },
  ];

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
  const op = (attr, texto, clase = '') => `<button type="button" class="hb-op ${clase}" ${attr}>${esc(texto)}</button>`;
  const temas = () => `<div class="hb-ops">${TEMAS.map(t => op(`data-tema="${t.id}"`, t.boton)).join('')}${op('data-tema="ya"', YA.boton, 'hb-ya')}</div>`;

  /* modo: 'ayuda' (desde el menú, aunque no se haya terminado la historia: primero los números) o nada. */
  function abrir(modo) {
    if (document.querySelector('.habla-capa')) return;
    const completo = disponible(); // «Tú decides» es la recompensa de terminar la historia; la ayuda está siempre
    const capa = document.createElement('div');
    capa.className = 'extras-capa habla-capa';
    capa.innerHTML = `<div class="extras-caja habla-caja" role="dialog" aria-label="Habla con Yare">
      <div class="hb-cab">${Personajes.retrato('yare', { clase: 'hb-retrato' })}<div><p class="sup">${completo ? 'Al terminar la historia' : 'Ayuda'}</p><h2>Habla con Yare</h2></div></div>
      <p class="hb-aviso">Yare es un personaje. Cuando te cuenta casos reales, siempre te dice de dónde salen; cuando una historia es inventada, te lo dice. No es una persona ni una profesional, y nada de lo que elijas aquí se guarda.</p>
      <div class="hb-chat" aria-live="polite"></div>
      <div class="hb-abajo"></div>
      <button class="boton vacio" data-a="cerrar">Volver</button></div>`;
    document.body.appendChild(capa);
    requestAnimationFrame(() => capa.classList.add('visible'));
    const chat = capa.querySelector('.hb-chat'), abajo = capa.querySelector('.hb-abajo');
    let turno = 0; // si se cierra o se elige otra cosa a media respuesta, lo anterior deja de escribir
    let siguiente = null; // qué hacer con la opción que se toque en una historia
    const oidas = new Set();
    const bajar = (n) => n?.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth', block: 'nearest' });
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
    const opciones = (pregunta, html) => { abajo.innerHTML = `<p class="hb-pregunta">${esc(pregunta)}</p><div class="hb-ops">${html}</div>`; bajar(abajo.firstElementChild); abajo.querySelector('.hb-op')?.focus({ preventScroll: true }); };
    const otraCosa = () => (completo ? op('data-modo="historias"', 'Cuéntame una historia y yo decido') : '');
    const listaHistorias = () => HISTORIAS.map(h => op(`data-hist="${h.id}"`, oidas.has(h.id) ? `${h.titulo} · ya la oíste` : h.titulo, oidas.has(h.id) ? 'hb-oida' : '')).join('');
    const menuInicio = () => opciones('¿Qué hacemos?', `${op('data-modo="temas"', 'Me está pasando algo')}${otraCosa()}${op('data-tema="ya"', YA.boton, 'hb-ya')}`);

    async function elegir(id) {
      const t = id === 'ya' ? YA : TEMAS.find(x => x.id === id);
      if (!t) return;
      const mio = ++turno; siguiente = null;
      abajo.innerHTML = '';
      chat.insertAdjacentHTML('beforeend', burbuja(t.boton, true));
      if (id === 'ya') chat.insertAdjacentHTML('beforeend', t.yare.map(l => burbuja(l)).join('')); // en una emergencia, sin esperar a que «escriba»
      else if (!await decir(t.yare, mio)) return;
      abajo.innerHTML = `${tarjetas(t)}<p class="hb-pregunta">¿Quieres contarme otra cosa?</p>${temas()}${completo ? `<div class="hb-ops hb-mas">${otraCosa()}</div>` : ''}`;
      bajar(abajo.firstElementChild);
    }

    async function verTemas() {
      const mio = ++turno; siguiente = null; abajo.innerHTML = '';
      chat.insertAdjacentHTML('beforeend', burbuja('Me está pasando algo', true));
      if (await decir(['Cuéntame. Elige lo que más se parezca.'], mio)) { abajo.innerHTML = `<p class="hb-pregunta">¿Qué está pasando?</p>${temas()}`; bajar(abajo.firstElementChild); abajo.querySelector('.hb-op')?.focus({ preventScroll: true }); }
    }

    async function verHistorias(primera) {
      const mio = ++turno; siguiente = null; abajo.innerHTML = '';
      if (primera) {
        chat.insertAdjacentHTML('beforeend', burbuja('Cuéntame una historia y yo decido', true));
        if (!await decir(['Va. Te cuento algo inventado, de lo que sí pasa, y tú decides qué harías.', 'No hay respuesta correcta: cada opción te cuesta algo y te deja algo. Como en la vida, pues.'], mio)) return;
      }
      opciones('¿Cuál te cuento?', listaHistorias());
    }

    async function contar(id) {
      const h = HISTORIAS.find(x => x.id === id);
      if (!h) return;
      const mio = ++turno; siguiente = null; abajo.innerHTML = '';
      chat.insertAdjacentHTML('beforeend', burbuja(h.titulo, true));
      if (!await decir(h.intro, mio)) return;
      const preguntar = (p) => {
        opciones(p.pregunta, p.ops.map((o, i) => op(`data-op="${i}"`, o.t)).join(''));
        siguiente = async (i) => {
          const o = p.ops[i];
          if (!o) return;
          siguiente = null; abajo.innerHTML = '';
          chat.insertAdjacentHTML('beforeend', burbuja(o.t, true));
          if (!await decir(o.pasa, mio)) return;
          if (o.luego) return preguntar(o.luego);
          oidas.add(h.id);
          chat.insertAdjacentHTML('beforeend', `<section class="hb-tarjeta hb-saldo"><div><h3>Te costó</h3><p>${esc(o.costo)}</p></div><div><h3>Te quedó</h3><p>${esc(o.queda)}</p></div></section>`);
          bajar(chat.lastElementChild);
          await espera(900);
          if (!await decir(h.cierre, mio)) return;
          const faltan = HISTORIAS.some(x => !oidas.has(x.id));
          opciones(faltan ? '¿Te cuento otra?' : 'Ya te las conté todas. ¿Quieres oír otra vez alguna?', `${listaHistorias()}
            ${h.tema ? op(`data-tema="${h.tema}"`, 'Esto me está pasando de verdad', 'hb-real') : op('data-modo="temas"', 'Esto me está pasando de verdad', 'hb-real')}
            ${op('data-tema="ya"', YA.boton, 'hb-ya')}`);
        };
      };
      preguntar(h.p1);
    }

    (async () => {
      if (modo === 'ayuda') return elegir('ya');
      const mio = turno;
      const hola = completo
        ? ['Hola. Ya me conoces: soy Yare, la de la historia.',
          'Podemos hacer dos cosas. Si algo de lo que viviste en la historia te está pasando de verdad, a ti o a alguien que conoces, cuéntame: te digo lo que le pasó a otras personas, qué se puede hacer y a quién acudir.',
          'O te cuento una historia inventada, de las que sí pasan, y tú decides qué harías.']
        : ['Hola. Soy Yare.', 'Si algo te está pasando de verdad, a ti o a alguien que conoces, cuéntame: te digo qué se puede hacer y a quién acudir.'];
      if (await decir(hola, mio)) menuInicio();
    })();
    const cerrar = () => { turno++; siguiente = null; capa.classList.remove('visible'); removeEventListener('keydown', tecla, true); setTimeout(() => capa.remove(), 350); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } };
    addEventListener('keydown', tecla, true);
    capa.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('a')) return; // llamar o abrir una fuente: lo hace el navegador
      const b = e.target.closest('[data-tema], [data-modo], [data-hist], [data-op]');
      if (b?.dataset.tema) return elegir(b.dataset.tema);
      if (b?.dataset.modo === 'temas') return verTemas();
      if (b?.dataset.modo === 'historias') return verHistorias(true);
      if (b?.dataset.hist) return contar(b.dataset.hist);
      if (b?.dataset.op && siguiente) return siguiente(+b.dataset.op);
      if (e.target === capa || e.target.closest('[data-a="cerrar"]')) cerrar();
    });
    capa.querySelector('[data-a="cerrar"]').focus({ preventScroll: true });
  }

  return { abrir, disponible, TEMAS, HISTORIAS };
})();
