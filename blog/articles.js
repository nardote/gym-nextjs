import { focusedArticles } from './focused-articles.js'
import { researchArticles } from './research-articles.js'
import { additionalArticles } from './additional-articles.js'
import { growthArticles } from './growth-articles.js'

export const blogPath = slug => `/blog/${slug}`

export const articles = [
  ...growthArticles,
  ...focusedArticles,
  ...researchArticles,
  ...additionalArticles,
  {
    slug: 'series-semanales-hipertrofia',
    title: 'Cuántas series semanales programar para ganar músculo',
    category: 'Fuerza e hipertrofia',
    image: { src: '/blog/series-semanales-hipertrofia.webp', alt: 'Atleta haciendo press inclinado con mancuernas mientras su entrenador registra las series.' },
    summary: 'Usá el volumen semanal para ajustar una rutina según el progreso y la recuperación de cada socio.',
    evidence: [
      'El metaanálisis de Schoenfeld y colegas encontró una relación positiva entre las series semanales y el crecimiento muscular promedio dentro de los rangos estudiados. Las comparaciones incluyeron programas con diferentes ejercicios, poblaciones y volúmenes.',
      'El resultado describe una tendencia grupal. La cantidad de series que una persona puede sostener depende de su experiencia, del esfuerzo de cada serie y del resto de su entrenamiento.'
    ],
    application: [
      'Elegí un grupo muscular prioritario y contá las series de trabajo que recibe entre todas las sesiones. En una rutina de dos días, un ejemplo de registro sería sumar tres series de press el lunes y tres el jueves. Anotá por separado los ejercicios en los que ese músculo cumple un papel secundario.',
      'Si el rendimiento se estanca durante varias sesiones y el socio llega recuperado, probá sumar una serie semanal para ese grupo. Conservá los ejercicios y el criterio de esfuerzo durante el bloque para poder interpretar el cambio.'
    ],
    followUp: 'Registrá series completadas, carga, repeticiones y esfuerzo. Si el desempeño cae de una semana a otra, revisá el volumen junto con la asistencia y la recuperación.',
    paper: { pmid: '27433992', citation: 'Schoenfeld, Ogborn y Krieger (2017). Metaanálisis sobre volumen semanal de entrenamiento y masa muscular. Journal of Sports Sciences.' }
  },
  {
    slug: 'frecuencia-semanal-entrenamiento-fuerza',
    title: 'Cómo repartir el entrenamiento de un músculo durante la semana',
    category: 'Fuerza e hipertrofia',
    image: { src: '/blog/frecuencia-semanal-entrenamiento-fuerza.webp', alt: 'Entrenadora organizando las sesiones de fuerza en un calendario semanal.' },
    summary: 'Elegí la frecuencia semanal según la agenda del socio y la calidad de las series.',
    evidence: [
      'Una revisión de Schoenfeld y colegas comparó frecuencias de entrenamiento para hipertrofia. Al igualar el volumen semanal, los autores encontraron resultados de crecimiento similares entre distintas frecuencias.',
      'Repartir el trabajo en más días puede ser una decisión de organización. La frecuencia permite cambiar cuánto trabajo se acumula en cada sesión y cómo se aprovechan los horarios disponibles.'
    ],
    application: [
      'Elegí una distribución que el socio pueda cumplir. Si tiene dos días fijos y seis series semanales de un ejercicio, podés ubicar tres en cada día. Quien dispone de tres días cortos podría repartirlas en bloques de dos.',
      'Reservá los ejercicios prioritarios para los días con mayor asistencia. Si el último turno se pierde seguido, mové parte del trabajo previsto a una sesión que el socio ya sostenga.'
    ],
    followUp: 'Compará las series programadas con las completadas y observá si la calidad de las últimas series mejora al repartirlas.',
    paper: { pmid: '30558493', citation: 'Schoenfeld, Grgic y Krieger (2019). Metaanálisis sobre frecuencia de entrenamiento e hipertrofia. Journal of Sports Sciences.' }
  },
  {
    slug: 'entrenar-al-fallo-muscular',
    title: 'Cuándo conviene entrenar cerca del fallo muscular',
    category: 'Fuerza e hipertrofia',
    image: { src: '/blog/entrenar-al-fallo-muscular.webp', alt: 'Deportista completando una serie de extensión de piernas bajo supervisión.' },
    summary: 'Dosificá las series muy exigentes según el ejercicio, la experiencia y el objetivo del bloque.',
    evidence: [
      'Grgic y colegas analizaron programas que llevaban las series al fallo y programas que terminaban antes. En el conjunto de estudios, las diferencias en fuerza e hipertrofia entre ambas estrategias fueron pequeñas e inciertas.',
      'Los protocolos definieron y aplicaron el fallo de distintas maneras. Conviene distinguir el punto en que ya no se puede terminar otra repetición del momento en que se pierde la técnica acordada.'
    ],
    application: [
      'En ejercicios libres, acordá con el socio un criterio de corte visible, como perder el recorrido previsto o necesitar ayuda para completar la repetición. Como punto de partida, pedile que termine la serie cuando estime que podría hacer dos repeticiones más con esa técnica.',
      'Si querés evaluar una serie más exigente, elegí un ejercicio conocido y fácil de interrumpir. Por ejemplo, probá acercarte más al fallo en la última serie de una máquina y observá qué pasa con la siguiente sesión.'
    ],
    followUp: 'Anotá las repeticiones en reserva estimadas y las veces que una serie termina por pérdida de técnica. Compará también el desempeño en la próxima sesión del mismo ejercicio.',
    paper: { pmid: '33497853', citation: 'Grgic y colegas (2022). Revisión sistemática y metaanálisis sobre entrenamiento con y sin fallo muscular. Journal of Sport and Health Science.' }
  },
  {
    slug: 'descanso-entre-series',
    title: 'Cuánto descansar entre series de fuerza',
    category: 'Fuerza e hipertrofia',
    image: { src: '/blog/descanso-entre-series.webp', alt: 'Atleta descansando en un banco junto a un cronómetro.' },
    summary: 'Ajustá las pausas para sostener las repeticiones y la técnica en los ejercicios prioritarios.',
    evidence: [
      'Schoenfeld y colegas compararon descansos de uno y tres minutos durante ocho semanas de entrenamiento en hombres jóvenes entrenados. El grupo con pausas más largas obtuvo mayores mejoras en las pruebas de fuerza y en algunas mediciones de grosor muscular.',
      'El ensayo evaluó un programa específico. Una pausa útil también depende del ejercicio, el esfuerzo de la serie y el tiempo disponible para la sesión.'
    ],
    application: [
      'Si un socio pierde varias repeticiones de una serie a la siguiente, probá darle más tiempo antes de repetir el ejercicio. En una sentadilla exigente con pausas de un minuto, podés ensayar tres minutos y comparar las series con la misma carga.',
      'En horas pico, coordiná la alternancia de estaciones entre socios con cargas y alturas compatibles. Usá un cronómetro para que el descanso dependa del objetivo del ejercicio y de una rotación previsible.'
    ],
    followUp: 'Registrá la pausa real y las repeticiones de cada serie. Si sostener el rendimiento exige más tiempo, ajustá la cantidad de ejercicios accesorios de la sesión.',
    paper: { pmid: '26605807', citation: 'Schoenfeld y colegas (2016). Ensayo sobre descansos cortos y largos en entrenamiento de fuerza. Journal of Strength and Conditioning Research.' }
  },
  {
    slug: 'cargas-livianas-pesadas-hipertrofia',
    title: 'Cargas livianas o pesadas para ganar músculo y fuerza',
    category: 'Fuerza e hipertrofia',
    image: { src: '/blog/cargas-livianas-pesadas-hipertrofia.webp', alt: 'Mancuernas livianas y una barra cargada con discos.' },
    summary: 'Elegí el rango de repeticiones según la adaptación que buscás y el equipo disponible.',
    evidence: [
      'En los estudios incluidos por Schoenfeld y colegas, las cargas altas produjeron mayores ganancias de fuerza máxima en las pruebas con una repetición. El crecimiento muscular fue similar en promedio bajo las condiciones comparadas.',
      'En general, los protocolos de la revisión usaron series exigentes. Con cargas livianas, el esfuerzo cerca del final de una serie forma parte del contexto en el que se observó el resultado.'
    ],
    application: [
      'Si el objetivo principal es mejorar la fuerza máxima en press, programá práctica con cargas relativamente altas que el socio maneje con técnica estable. Si el objetivo es hipertrofia, elegí un rango de repeticiones que permita sostener el recorrido y el esfuerzo previstos.',
      'En un centro con pocas mancuernas pesadas, podés usar una carga disponible durante más repeticiones en un accesorio. Conservá la misma variante de ejercicio al evaluar progresos.'
    ],
    followUp: 'Anotá carga, repeticiones y esfuerzo final. Para fuerza, compará rendimientos con el mismo ejercicio y bajo condiciones similares.',
    paper: { pmid: '28834797', citation: 'Schoenfeld, Grgic, Ogborn y Krieger (2017). Metaanálisis de cargas bajas y altas para fuerza e hipertrofia. Journal of Strength and Conditioning Research.' }
  },
  {
    slug: 'orden-ejercicios-rutina',
    title: 'Qué ejercicio poner primero en una rutina',
    category: 'Programación',
    image: { src: '/blog/orden-ejercicios-rutina.webp', alt: 'Atleta practicando dominadas junto a una entrenadora con una lista de ejercicios.' },
    summary: 'Ubicá el movimiento prioritario al comienzo y armá la sesión alrededor de ese objetivo.',
    evidence: [
      'Nunes y colegas encontraron que las mejoras de fuerza tendieron a ser mayores para los ejercicios ubicados antes en la sesión. La revisión encontró menos diferencias claras de hipertrofia entre los órdenes evaluados.',
      'El resultado se refiere a la prioridad del ejercicio dentro de las rutinas comparadas. El orden también influye en qué movimientos se hacen con menos fatiga acumulada.'
    ],
    application: [
      'Después de la entrada en calor, ubicá primero el ejercicio cuyo rendimiento querés mejorar. Si el objetivo del bloque es aumentar las dominadas, probá ponerlas antes de los remos y otros trabajos de agarre.',
      'En una clase por estaciones, asigná la estación prioritaria según el objetivo del grupo. Si la logística obliga a rotar los inicios, mantené el mismo orden en las sesiones de evaluación.'
    ],
    followUp: 'Registrá el orden junto con carga y repeticiones. Una misma marca puede tener un significado diferente si el ejercicio pasó del final al inicio.',
    paper: { pmid: '32077380', citation: 'Nunes y colegas (2021). Revisión sistemática y metaanálisis sobre orden de ejercicios, fuerza e hipertrofia. European Journal of Sport Science.' }
  },
  {
    slug: 'rango-movimiento-ejercicios-fuerza',
    title: 'Cómo elegir y registrar el rango de movimiento',
    category: 'Técnica',
    image: { src: '/blog/rango-movimiento-ejercicios-fuerza.webp', alt: 'Atleta haciendo una sentadilla profunda con una mancuerna y un cajón como referencia.' },
    summary: 'Definí un recorrido que el socio pueda repetir y progresá según el ejercicio y su tolerancia.',
    evidence: [
      'Schoenfeld y Grgic revisaron estudios que compararon rangos de movimiento completos y parciales. La evidencia disponible favoreció el recorrido completo para el crecimiento muscular del tren inferior en varias comparaciones.',
      'Los datos del tren superior fueron más limitados y las conclusiones dependen de qué parte del recorrido se entrena. Un parcial en una posición y otro en una posición distinta representan estímulos diferentes.'
    ],
    application: [
      'En una sentadilla, elegí una profundidad que el socio pueda controlar en todas las repeticiones. Si la referencia inicial es un cajón, registrá su altura. Practicá con una carga adecuada antes de aumentar la profundidad o el peso.',
      'Usá referencias igualmente claras en las máquinas. Por ejemplo, anotá la posición del respaldo y el punto de inicio en la prensa para darle continuidad al trabajo entre turnos.'
    ],
    followUp: 'Anotá el recorrido previsto y si se mantuvo hasta la última repetición. Al cambiar el rango, registralo junto con la carga para interpretar la nueva marca.',
    paper: { pmid: '32030125', citation: 'Schoenfeld y Grgic (2020). Revisión sistemática sobre rango de movimiento e hipertrofia. SAGE Open Medicine.' }
  },
  {
    slug: 'tempo-repeticiones-hipertrofia',
    title: 'Qué velocidad usar en las repeticiones para hipertrofia',
    category: 'Técnica',
    image: { src: '/blog/tempo-repeticiones-hipertrofia.webp', alt: 'Atleta haciendo una flexión de bíceps con una mancuerna junto a un reloj.' },
    summary: 'Usá el tempo para enseñar el movimiento y mantener comparables las series.',
    evidence: [
      'Schoenfeld y colegas observaron resultados similares de hipertrofia con duraciones de repetición de aproximadamente medio segundo a ocho segundos en los estudios incluidos. La evidencia sobre repeticiones deliberadamente muy lentas fue escasa.',
      'Una duración total parecida puede incluir bajadas, pausas y subidas diferentes. El tempo también cambia qué carga y cuántas repeticiones se pueden sostener.'
    ],
    application: [
      'Para enseñar un press, pedí una bajada controlada y una subida fluida. Si el socio rebota o pierde la posición, introducí una pausa breve como consigna para practicar esa parte con una carga manejable.',
      'Dejá el tempo escrito cuando cumple una función. Si el plan pide dos segundos de bajada, una pausa y una subida controlada, usá ese mismo criterio en la siguiente sesión de comparación.'
    ],
    followUp: 'Registrá la pauta de tempo y si pudo sostenerse. Compará las cargas con series que usaron la misma técnica y duración aproximada.',
    paper: { pmid: '25601394', citation: 'Schoenfeld, Ogborn y Krieger (2015). Revisión sistemática y metaanálisis sobre duración de la repetición e hipertrofia. Sports Medicine.' }
  },
  {
    slug: 'repeticiones-en-reserva-rir',
    title: 'Cómo enseñar las repeticiones en reserva',
    category: 'Técnica',
    image: { src: '/blog/repeticiones-en-reserva-rir.webp', alt: 'Entrenadora indicando dos repeticiones en reserva al terminar una serie.' },
    summary: 'Usá las repeticiones en reserva para ajustar la carga según cómo llega el socio ese día.',
    evidence: [
      'Zourdos y colegas evaluaron una escala de esfuerzo basada en repeticiones en reserva durante la sentadilla. Las puntuaciones se relacionaron con la carga relativa y con la velocidad de la barra en las condiciones del estudio.',
      'La escala traduce la percepción a una pregunta concreta: cuántas repeticiones más cree poder hacer la persona antes de alcanzar el límite de la serie. La familiaridad con el ejercicio ayuda a interpretar esa estimación.'
    ],
    application: [
      'Al terminar una serie, preguntá cuántas repeticiones más habría podido hacer con el mismo recorrido y control. Explicá que dos repeticiones en reserva, o RIR 2, significa que estima poder completar dos repeticiones adicionales.',
      'Para practicar, repetí la pregunta en un ejercicio conocido durante varias sesiones. Contrastá la respuesta con la regularidad del movimiento y elegí la carga de la siguiente serie según el objetivo acordado.'
    ],
    followUp: 'Anotá la carga, las repeticiones realizadas y el RIR. Buscá tendencias en el mismo ejercicio antes de ajustar el plan por una sola estimación.',
    paper: { pmid: '26049792', citation: 'Zourdos y colegas (2016). Estudio de una escala de esfuerzo basada en repeticiones en reserva. Journal of Strength and Conditioning Research.' }
  },
  {
    slug: 'perdida-velocidad-series-fuerza',
    title: 'Qué indica la pérdida de velocidad dentro de una serie',
    category: 'Técnica',
    image: { src: '/blog/perdida-velocidad-series-fuerza.webp', alt: 'Atleta haciendo una sentadilla con barra junto a un gráfico de velocidad descendente.' },
    summary: 'Usá la velocidad de la barra para dosificar la fatiga cuando el centro tiene cómo medirla.',
    evidence: [
      'Pareja-Blanco y colegas compararon umbrales de pérdida de velocidad del 20 % y del 40 % en un programa de sentadillas. El grupo que terminaba antes obtuvo mayores mejoras en salto, mientras que el grupo con mayor pérdida mostró más hipertrofia en algunas mediciones.',
      'Cada umbral cambió también la cantidad de repeticiones completadas. Los resultados corresponden al ejercicio y al protocolo medidos y orientan decisiones diferentes según se priorice el rendimiento explosivo o el volumen.'
    ],
    application: [
      'Si disponés de un dispositivo, usá la misma variante de sentadilla y la misma forma de medir en cada turno. Acordá una velocidad de referencia y un criterio de corte consistente con el protocolo de tu equipo.',
      'En un bloque de potencia, evitá alargar una serie cuando cae claramente la velocidad medida. Si el centro trabaja sin sensor, registrá esfuerzo y repeticiones con un criterio propio y observá la técnica.'
    ],
    followUp: 'Compará el porcentaje de pérdida, las repeticiones y las cargas bajo condiciones similares. Para evaluar potencia, añadí una prueba de salto repetible si el deporte y el nivel lo justifican.',
    paper: { pmid: '27038416', citation: 'Pareja-Blanco y colegas (2017). Ensayo sobre pérdida de velocidad, rendimiento, fuerza y adaptaciones musculares. Scandinavian Journal of Medicine & Science in Sports.' }
  },
  {
    slug: 'entrada-en-calor-especifica',
    title: 'Cómo armar una entrada en calor específica',
    category: 'Preparación física',
    image: { src: '/blog/entrada-en-calor-especifica.webp', alt: 'Entrenadora y dos deportistas marchando con rodillas altas entre conos.' },
    summary: 'Prepará el movimiento principal con una progresión que deje al socio listo para la primera serie.',
    evidence: [
      'Fradkin y colegas encontraron mejoras del rendimiento en la mayoría de las mediciones incluidas en su revisión sobre calentamiento. Los protocolos y las pruebas variaron entre estudios.',
      'La revisión respalda la preparación previa como práctica general. La duración y la intensidad útiles dependen de lo que sigue, desde una sesión de fuerza hasta aceleraciones en cancha.'
    ],
    application: [
      'Definí primero qué va a hacer el grupo después. Para un día de sentadillas, podés comenzar con actividad liviana, practicar el patrón sin carga y sumar series de aproximación con cargas progresivas.',
      'En la aproximación, reducí las repeticiones a medida que sube la carga. Si un socio necesita tiempo extra para organizar el movimiento, agregá práctica liviana antes de aumentar el esfuerzo.'
    ],
    followUp: 'Anotá cuánto duró la entrada en calor y cómo salió la primera serie de trabajo. La preparación debería permitir llegar a esa serie con control y energía disponible.',
    paper: { pmid: '19996770', citation: 'Fradkin, Zazryn y Smoliga (2010). Revisión sistemática y metaanálisis sobre calentamiento y rendimiento físico. Journal of Strength and Conditioning Research.' }
  },
  {
    slug: 'estiramiento-antes-de-entrenar',
    title: 'Cuándo usar estiramientos antes de una sesión de potencia',
    category: 'Preparación física',
    image: { src: '/blog/estiramiento-antes-de-entrenar.webp', alt: 'Dos atletas practicando un estiramiento de cuádriceps y movilidad de piernas.' },
    summary: 'Elegí el tipo de movilidad según el movimiento que viene después y el tiempo que tenés.',
    evidence: [
      'La revisión de Behm y colegas encontró que los estiramientos estáticos prolongados, especialmente a partir de 60 segundos acumulados por grupo muscular, podían reducir el rendimiento inmediato. Los efectos tendieron a ser menores con duraciones más breves.',
      'El efecto depende de la dosis, la prueba y las actividades que siguen. Incluir movimientos dinámicos entre el estiramiento y el esfuerzo principal se parece más a una entrada en calor completa.'
    ],
    application: [
      'Antes de saltos o sprints, priorizá movimientos dinámicos y progresiones que preparen las articulaciones y el gesto. Si un socio necesita un estiramiento estático breve para acceder al recorrido, sigue con ensayos progresivos de la tarea.',
      'Cuando el objetivo de la clase es practicar flexibilidad durante varios minutos por zona, reservá un bloque propio en la planificación. Así podés dar tiempo a ese trabajo y medirlo con su propio criterio.'
    ],
    followUp: 'Registrá el tipo de estiramiento, el tiempo por grupo muscular y el desempeño de las primeras ejecuciones. Compará sesiones con ejercicios y condiciones similares.',
    paper: { pmid: '26642915', citation: 'Behm y colegas (2016). Revisión sistemática sobre efectos agudos del estiramiento en rendimiento, movilidad y lesiones. Applied Physiology, Nutrition, and Metabolism.' }
  },
  {
    slug: 'fuerza-prevencion-lesiones-deportivas',
    title: 'Cómo integrar fuerza en un programa de prevención de lesiones deportivas',
    category: 'Preparación física',
    image: { src: '/blog/fuerza-prevencion-lesiones-deportivas.webp', alt: 'Atleta haciendo una sentadilla dividida con mancuernas bajo supervisión.' },
    summary: 'Planificá un bloque de fuerza regular y adaptado a las demandas del deporte.',
    evidence: [
      'Lauersen y colegas analizaron intervenciones preventivas en ensayos aleatorizados. Las intervenciones con trabajo de fuerza se asociaron con menos lesiones deportivas dentro de las poblaciones estudiadas.',
      'Los estudios incluyeron distintos deportes y programas. La magnitud del efecto agrupado depende de esas condiciones y la programación debe considerar la exposición habitual de cada equipo.'
    ],
    application: [
      'Elegí ejercicios acordes con las demandas de la actividad y el historial deportivo del grupo. Para un equipo que acelera y cambia de dirección, podés incluir trabajo progresivo de tren inferior y practicar desaceleraciones controladas en un bloque separado.',
      'Coordiná el volumen de fuerza con el calendario de prácticas y partidos. Definí qué entrenador supervisa la técnica y quién registra qué parte del bloque hizo cada deportista.'
    ],
    followUp: 'Registrá adherencia, minutos de exposición deportiva y episodios que motivan dejar de entrenar. Si hay síntomas o lesiones, coordiná el seguimiento con el profesional de salud responsable.',
    paper: { pmid: '24100287', citation: 'Lauersen, Bertelsen y Andersen (2014). Metaanálisis de intervenciones con ejercicio para prevenir lesiones deportivas. British Journal of Sports Medicine.' }
  },
  {
    slug: 'calentamiento-neuromuscular-futbol',
    title: 'Cómo organizar un calentamiento neuromuscular para fútbol',
    category: 'Preparación física',
    image: { src: '/blog/calentamiento-neuromuscular-futbol.webp', alt: 'Dos futbolistas practicando equilibrio en una pierna cerca de una pelota y conos.' },
    summary: 'Usá una rutina repetible de carrera, fuerza, equilibrio y control del aterrizaje.',
    evidence: [
      'Soligard y colegas evaluaron un calentamiento estructurado en futbolistas adolescentes mediante un ensayo aleatorizado por equipos. La comparación mostró menos lesiones en total y menos lesiones graves. El desenlace principal de lesiones de miembros inferiores fue compatible con incertidumbre estadística.',
      'El estudio implementó una rutina completa con progresiones. Sus resultados corresponden a esa población y al programa aplicado durante la temporada.'
    ],
    application: [
      'Asigná un espacio al inicio de la práctica para la secuencia completa. Demostrá el aterrizaje, el control de la rodilla y el reparto del peso antes de que las jugadoras repitan la tarea a más velocidad.',
      'Cuando cambia el entrenador del turno, compartí el orden y el nivel de progresión de cada ejercicio. Mantené la rutina en la agenda para que el equipo la practique de manera regular.'
    ],
    followUp: 'Tomá asistencia y registrá cuántas sesiones completaron el calentamiento. Si analizás lesiones, incluí horas de práctica y partidos para dar contexto al conteo.',
    paper: { pmid: '19066253', citation: 'Soligard y colegas (2008). Ensayo aleatorizado de un calentamiento integral en futbolistas jóvenes. BMJ.' }
  },
  {
    slug: 'proteina-entrenamiento-fuerza',
    title: 'Qué aporta la proteína al entrenamiento de fuerza',
    category: 'Recuperación',
    image: { src: '/blog/proteina-entrenamiento-fuerza.webp', alt: 'Plato con pollo, lentejas y verduras junto a un yogur y una mancuerna.' },
    summary: 'Interpretá la evidencia sobre ingesta proteica y ganancia muscular para orientar conversaciones con los socios.',
    evidence: [
      'El metaanálisis de Morton y colegas encontró que sumar proteína a programas de fuerza aportó mejoras adicionales promedio en masa libre de grasa y fuerza. En el modelo de los autores, el beneficio para la masa libre de grasa tendió a estabilizarse cerca de 1,6 gramos por kilo por día.',
      'Ese valor es una estimación grupal con incertidumbre. El análisis se refiere a la ingesta total y a personas que también realizaban entrenamiento de fuerza.'
    ],
    application: [
      'Cuando un socio pregunta por un suplemento, empezá por conocer su objetivo y si tiene asesoramiento nutricional. La conversación puede centrarse en la constancia de las comidas, la ingesta habitual y la posibilidad de consultar a un profesional de nutrición deportiva.',
      'Mantené el plan de entrenamiento lo bastante estable como para reconocer cambios de rendimiento. Si el centro cuenta con nutricionista, coordiná las etapas del programa y quién registra cada parte del seguimiento.'
    ],
    followUp: 'Desde el entrenamiento, seguí la asistencia y el progreso de cargas y repeticiones. Las decisiones sobre ingesta individual corresponden al profesional que conoce el contexto alimentario del socio.',
    paper: { pmid: '28698222', citation: 'Morton y colegas (2018). Revisión sistemática, metaanálisis y metarregresión sobre proteína y entrenamiento de fuerza. British Journal of Sports Medicine.' }
  },
  {
    slug: 'intervalos-intensos-capacidad-aerobica',
    title: 'Cómo introducir intervalos intensos para mejorar la capacidad aeróbica',
    category: 'Acondicionamiento',
    image: { src: '/blog/intervalos-intensos-capacidad-aerobica.webp', alt: 'Dos deportistas pedaleando junto a un gráfico de intervalos.' },
    summary: 'Definí la intensidad, la recuperación y un criterio para progresar en las sesiones de intervalos.',
    evidence: [
      'Helgerud y colegas compararon formas de entrenamiento aeróbico en hombres sanos moderadamente entrenados. Los grupos que hicieron intervalos de alta intensidad obtuvieron mayores mejoras en el consumo máximo de oxígeno que los grupos de trabajo continuo bajo las condiciones del ensayo.',
      'El estudio usó intensidades controladas y recuperaciones planificadas durante varias semanas. El resultado corresponde a ese diseño y a la población evaluada.'
    ],
    application: [
      'En un grupo con experiencia aeróbica, elegí una modalidad que permita dosificar el esfuerzo, como bicicleta fija. Comenzá con una cantidad de intervalos que las personas puedan repetir con ritmo consistente y definí previamente la duración de las recuperaciones.',
      'Cuando varias sesiones salen según lo previsto, modificá una variable, como completar un intervalo adicional. Para quienes recién empiezan, organizá un bloque de trabajo moderado y practicá cómo graduar el esfuerzo antes de introducir intervalos intensos.'
    ],
    followUp: 'Registrá duración, ritmo o potencia, recuperación y percepción de esfuerzo. Una caída marcada del ritmo entre intervalos indica que conviene revisar el objetivo o la cantidad total.',
    paper: { pmid: '17414804', citation: 'Helgerud y colegas (2007). Ensayo sobre intervalos aeróbicos y consumo máximo de oxígeno. Medicine & Science in Sports & Exercise.' }
  },
  {
    slug: 'combinar-fuerza-y-cardio',
    title: 'Cómo combinar fuerza y cardio en la misma semana',
    category: 'Programación',
    image: { src: '/blog/combinar-fuerza-y-cardio.webp', alt: 'Atleta con mancuernas junto a una máquina de remo.' },
    summary: 'Armá la agenda según la prioridad del bloque, especialmente cuando buscás potencia.',
    evidence: [
      'Schumann y colegas compararon entrenamiento concurrente con entrenamiento de fuerza por separado. En promedio, combinar el trabajo aeróbico y la fuerza fue compatible con mejoras de masa muscular y fuerza máxima.',
      'El metaanálisis detectó una menor mejora promedio de fuerza explosiva, especialmente cuando ambos estímulos se realizaron en la misma sesión. El hallazgo orienta la planificación cuando el resultado prioritario incluye saltar, acelerar o mover una carga con velocidad.'
    ],
    application: [
      'Si el socio tiene dos días y quiere fuerza y condición aeróbica general, puede trabajar ambas cualidades en la semana. Ubicá primero la que necesita practicar con mayor frescura y evitá que las dos tareas más exigentes coincidan de forma sistemática.',
      'Cuando un deportista prioriza potencia, usá días distintos para el trabajo explosivo y la sesión aeróbica exigente cuando la agenda lo permita. Si comparten turno, evaluá la potencia al comienzo y observá la calidad de las ejecuciones.'
    ],
    followUp: 'Seguí una métrica por objetivo, como repeticiones con una carga fija para fuerza y ritmo a esfuerzo comparable para cardio. Si el objetivo es potencia, agregá una medición de salto o velocidad.',
    paper: { pmid: '34757594', citation: 'Schumann y colegas (2022). Revisión sistemática y metaanálisis sobre la compatibilidad entre entrenamiento aeróbico y de fuerza. Sports Medicine.' }
  },
  {
    slug: 'taper-puesta-a-punto-competencia',
    title: 'Cómo bajar el volumen antes de una competencia',
    category: 'Programación',
    image: { src: '/blog/taper-puesta-a-punto-competencia.webp', alt: 'Corredor atándose las zapatillas junto a la pista de atletismo.' },
    summary: 'Planificá la puesta a punto para reducir la fatiga y mantener el contacto con el ritmo de competencia.',
    evidence: [
      'El metaanálisis de Bosquet y colegas encontró mejoras de rendimiento asociadas a la puesta a punto previa a competir. En los estudios analizados, una reducción progresiva del volumen durante unas dos semanas, manteniendo la intensidad, se asoció con buenos resultados.',
      'El protocolo exacto depende del deporte, del calendario y de la carga previa del atleta. Los resultados agrupados sirven como referencia para diseñar y evaluar una estrategia individual.'
    ],
    application: [
      'Trabajá hacia atrás desde la fecha de competencia. Si un corredor viene con varios bloques exigentes, podés acortar las sesiones manteniendo algunas repeticiones al ritmo objetivo. Ajustá también la carga de fuerza que pueda dejar fatiga residual.',
      'Compartí el calendario con los entrenadores responsables de las sesiones. Definí qué práctica específica conviene conservar y qué metros, minutos o series se van a recortar.'
    ],
    followUp: 'Anotá el volumen diario y cómo se siente el deportista en las exposiciones a ritmo objetivo. Usá la respuesta en competencia para revisar la estrategia antes del próximo evento.',
    paper: { pmid: '17762369', citation: 'Bosquet, Montpetit, Arvisais y Mujika (2007). Metaanálisis sobre los efectos de la puesta a punto en el rendimiento. Medicine & Science in Sports & Exercise.' }
  },
  {
    slug: 'adherencia-volver-al-gimnasio',
    title: 'Cómo ayudar a los socios a retomar después de faltar',
    category: 'Gestión del centro',
    image: { src: '/blog/adherencia-volver-al-gimnasio.webp', alt: 'Recepcionista del gimnasio saludando a una persona que vuelve a entrenar.' },
    summary: 'Facilitá la próxima visita con un horario concreto y evaluá si la estrategia mejora la asistencia.',
    evidence: [
      'Milkman y colegas compararon decenas de intervenciones de cuatro semanas en una red de gimnasios. Varias aumentaron las visitas durante la intervención. La de mayor efecto ofrecía una pequeña recompensa por volver después de haber faltado a una visita prevista.',
      'El estudio midió visitas registradas en esos gimnasios. La respuesta durante la intervención y la continuidad posterior son resultados distintos que conviene medir por separado.'
    ],
    application: [
      'Cuando un socio falta a su turno, facilitale elegir una alternativa concreta para esa semana. Si el centro decide probar un incentivo, puede aplicarlo al retorno a un turno compatible con el plan habitual.',
      'Empezá por un grupo pequeño y definí el período de observación. Anotá qué personas recibieron la intervención y usá un criterio de comparación como la tasa histórica de regreso en siete días para un grupo similar.'
    ],
    followUp: 'Medí cuántos socios vuelven dentro de la semana y cuántos sostienen las visitas el mes siguiente. Contabilizá también el trabajo administrativo que exige el sistema.',
    paper: { pmid: '34880497', citation: 'Milkman y colegas (2021). Megaensayo aleatorizado sobre intervenciones para fomentar las visitas al gimnasio. Nature.' }
  },
  {
    slug: 'rpe-sesion-carga-entrenamiento',
    title: 'Cómo medir la carga de una clase con el esfuerzo percibido',
    category: 'Gestión del centro',
    image: { src: '/blog/rpe-sesion-carga-entrenamiento.webp', alt: 'Instructora registrando el esfuerzo en una tableta mientras el grupo termina la clase.' },
    summary: 'Combiná duración y esfuerzo percibido para comparar cómo respondió el grupo a distintas sesiones.',
    evidence: [
      'Foster y colegas probaron una forma de monitorear el entrenamiento con el esfuerzo percibido global de la sesión. El método combina la puntuación de esfuerzo con la duración y puede aplicarse a sesiones de distinta estructura.',
      'El resultado se expresa en unidades arbitrarias y representa la respuesta interna percibida. Personas que realizan una clase parecida pueden tener puntuaciones distintas según su experiencia y cómo llegan ese día.'
    ],
    application: [
      'Usá una escala de 0 a 10 y preguntá a cada persona por el esfuerzo de la clase completa en un momento consistente tras el cierre. Una clase de 45 minutos con esfuerzo percibido de 6 equivale a 270 unidades en ese registro.',
      'Guardá también el tipo de sesión, la duración y los ejercicios principales. En grupos, mirá tanto la tendencia general como las diferencias individuales antes de modificar la planificación.'
    ],
    followUp: 'Observá la relación entre puntuación, asistencia y rendimiento durante varias semanas. Una sesión aislada de esfuerzo alto aporta contexto para conversar con el socio.',
    paper: { pmid: '11708692', citation: 'Foster y colegas (2001). Estudio de un enfoque de monitoreo de la carga mediante esfuerzo percibido de la sesión. Journal of Strength and Conditioning Research.' }
  }
]
