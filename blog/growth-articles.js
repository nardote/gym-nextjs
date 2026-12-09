export const growthCategory = 'Crecimiento del gimnasio'

function growthArticle(slug, title, alt, summary, paragraphs, firstStep) {
  return {
    slug,
    title,
    category: growthCategory,
    summary,
    image: { src: `/blog/crecimiento/${slug}.webp`, alt },
    paragraphs,
    firstStep
  }
}

export const growthArticles = [
  growthArticle(
    'gimnasio-en-el-barrio',
    'Cómo conseguir que más personas del barrio conozcan tu gimnasio',
    'La encargada del gimnasio recibe a dos vecinos en la entrada.',
    'Ayudá a tus vecinos a encontrar el gimnasio, conocer los horarios y animarse a hacer una primera visita.',
    [
      'Cuando alguien busca dónde entrenar, necesita resolver preguntas simples. Quiere saber qué tan cerca le queda, si puede ir en su horario y cómo se sentiría entrando por primera vez. Tu ficha de Google y tus redes pueden responder esas preguntas antes de que la persona te escriba.',
      'Revisá que la dirección, los horarios y el contacto estén actualizados. Subí fotos reales de la entrada y de los espacios de entrenamiento. Si ofrecés clases, publicá los horarios y explicá cuáles son aptas para quienes recién empiezan. También podés invitar a los socios a compartir una reseña honesta sobre su experiencia.'
    ],
    'Buscá tu gimnasio desde el celular como si fueras un vecino. Si te cuesta encontrar cómo llegar, cuánto cuesta o cómo reservar una visita, ya tenés una mejora concreta para hacer.'
  ),
  growthArticle(
    'consultas-whatsapp',
    'Cómo convertir consultas de WhatsApp en visitas',
    'Una recepcionista responde un mensaje mientras llega un visitante al gimnasio.',
    'Respondé las consultas con claridad y ofrecé un horario concreto para conocer el gimnasio.',
    [
      'Cuando alguien pregunta «¿Cuánto sale?», respondé el precio de forma clara y ayudalo a dar el próximo paso. Podés decirle «El plan mensual sale $X e incluye sala de musculación. Si querés conocer el gimnasio, hoy puedo mostrarte el espacio a las 18 o mañana a las 10. ¿Qué horario te queda mejor?».',
      'Si la persona te cuenta por qué quiere entrenar, usá esa información para orientarla. A alguien que vuelve después de mucho tiempo le puede servir saber quién lo va a recibir y cómo será su primera visita. A quien tiene poco tiempo le interesa saber si puede entrenar en el horario que le queda cómodo.'
    ],
    'Registrá cuántas consultas recibís, cuántas terminan en una visita reservada y cuántas personas efectivamente vienen. Así podés ajustar el paso donde más gente abandona.'
  ),
  growthArticle(
    'clase-de-prueba',
    'Cómo diseñar una clase de prueba que ayude a sumar socios',
    'Una entrenadora guía a un principiante que practica con mancuernas.',
    'Prepará una primera sesión que muestre cómo sería entrenar en tu gimnasio todas las semanas.',
    [
      'Una buena prueba permite que la persona se imagine entrenando en tu gimnasio todas las semanas. Para lograrlo, explicale de antemano cuánto dura, qué tiene que llevar y quién la va a recibir. Al llegar, preguntale si ya entrenó antes y qué espera encontrar.',
      'Adaptá la experiencia a su nivel y mostrá cómo sería un día habitual. Si probó una clase grupal, al final podés señalar qué horarios encajan con su rutina. Si vino a conocer musculación, explicale cómo recibiría orientación en sus próximas visitas.'
    ],
    'Prepará una guía breve para el equipo que cubra la bienvenida, la actividad y el cierre. Terminá con un próximo paso concreto, como elegir un horario para volver o revisar el plan que mejor se ajuste a su semana.'
  ),
  growthArticle(
    'habito-socios-nuevos',
    'Cómo ayudar a los socios nuevos a sostener el hábito',
    'Una entrenadora y un socio marcan dos visitas en un calendario semanal.',
    'Acompañá a cada socio desde la inscripción hasta sus primeras semanas de entrenamiento.',
    [
      'La inscripción resuelve el acceso. En las primeras semanas, tu trabajo es ayudar al socio a encontrar un horario en el que realmente pueda entrenar y a entender qué hacer cuando llega. Eso puede empezar con una charla breve y dos visitas agendadas en el momento del alta.',
      'Después de la primera semana, preguntale cómo le fue. Si todavía no vino, averiguá qué se interpuso. Tal vez necesite otro horario, una explicación sobre cómo reservar o que alguien lo acompañe durante la primera sesión.'
    ],
    'Pedile a una persona del equipo que revise las altas de la semana y contacte a quienes todavía no hicieron su primera visita. Registrá los obstáculos que se repiten para mejorar la bienvenida de los próximos socios.'
  ),
  growthArticle(
    'recuperar-socios',
    'Cómo recuperar socios que dejaron de entrenar',
    'Una entrenadora saluda a un socio que vuelve al gimnasio.',
    'Averiguá qué llevó a cada socio a dejar de venir y ofrecé una forma concreta de retomar.',
    [
      'Un socio que dejó de venir puede haber cambiado de horario, perdido el ritmo o tenido una mala experiencia. Antes de ofrecerle una promoción, preguntale qué pasó. Un mensaje sencillo alcanza. «Hola, Sofi. Hace unas semanas que no te vemos por el gimnasio. ¿Cómo venís? Si te gustaría retomar, podemos ayudarte a encontrar un horario que te quede cómodo».',
      'La respuesta te orienta. Si cambió su jornada laboral, mostrá horarios posibles. Si le cuesta volver después de una pausa, ofrecé una visita para reencontrarse con el espacio y ajustar su rutina. Si hubo un problema con el servicio, escuchalo y atendé el reclamo.'
    ],
    'Revisá las últimas bajas y las ausencias prolongadas. Hacé un contacto personalizado y registrá qué motivos se repiten y cuántas personas vuelven a entrenar.'
  ),
  growthArticle(
    'recomendaciones-de-socios',
    'Cómo conseguir más recomendaciones de tus socios',
    'Dos amigos conocen a la instructora antes de sumarse a una clase.',
    'Dales a tus socios una invitación concreta que puedan compartir con alguien que quiera empezar.',
    [
      'La recomendación es más fácil cuando el socio sabe a quién invitar y qué experiencia puede ofrecerle. Una invitación para traer a un amigo a una clase apta para principiantes le da un motivo concreto para compartir tu gimnasio.',
      'Elegí una actividad que el equipo pueda atender bien y un horario con capacidad disponible. Explicá cómo se reserva, qué debe llevar el invitado y quién lo va a recibir. Si decidís sumar un beneficio, mantené las condiciones claras y sencillas.'
    ],
    'Abrí algunos cupos para invitados en una clase y preguntá quién los recomendó al reservar. Después, medí cuántos invitados asistieron y cuántos decidieron inscribirse.'
  ),
  growthArticle(
    'instagram-del-gimnasio',
    'Cómo usar Instagram para que la gente se anime a visitar tu gimnasio',
    'Una instructora graba un recorrido del gimnasio con un celular sobre un trípode.',
    'Mostrá el espacio, el equipo y las clases para que un futuro socio sepa qué esperar cuando llegue.',
    [
      'Muchos contenidos de entrenamiento se pueden ver en cualquier cuenta. Usá Instagram para responder lo que un futuro socio solo puede averiguar sobre tu gimnasio. Mostrá cómo es el ambiente, qué pasa en la primera visita, quién da las clases y qué puede hacer si empieza de cero.',
      'Un video corto desde la puerta hasta la recepción puede ayudar a quien nunca fue. Una presentación de los profes muestra quién va a acompañar al socio. Un calendario de clases con el nivel y la duración ayuda a elegir por dónde empezar. Si aparecen socios en los videos, pediles autorización antes de publicarlos.'
    ],
    'Convertí tres preguntas frecuentes de WhatsApp en tres publicaciones. Cerrá cada una con una acción concreta, como consultar un horario o reservar una visita.'
  ),
  growthArticle(
    'alianzas-barriales',
    'Cómo sumar socios con alianzas en tu barrio',
    'La dueña del gimnasio y un comerciante se dan la mano frente a sus locales.',
    'Probá una actividad con un comercio, club o empresa de la zona para dar a conocer tu gimnasio.',
    [
      'Una alianza funciona cuando ambas partes tienen una razón clara para participar. Una empresa cercana puede querer ofrecer una actividad a su equipo. Un club barrial puede buscar un espacio para una clase complementaria. Tu gimnasio puede aprovechar un horario con capacidad y llegar a personas que trabajan o viven cerca.',
      'Proponé una actividad chica y fácil de coordinar. Por ejemplo, una clase introductoria al mediodía para el personal de un comercio vecino. Acordá de antemano el horario, los cupos, quién recibe las reservas y qué opciones tendrán los participantes si quieren seguir entrenando.'
    ],
    'Elegí un vecino comercial cuya gente pueda aprovechar un horario con espacio. Probá una actividad y evaluá la asistencia y el interés antes de convertirla en un convenio permanente.'
  ),
  growthArticle(
    'abonos-del-gimnasio',
    'Cómo ordenar los abonos para facilitar la inscripción',
    'Una recepcionista muestra tres opciones de abono a un futuro socio.',
    'Presentá abonos claros para que cada persona pueda elegir el que mejor se ajusta a su rutina.',
    [
      'Si cada consulta exige explicar varias combinaciones de horarios, servicios y descuentos, al futuro socio le cuesta saber qué elegir. Revisá los motivos por los que se inscribe la gente y armá opciones que respondan a esas necesidades. Por ejemplo, un abono de sala, uno con clases y uno de horario reducido si tenés capacidad disponible en ciertas franjas.',
      'Mostrá el precio total, qué incluye cada plan, cómo se renueva y si hay matrícula. Antes de lanzar un descuento, revisá cuánto ingreso dejaría cada alta y si el horario ofrecido puede recibir más gente sin deteriorar la experiencia.'
    ],
    'Pedile a alguien que vea tus abonos por primera vez y elija uno para una situación concreta. Las dudas que tenga te muestran qué parte de la oferta conviene aclarar.'
  ),
  growthArticle(
    'medir-crecimiento',
    'Cómo medir si tu gimnasio está creciendo de verdad',
    'La encargada del gimnasio revisa un gráfico de crecimiento y un registro de asistencia.',
    'Seguí las consultas, visitas, altas, bajas y socios activos para entender qué impulsa el crecimiento.',
    [
      'El total de socios activos te dice cómo cerró el mes. Para entender qué lo explica, conviene mirar qué pasó con las consultas, las visitas, las altas y las bajas. Si empezaste con 200 socios, sumaste 25 y perdiste 20, cerraste con 205, siempre que estés contando las reactivaciones dentro de las altas y usando el mismo criterio en todo el período.',
      'También mirá cuánto se usan los distintos horarios. Si las altas se concentran en una franja que ya está llena, el crecimiento puede venir acompañado de más esperas para usar los equipos. Si tenés espacio en otras franjas, podés orientar hacia ellas las visitas de prueba y las alianzas.'
    ],
    'Anotá cada semana cuántas consultas, visitas realizadas, altas, bajas y socios activos hubo. Elegí una mejora a partir de lo que veas. Si hay muchas consultas y pocas visitas, probá cambiar cómo invitás a conocer el gimnasio y medí qué pasa las semanas siguientes.'
  )
]
