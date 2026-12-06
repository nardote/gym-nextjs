const categories = {
  nutrition: 'Alimentación deportiva',
  recovery: 'Recuperación',
  programming: 'Programación',
  preparation: 'Preparación física'
}

function article(slug, category, title, alt, summary, evidence, application, followUp, pmid, citation) {
  return {
    slug,
    category: categories[category],
    title,
    image: { src: `/blog/${slug}.webp`, alt },
    summary,
    evidence,
    application,
    followUp,
    paper: { pmid, citation }
  }
}

export const additionalArticles = [
  article(
    'carbohidratos-antes-de-entrenar', 'nutrition',
    'Qué comer antes de un entrenamiento exigente',
    'Corredora desayunando tostadas y banana antes de salir a entrenar.',
    'Ajustá la comida previa según la duración de la sesión, el horario y lo que ya sabés que tolerás.',
    [
      'La revisión de Burke y colegas describe cómo ajustar la disponibilidad de carbohidratos al objetivo de cada sesión. Una comida previa puede aportar combustible para sesiones intensas o prolongadas. Su aporte depende también de lo que la persona comió durante el resto del día.',
      'El tamaño y el momento de la comida influyen en la tolerancia digestiva. Dos deportistas que hacen la misma sesión pueden preferir opciones diferentes según cuánto tiempo tengan entre comer y empezar.'
    ],
    [
      'Para un fondo temprano, probá una opción familiar como tostadas y banana en una sesión de práctica. Si tenés más tiempo, podés probar una comida habitual con arroz, avena o pan. Ajustá las porciones según el hambre, el horario y la carga prevista.',
      'En el centro, distinguí una clase habitual de una prueba larga o una jornada con varias sesiones. Reservá las pruebas de alimentos y horarios para días de entrenamiento en los que puedas observar el efecto sin presión competitiva.'
    ],
    'Anotá qué comiste, cuánto tiempo pasó hasta el inicio y cómo estuvieron la energía y la tolerancia durante el esfuerzo.',
    '21660838', 'Burke, Hawley, Wong y Jeukendrup (2011). Revisión sobre carbohidratos para el entrenamiento y la competencia. Journal of Sports Sciences.'
  ),
  article(
    'carbohidratos-durante-entrenamiento', 'nutrition',
    'Cómo practicar la alimentación durante sesiones largas',
    'Ciclista de fondo con una botella y un bolso para llevar alimentos.',
    'Ensayá qué fuentes de carbohidratos podés llevar, consumir y tolerar durante una sesión de resistencia.',
    [
      'Jeukendrup revisó la evidencia sobre consumir carbohidratos durante el ejercicio. En esfuerzos prolongados pueden ayudar a sostener el rendimiento. La estrategia cambia con la duración, la intensidad y la capacidad de digerir y absorber lo consumido.',
      'Los protocolos con ingestas altas suelen estudiar sesiones largas y distintas combinaciones de carbohidratos. La tolerancia de una mezcla, una bebida o un gel se conoce mejor probándolo en condiciones parecidas a las de la competencia.'
    ],
    [
      'En una salida larga en bicicleta, elegí una fuente conocida y definí de antemano en qué tramo la vas a probar. Prepará también cómo vas a transportarla y en qué momento es seguro consumirla.',
      'Probá primero en una sesión controlada. Si cambiás la cantidad, mantené la misma fuente y aproximá el ritmo de la sesión anterior para poder comparar cómo te sentiste.'
    ],
    'Anotá duración, alimento o bebida, momento de consumo y molestias digestivas. Mirá si el ritmo cae en el tramo final.',
    '24791914', 'Jeukendrup (2014). Revisión sobre ingesta de carbohidratos durante el ejercicio y nutrición deportiva personalizada. Sports Medicine.'
  ),
  article(
    'hidratacion-tasa-sudoracion', 'nutrition',
    'Cómo estimar cuánto sudás durante el entrenamiento',
    'Entrenador con una botella y una balanza junto a un corredor después de entrenar.',
    'Usá el peso antes y después y la bebida consumida para estimar pérdidas en condiciones concretas.',
    [
      'El posicionamiento de Sawka y colegas sobre reposición de líquidos destaca que las pérdidas de sudor varían entre personas y condiciones. Pesarse antes y después, considerando lo bebido y la orina, permite una estimación práctica.',
      'El calor, la ropa, la duración y la intensidad pueden cambiar la pérdida. Un valor medido en salón climatizado sirve para esa situación y puede diferir mucho de lo observado en una cancha al sol.'
    ],
    [
      'Si la persona está de acuerdo, pesala con ropa seca y comparable antes y después de una sesión. Sumá a la pérdida de peso el líquido que tomó y restá la orina, si hubo. Como aproximación, un kilo de peso equivale a un litro de agua.',
      'Si la pérdida estimada fue de 0,8 litros en una hora, usá ese dato como referencia de esa sesión. En el centro, facilitá pausas, agua accesible y un registro privado para repetir la medición en condiciones distintas.'
    ],
    'Registrá duración, temperatura aproximada, bebida y cambio de peso. Evitá interpretar una sola sesión como un valor fijo para todos los entrenamientos.',
    '17277604', 'Sawka y colegas (2007). Posicionamiento del American College of Sports Medicine sobre ejercicio y reposición de líquidos. Medicine & Science in Sports & Exercise.'
  ),
  article(
    'cafeina-rendimiento-deportivo', 'nutrition',
    'Cafeína antes de entrenar y qué observar al probarla',
    'Taza de café y reloj junto a zapatillas y un bolso de entrenamiento.',
    'Evaluá el posible efecto en el rendimiento junto con la tolerancia y el sueño.',
    [
      'El posicionamiento de Guest y colegas reúne estudios sobre cafeína y rendimiento. Los resultados son más consistentes en resistencia aeróbica y también muestran beneficios en algunas pruebas de fuerza, velocidad y resistencia muscular.',
      'La respuesta varía con la persona, el protocolo y el horario. Algunas personas tienen molestias digestivas, nerviosismo o alteraciones del sueño. Además, el contenido de cafeína del café puede cambiar según la preparación.'
    ],
    [
      'Si ya tomás café y querés observar su efecto, compará dos entrenamientos parecidos en un horario en el que conozcas tu tolerancia. Usá la misma preparación y anotá qué otras bebidas con cafeína consumiste ese día.',
      'Si el único turno disponible es al final de la tarde, incluí el descanso nocturno en la evaluación. Una sesión con mejores números puede acompañarse de una noche de peor sueño.'
    ],
    'Anotá horario, tipo de bebida, ritmo o carga, esfuerzo percibido y calidad del sueño esa noche.',
    '33388079', 'Guest y colegas (2021). Posicionamiento de la International Society of Sports Nutrition sobre cafeína y ejercicio. Journal of the International Society of Sports Nutrition.'
  ),
  article(
    'creatina-fuerza', 'nutrition',
    'Qué aporta la creatina al entrenamiento de fuerza',
    'Cuchara medidora y vaso de agua junto a discos de pesas.',
    'Entendé qué se estudió sobre creatina monohidrato y qué cambios conviene evaluar durante un bloque.',
    [
      'El posicionamiento de Kreider y colegas revisó la creatina monohidrato, la forma más estudiada. La evidencia incluye mejoras en la capacidad de repetir esfuerzos de alta intensidad y en algunas adaptaciones al entrenamiento de fuerza.',
      'Muchos resultados se observan a lo largo de semanas y dependen del programa. Parte del aumento inicial del peso corporal puede reflejar cambios de agua, de modo que el peso por sí solo aporta información limitada sobre ganancia muscular.'
    ],
    [
      'Si un socio pregunta por creatina, empezá por precisar su objetivo. Para alguien que quiere sostener más repeticiones en ejercicios de fuerza, elegí primero una marca de referencia con carga, pausas y técnica repetibles.',
      'Si la persona decide evaluarla con asesoramiento nutricional, acordá un momento para revisar el bloque. Conservá el registro de cambios simultáneos en la rutina, ya que una progresión de carga o más asistencia también pueden explicar lo observado.'
    ],
    'Seguí repeticiones con una carga fija, peso corporal si es pertinente, asistencia y tolerancia a lo largo del bloque.',
    '28615996', 'Kreider y colegas (2017). Posicionamiento sobre seguridad y eficacia de la creatina en el ejercicio, el deporte y la medicina. Journal of the International Society of Sports Nutrition.'
  ),
  article(
    'beta-alanina-esfuerzos-intensos', 'nutrition',
    'En qué esfuerzos se estudió la beta-alanina',
    'Deportista entrenando en una máquina de remo junto a un cronómetro.',
    'Relacioná los resultados de este suplemento con la duración y el tipo de esfuerzo que querés mejorar.',
    [
      'Saunders y colegas reunieron estudios sobre beta-alanina y rendimiento. Los efectos promedio fueron pequeños y dependieron de la duración y de la prueba. Las pruebas de capacidad hasta el agotamiento tendieron a mostrar más beneficio que las pruebas de rendimiento con una meta fijada.',
      'Los protocolos evaluaron suplementación sostenida. La beta-alanina busca aumentar carnosina muscular con el tiempo y una toma aislada antes de una clase responde a una pregunta diferente de la evaluada por esos estudios.'
    ],
    [
      'Antes de considerar un suplemento para un remero, definí si quiere mejorar el tiempo en una distancia o sostener más tiempo un esfuerzo. Usá una prueba parecida al objetivo deportivo como referencia.',
      'Si el deportista ya tiene asesoramiento nutricional, compartí con ese profesional la duración de los esfuerzos, las recuperaciones y el calendario. Un dato de laboratorio puede tener menos valor práctico si el entrenamiento habitual exige esfuerzos de otra duración.'
    ],
    'Compará tiempos o potencia bajo el mismo protocolo y registrá tolerancia y cambios de programación.',
    '27797728', 'Saunders y colegas (2017). Revisión sistemática y metaanálisis de beta-alanina sobre capacidad y rendimiento en ejercicio. British Journal of Sports Medicine.'
  ),
  article(
    'jugo-remolacha-resistencia', 'nutrition',
    'Qué se sabe del jugo de remolacha para esfuerzos de resistencia',
    'Remolachas y un vaso de jugo junto a un casco de ciclismo.',
    'Interpretá qué mostró un ensayo de nitratos y qué tendría que medir un deportista para evaluar su respuesta.',
    [
      'Bailey y colegas compararon jugo de remolacha rico en nitratos con un control en un ensayo cruzado pequeño. Observaron menor costo de oxígeno a intensidad moderada y más tiempo hasta el agotamiento en una prueba intensa de ciclismo.',
      'El ensayo evaluó un producto y un protocolo específicos. La concentración de nitratos puede variar y el tiempo hasta el agotamiento en laboratorio es un resultado distinto del tiempo final en una carrera.'
    ],
    [
      'Si un deportista quiere conversar sobre este recurso con nutrición, llevá una descripción de su prueba habitual, el nivel de entrenamiento y el objetivo. Así puede evaluar si el resultado del ensayo se parece a lo que quiere mejorar.',
      'Para registrar rendimiento en el centro, repetí una sesión de bicicleta con la misma potencia y duración, o una contrarreloj corta con el mismo protocolo. Anotá también si hubo cambios de descanso o de carga durante la semana.'
    ],
    'Registrá la potencia o el tiempo de la prueba, esfuerzo percibido y tolerancia digestiva.',
    '19661447', 'Bailey y colegas (2009). Ensayo sobre nitratos de la dieta, costo de oxígeno y tolerancia al ejercicio intenso. Journal of Applied Physiology.'
  ),
  article(
    'horario-proteina-despues-entrenar', 'nutrition',
    '¿Hace falta comer proteína apenas terminás de entrenar?',
    'Atleta comiendo huevos y tostadas después de entrenar, con un reloj de fondo.',
    'Organizá la comida posterior según tu horario y la ingesta del resto del día.',
    [
      'Schoenfeld y colegas analizaron si el horario de consumo de proteína alrededor del entrenamiento cambiaba las ganancias de fuerza o masa muscular. La ventaja aparente en hipertrofia perdió significación al ajustar por factores como la cantidad total de proteína.',
      'Los estudios combinaron distintos horarios y pautas de alimentación. El análisis apoya mirar primero la ingesta total y deja abierta la posibilidad de que el horario importe en contextos específicos.'
    ],
    [
      'Si terminás de entrenar cerca de una comida habitual, aprovechá ese momento para incluir una fuente de proteína que ya consumís. Si faltan varias horas y tenés hambre, prepará con antelación una opción que puedas llevar.',
      'En el centro, preguntá a qué hora entrenó el socio, cuándo comió por última vez y qué opciones tiene después. Una pauta ajustada a su rutina cotidiana suele ser más fácil de repetir que una alarma al terminar cada serie.'
    ],
    'Registrá si la persona logró sostener sus comidas habituales y si el horario le resulta cómodo durante varias semanas.',
    '24299050', 'Schoenfeld, Aragon y Krieger (2013). Metaanálisis sobre el horario de ingesta de proteína, fuerza e hipertrofia. Journal of the International Society of Sports Nutrition.'
  ),
  article(
    'energia-disponible-deporte', 'nutrition',
    'Cómo hablar de baja disponibilidad de energía en el centro',
    'Profesional de nutrición conversando con una deportista sobre su planificación de comidas.',
    'Identificá cuándo la carga de entrenamiento y las señales de recuperación justifican una consulta con el equipo de salud.',
    [
      'El consenso del Comité Olímpico Internacional describe la disponibilidad energética como la energía que queda para funciones del organismo después de cubrir el ejercicio. Una disponibilidad problemática y persistente puede asociarse con alteraciones de la salud y el rendimiento en deportistas de distintos géneros.',
      'La evaluación considera el contexto y diversas señales. La baja del rendimiento o el cansancio pueden tener varias causas y requieren una conversación individual, especialmente si aparecen de forma repetida.'
    ],
    [
      'Si un deportista relata fatiga persistente y además aumentó su carga, preguntá en privado cómo viene durmiendo, comiendo y recuperándose entre sesiones. Compartí observaciones concretas sobre asistencia y rendimiento.',
      'Si hay señales persistentes, coordiná una evaluación con profesionales de medicina y nutrición deportiva. Desde el centro, usá ese intercambio para ajustar las demandas del entrenamiento y acordar quién hace el seguimiento.'
    ],
    'Anotá carga, recuperación percibida y cambios de rendimiento con resguardo de la información personal.',
    '37752011', 'Mountjoy y colegas (2023). Consenso del Comité Olímpico Internacional sobre deficiencia energética relativa en el deporte. British Journal of Sports Medicine.'
  ),
  article(
    'proteina-vegetal-fuerza', 'nutrition',
    'Cómo encaja una alimentación vegetal en un plan de fuerza',
    'Tofu, garbanzos, lentejas y bebida de soja junto a una mancuerna.',
    'Planificá fuentes de proteína y seguí la progresión del entrenamiento con el mismo criterio que cualquier otro plan.',
    [
      'Hevia-Larraín y colegas compararon dietas vegetales y omnívoras con ingesta proteica equiparada durante doce semanas de entrenamiento de fuerza. Los hombres jóvenes del estudio lograron cambios comparables en fuerza y masa muscular bajo esas condiciones.',
      'El grupo vegetal utilizó proteína de soja para alcanzar la ingesta del protocolo. El resultado corresponde a esa población y a una dieta planificada, por lo que conviene atender a la cantidad total y a las fuentes que cada persona logra incluir.'
    ],
    [
      'Si un socio está pasando a una alimentación vegetal, ayudalo a identificar opciones que ya conoce, como tofu, legumbres y derivados de soja. El seguimiento nutricional puede precisar cómo distribuir las fuentes a lo largo del día según sus necesidades.',
      'Conservá ejercicios de referencia durante el bloque. Si cambian al mismo tiempo la dieta y la rutina, anotá ambos cambios para interpretar mejor el progreso.'
    ],
    'Registrá la constancia de las comidas, la asistencia y los avances en los ejercicios prioritarios.',
    '33599941', 'Hevia-Larraín y colegas (2021). Estudio de dieta vegetal y omnívora con proteína equiparada durante entrenamiento de fuerza. Sports Medicine.'
  ),
  article(
    'sueno-rendimiento-deportivo', 'recovery',
    'Cómo darle más lugar al sueño en una semana de entrenamiento',
    'Basquetbolista durmiendo con una pelota y una camiseta al pie de la cama.',
    'Revisá si los turnos del centro y los horarios de práctica dejan tiempo suficiente para dormir.',
    [
      'Mah y colegas observaron mejoras en velocidad, precisión de tiro y otras medidas después de extender el sueño en un grupo pequeño de basquetbolistas universitarios. El trabajo comparó fases en los mismos jugadores y careció de un grupo paralelo de control.',
      'El descanso se puede registrar junto con la práctica para entender mejor los cambios de rendimiento. La cantidad que cada deportista logra dormir depende también de sus horarios, traslados y otras obligaciones.'
    ],
    [
      'Si un grupo combina un turno nocturno con otro muy temprano al día siguiente, probá mover una de las prácticas. Para un deportista que llega cansado desde hace varias semanas, identificá primero cuánto tiempo tiene disponible para dormir.',
      'Durante un bloque de seguimiento, mantené estable la prueba deportiva. Hacé, por ejemplo, la misma secuencia de tiros después de una entrada en calor similar.'
    ],
    'Registrá horas aproximadas de sueño, somnolencia al llegar y una medida repetible de rendimiento durante varias sesiones.',
    '21731144', 'Mah, Mah, Kezirian y Dement (2011). Estudio sobre extensión del sueño en jugadores universitarios de básquet. Sleep.'
  ),
  article(
    'recuperacion-inmersion-agua-fria', 'recovery',
    'Cuándo conviene revisar el uso de baños fríos tras la fuerza',
    'Atleta en una tina de agua fría junto a un entrenador con cronómetro.',
    'Separá el objetivo de recuperarte para la próxima fecha del objetivo de ganar fuerza a lo largo de un bloque.',
    [
      'Roberts y colegas compararon la inmersión sistemática en agua fría con recuperación activa después de entrenar fuerza. En un programa de doce semanas, el grupo de recuperación activa logró mayores mejoras en algunas medidas de fuerza y masa muscular.',
      'El protocolo aplicó el frío inmediatamente después del entrenamiento. En una competencia con fechas seguidas, el objetivo puede ser llegar en mejores condiciones al encuentro siguiente. Ese uso puntual queda fuera de lo que evaluó el ensayo.'
    ],
    [
      'En un bloque enfocado en ganar músculo, revisá si el baño frío está incluido por rutina tras todas las sesiones. Podés acordar una recuperación que empiece por ajustar el volumen y organizar los días entre sesiones de fuerza.',
      'Cuando el equipo lo contempla en una competencia, identificá con el personal responsable para qué se usa y cómo van a comparar la respuesta. Registrá el contexto y las condiciones para que el dato sea interpretable.'
    ],
    'Por separado, anotá recuperación percibida para la próxima sesión y progresión de la fuerza durante el bloque.',
    '26174323', 'Roberts y colegas (2015). Ensayo sobre inmersión en agua fría y adaptaciones al entrenamiento de fuerza. The Journal of Physiology.'
  ),
  article(
    'foam-roller-movilidad', 'recovery',
    'Qué podés esperar del rodillo de espuma',
    'Deportista usando un rodillo de espuma debajo de la pantorrilla.',
    'Usá el rodillo como recurso breve y probá si facilita el movimiento que viene después.',
    [
      'Wiewelhove y colegas encontraron mejoras pequeñas de flexibilidad cuando el rodillo se usó antes de entrenar. Su uso posterior también mostró efectos pequeños sobre la percepción de dolor muscular en los estudios analizados.',
      'Los resultados cambian según la zona, el tiempo de aplicación y la prueba. Un cambio inmediato en movilidad tampoco permite inferir por sí solo que la persona mantendrá ese cambio después de semanas de práctica.'
    ],
    [
      'Si un socio quiere preparar el tobillo antes de sentadillas, probá un pase breve sobre la pantorrilla seguido de una serie de aproximación. Preguntá si pudo mantener el apoyo del pie con mayor comodidad.',
      'Si hay poco tiempo, reservá el rodillo para la parte de la sesión en la que tenga una función clara. Usá una presión tolerable y elegí una medición que se repita fácilmente entre turnos.'
    ],
    'Medí el movimiento antes y después con la misma referencia y anotá cuánto dura el cambio durante la sesión.',
    '31024339', 'Wiewelhove y colegas (2019). Metaanálisis sobre rodillo de espuma, rendimiento y recuperación. Frontiers in Physiology.'
  ),
  article(
    'periodizacion-fuerza', 'programming',
    'Cómo organizar bloques para mejorar la fuerza máxima',
    'Entrenadora organizando bloques de carga y volumen en un gráfico de pared.',
    'Distribuí el trabajo por etapas y acordá cuándo evaluar el ejercicio prioritario.',
    [
      'Williams y colegas encontraron mayores ganancias promedio de fuerza máxima con programas periodizados en las comparaciones incluidas en su metaanálisis. Los programas distribuyeron volumen o intensidad de manera planificada a lo largo de varias semanas.',
      'El resultado se refiere a la fuerza medida en los ejercicios evaluados. Los estudios usaron diferentes formas de hacer variar el trabajo, por lo que el nombre de un modelo por sí solo dice poco sobre la rutina que recibirá el socio.'
    ],
    [
      'Para mejorar el press, podés comenzar con semanas de práctica y series moderadas y pasar después a menos repeticiones por serie con más carga. Conservá el movimiento principal y ajustá los accesorios según la recuperación.',
      'Ubicá la evaluación en una semana en que la agenda permita entrenar y descansar con regularidad. Compartí con los entrenadores del centro qué carga y recorrido se usarán para comparar las marcas.'
    ],
    'Registrá las series completadas, el esfuerzo y el rendimiento en el mismo ejercicio. Revisá si la programación real coincidió con la prevista.',
    '28497285', 'Williams, Tolusso, Fedewa y Esco (2017). Metaanálisis sobre entrenamiento periodizado y fuerza máxima. Sports Medicine.'
  ),
  article(
    'entrenamiento-pliometrico-salto', 'preparation',
    'Cómo introducir saltos pliométricos para mejorar el salto vertical',
    'Deportista saltando hacia un objetivo vertical en una cancha de básquet.',
    'Empezá por aterrizajes repetibles y progresá cuando puedas sostener la calidad de cada salto.',
    [
      'Markovic encontró mejoras promedio de altura de salto tras programas pliométricos en las pruebas incluidas en su metaanálisis. El tamaño del efecto varió entre tipos de salto y programas.',
      'La práctica puede incluir distintos contactos con el suelo y direcciones. Una mejora del salto vertical se interpreta mejor cuando la prueba y la sesión entrenada tienen exigencias parecidas.'
    ],
    [
      'Empezá con saltos verticales sencillos y aterrizajes estables. En un grupo nuevo, usá series breves y descansos que permitan repetir con control. Agregá complejidad cuando las últimas ejecuciones se parezcan a las primeras.',
      'Si el objetivo deportivo es un salto con carrera previa, practicá también esa coordinación en otra tarea. Reservá una prueba sin carrera para seguir un indicador comparable entre sesiones.'
    ],
    'Anotá contactos, pausas y altura en la misma prueba. Observá también la estabilidad del aterrizaje.',
    '17347316', 'Markovic (2007). Metaanálisis sobre entrenamiento pliométrico y altura de salto vertical. British Journal of Sports Medicine.'
  ),
  article(
    'entrenamiento-equilibrio-propiocepcion', 'preparation',
    'Cómo progresar ejercicios de equilibrio en el centro',
    'Atleta practicando equilibrio sobre un pie encima de una almohadilla.',
    'Aumentá la dificultad de forma gradual y elegí una prueba que se parezca al equilibrio que necesitás.',
    [
      'Zech y colegas encontraron mejoras en varias pruebas de equilibrio después de programas específicos. La evidencia sobre transferencia a fuerza, salto y otras tareas de rendimiento fue menos consistente.',
      'Mantenerse sobre un pie, controlar un aterrizaje y estabilizarse durante un cambio de dirección son tareas diferentes. El ejercicio elegido debería responder a la exigencia que querés practicar.'
    ],
    [
      'Empezá en un piso firme, cerca de un apoyo estable. Cuando el socio controle la tarea, podés introducir un alcance con el pie libre o un cambio moderado de superficie.',
      'Para un deporte con desplazamientos, progresá a tareas que agreguen una llegada o un cambio de dirección controlado. Incrementá una dificultad por vez para observar en cuál se pierde estabilidad.'
    ],
    'Registrá el tiempo mantenido, los apoyos extra y el alcance logrado usando el mismo pie y la misma consigna.',
    '20617915', 'Zech y colegas (2010). Revisión sistemática sobre entrenamiento del equilibrio y rendimiento neuromuscular. Journal of Athletic Training.'
  ),
  article(
    'entrenamiento-isometrico-fuerza', 'preparation',
    'Cómo usar ejercicios isométricos en un plan de fuerza',
    'Atleta manteniendo una sentadilla contra la pared con un entrenador que cronometra.',
    'Definí la posición, el esfuerzo y el tiempo que querés sostener sin cambiar el ángulo de trabajo.',
    [
      'Oranchuk y colegas revisaron adaptaciones a programas isométricos, en los que el esfuerzo se realiza sosteniendo una posición. La respuesta depende de factores como el ángulo articular, la intensidad y la intención de contraer.',
      'Los cambios de fuerza medidos en un ángulo pueden trasladarse en distinta medida a otros ángulos. Una posición que se sostiene bien sirve como una referencia útil si se repite con el mismo criterio.'
    ],
    [
      'Para practicar una sentadilla contra la pared, anotá la altura de las caderas y la distancia de los pies. Convertí la duración en una meta reproducible en una posición que el socio controle.',
      'Si la meta es aplicar fuerza durante un gesto dinámico, combiná el isométrico con práctica del movimiento. Elegí dónde poner cada ejercicio según cuál quieras priorizar en la sesión.'
    ],
    'Anotá posición, tiempo y esfuerzo al final de cada sostén. Probá también el gesto dinámico cuando forme parte del objetivo.',
    '30580468', 'Oranchuk, Storey, Nelson y Cronin (2019). Revisión sistemática sobre adaptaciones al entrenamiento isométrico. Scandinavian Journal of Medicine & Science in Sports.'
  ),
  article(
    'respiracion-entrenamiento-inspiratorio', 'preparation',
    'Qué se estudió sobre el entrenamiento de los músculos respiratorios',
    'Deportista sentado con un dispositivo manual de entrenamiento inspiratorio.',
    'Conocé qué mide el trabajo con resistencia respiratoria y cómo seguir su relación con el deporte.',
    [
      'Illi y colegas reunieron estudios de entrenamiento de los músculos respiratorios en personas sanas. Encontraron mejoras de rendimiento en varias pruebas de resistencia, con resultados que variaron según la condición física y el tipo de prueba.',
      'Los protocolos incluyeron dispositivos y métodos distintos. Un cambio en fuerza inspiratoria es una medida específica y el rendimiento en pista o bicicleta conviene medirlo por separado.'
    ],
    [
      'Si un deportista de resistencia ya incorpora un dispositivo con supervisión, registrá el modelo y la pauta programada. Elegí una prueba aeróbica familiar para seguir si aparecen cambios en el deporte.',
      'Mantené en el registro los intervalos, el volumen aeróbico y la asistencia. Si mejoraron al mismo tiempo que incorporó el dispositivo, considerá el conjunto antes de atribuir el cambio a un solo factor.'
    ],
    'Registrá la práctica con el dispositivo y compará tiempo, ritmo o potencia bajo el mismo protocolo aeróbico.',
    '22765281', 'Illi, Held, Frank y Spengler (2012). Revisión sistemática y metaanálisis sobre entrenamiento respiratorio y rendimiento. Sports Medicine.'
  ),
  article(
    'entrenamiento-fuerza-corredores', 'preparation',
    'Cómo sumar fuerza a la semana de un corredor',
    'Corredora subiendo a un cajón con una pierna cerca de una pista.',
    'Elegí ejercicios y días que permitan practicar fuerza sin perder calidad en las sesiones clave de carrera.',
    [
      'Blagrove y colegas revisaron el entrenamiento de fuerza en corredores de media y larga distancia. Varios estudios observaron mejoras en economía de carrera, es decir, menor costo energético a un ritmo dado. También se informaron beneficios en algunas pruebas de rendimiento.',
      'Los programas incluyeron cargas altas, saltos y otras modalidades. La frecuencia y el volumen previos de carrera influyen en cuánto trabajo adicional puede sostener cada corredor.'
    ],
    [
      'Elegí una sesión de fuerza breve con movimientos que el corredor conozca, como una subida a un cajón y un ejercicio de pantorrilla. Ubicala donde tenga margen para recuperarse antes de una sesión rápida o un fondo importante.',
      'Si la fuerza genera mucha fatiga residual, revisá primero el volumen y el grado de esfuerzo. Repetí los ejercicios durante varias semanas para que la respuesta sea más fácil de seguir.'
    ],
    'Registrá carga, tolerancia al día siguiente y ritmo o esfuerzo percibido en una salida comparable.',
    '29249083', 'Blagrove, Howatson y Hayes (2018). Revisión sistemática sobre fuerza y rendimiento en corredores de media y larga distancia. Sports Medicine.'
  ),
  article(
    'entrenamiento-fuerza-adultos-mayores', 'preparation',
    'Cómo progresar el trabajo de fuerza con adultos mayores',
    'Persona mayor levantándose de una silla estable bajo supervisión.',
    'Usá movimientos cotidianos como referencia y adaptá la progresión a la experiencia de cada persona.',
    [
      'Fiatarone y colegas describieron mejoras de fuerza y movilidad en un grupo pequeño de personas de alrededor de 90 años tras un programa de fuerza supervisado. El trabajo mostró que incluso a edades muy avanzadas puede haber adaptación al entrenamiento.',
      'El estudio se hizo en condiciones supervisadas y con un programa específico. Para organizar un centro, el punto de partida y los apoyos necesarios dependen de la capacidad y los antecedentes de cada participante.'
    ],
    [
      'Empezá por una tarea que tenga sentido para la persona, como sentarse y volver a levantarse de una silla firme. Ajustá altura y apoyo según la confianza y el control del movimiento.',
      'Si puede repetir la tarea con estabilidad, probá progresar una variable, como hacer una repetición más o reducir la asistencia. Coordiná la progresión con el profesional responsable cuando existan limitaciones conocidas.'
    ],
    'Anotá la altura de la silla, el apoyo usado, las repeticiones y el esfuerzo. Compará la misma tarea bajo condiciones similares.',
    '2342214', 'Fiatarone y colegas (1990). Estudio de entrenamiento de fuerza de alta intensidad en personas de edad avanzada. JAMA.'
  )
]
