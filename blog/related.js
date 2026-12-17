const readingLists = {
  'gimnasio-en-el-barrio': [
    'alianzas-barriales',
    'instagram-del-gimnasio',
    'recomendaciones-de-socios'
  ],
  'consultas-whatsapp': [
    'clase-de-prueba',
    'abonos-del-gimnasio',
    'instagram-del-gimnasio'
  ],
  'clase-de-prueba': [
    'consultas-whatsapp',
    'habito-socios-nuevos',
    'abonos-del-gimnasio'
  ],
  'habito-socios-nuevos': [
    'adherencia-volver-al-gimnasio',
    'recuperar-socios',
    'clase-de-prueba'
  ],
  'recuperar-socios': [
    'adherencia-volver-al-gimnasio',
    'habito-socios-nuevos',
    'medir-crecimiento'
  ],
  'recomendaciones-de-socios': [
    'alianzas-barriales',
    'gimnasio-en-el-barrio',
    'habito-socios-nuevos'
  ],
  'instagram-del-gimnasio': [
    'consultas-whatsapp',
    'gimnasio-en-el-barrio',
    'medir-crecimiento'
  ],
  'alianzas-barriales': [
    'gimnasio-en-el-barrio',
    'recomendaciones-de-socios',
    'instagram-del-gimnasio'
  ],
  'abonos-del-gimnasio': [
    'consultas-whatsapp',
    'recuperar-socios',
    'medir-crecimiento'
  ],
  'medir-crecimiento': [
    'abonos-del-gimnasio',
    'recuperar-socios',
    'instagram-del-gimnasio'
  ],
  'rutina-dividida-o-cuerpo-completo': [
    'frecuencia-semanal-entrenamiento-fuerza',
    'series-semanales-hipertrofia',
    'periodizacion-fuerza'
  ],
  'maquinas-o-pesos-libres': [
    'bandas-elasticas-para-fuerza',
    'cargas-livianas-pesadas-hipertrofia',
    'orden-ejercicios-rutina'
  ],
  'superseries-ahorrar-tiempo': [
    'descanso-entre-series',
    'orden-ejercicios-rutina',
    'series-descendentes-drop-sets'
  ],
  'bandas-elasticas-para-fuerza': [
    'maquinas-o-pesos-libres',
    'entrenamiento-fuerza-adultos-mayores',
    'entrenamiento-isometrico-fuerza'
  ],
  'series-descendentes-drop-sets': [
    'entrenar-al-fallo-muscular',
    'repeticiones-en-reserva-rir',
    'superseries-ahorrar-tiempo'
  ],
  'masaje-deportivo-recuperacion': [
    'foam-roller-movilidad',
    'recuperacion-inmersion-agua-fria',
    'sueno-rendimiento-deportivo'
  ],
  'entrenar-de-noche-y-dormir': [
    'sueno-rendimiento-deportivo',
    'cafeina-rendimiento-deportivo',
    'rpe-sesion-carga-entrenamiento'
  ],
  'fuerza-o-estiramiento-flexibilidad': [
    'rango-movimiento-ejercicios-fuerza',
    'estiramiento-antes-de-entrenar',
    'foam-roller-movilidad'
  ],
  'pesas-antes-o-despues-del-cardio': [
    'combinar-fuerza-y-cardio',
    'orden-ejercicios-rutina',
    'intervalos-intensos-capacidad-aerobica'
  ],
  'musica-esfuerzo-entrenamiento': [
    'rpe-sesion-carga-entrenamiento',
    'intervalos-intensos-capacidad-aerobica',
    'adherencia-volver-al-gimnasio'
  ],
  'carbohidratos-antes-de-entrenar': [
    'carbohidratos-antes-de-pesas',
    'indice-glucemico-antes-de-correr',
    'desayuno-antes-de-un-fondo'
  ],
  'carbohidratos-durante-entrenamiento': [
    'carbohidratos-antes-de-entrenar',
    'hidratacion-tasa-sudoracion',
    'jugo-remolacha-resistencia'
  ],
  'hidratacion-tasa-sudoracion': [
    'carbohidratos-durante-entrenamiento',
    'carbohidratos-antes-de-entrenar',
    'energia-disponible-deporte'
  ],
  'cafeina-rendimiento-deportivo': [
    'entrenar-de-noche-y-dormir',
    'beta-alanina-esfuerzos-intensos',
    'jugo-remolacha-resistencia'
  ],
  'creatina-fuerza': [
    'creatina-ganancia-fuerza-tren-superior-inferior',
    'creatina-antes-o-despues-de-entrenar',
    'creatina-fase-de-carga-reservas'
  ],
  'beta-alanina-esfuerzos-intensos': [
    'cafeina-rendimiento-deportivo',
    'intervalos-intensos-capacidad-aerobica',
    'creatina-fuerza'
  ],
  'jugo-remolacha-resistencia': [
    'entrenamiento-fuerza-corredores',
    'carbohidratos-durante-entrenamiento',
    'cafeina-rendimiento-deportivo'
  ],
  'horario-proteina-despues-entrenar': [
    'proteina-entrenamiento-fuerza',
    'proteina-vegetal-fuerza',
    'carbohidratos-antes-de-entrenar'
  ],
  'energia-disponible-deporte': [
    'carbohidratos-antes-de-entrenar',
    'carbohidratos-durante-entrenamiento',
    'sueno-rendimiento-deportivo'
  ],
  'proteina-vegetal-fuerza': [
    'proteina-entrenamiento-fuerza',
    'horario-proteina-despues-entrenar',
    'creatina-fuerza'
  ],
  'sueno-rendimiento-deportivo': [
    'entrenar-de-noche-y-dormir',
    'energia-disponible-deporte',
    'masaje-deportivo-recuperacion'
  ],
  'recuperacion-inmersion-agua-fria': [
    'masaje-deportivo-recuperacion',
    'sueno-rendimiento-deportivo',
    'foam-roller-movilidad'
  ],
  'foam-roller-movilidad': [
    'fuerza-o-estiramiento-flexibilidad',
    'masaje-deportivo-recuperacion',
    'estiramiento-antes-de-entrenar'
  ],
  'periodizacion-fuerza': [
    'frecuencia-semanal-entrenamiento-fuerza',
    'series-semanales-hipertrofia',
    'taper-puesta-a-punto-competencia'
  ],
  'entrenamiento-pliometrico-salto': [
    'perdida-velocidad-series-fuerza',
    'calentamiento-neuromuscular-futbol',
    'entrada-en-calor-especifica'
  ],
  'entrenamiento-equilibrio-propiocepcion': [
    'entrenamiento-fuerza-adultos-mayores',
    'calentamiento-neuromuscular-futbol',
    'fuerza-prevencion-lesiones-deportivas'
  ],
  'entrenamiento-isometrico-fuerza': [
    'rango-movimiento-ejercicios-fuerza',
    'bandas-elasticas-para-fuerza',
    'fuerza-o-estiramiento-flexibilidad'
  ],
  'respiracion-entrenamiento-inspiratorio': [
    'intervalos-intensos-capacidad-aerobica',
    'entrenamiento-fuerza-corredores',
    'jugo-remolacha-resistencia'
  ],
  'entrenamiento-fuerza-corredores': [
    'combinar-fuerza-y-cardio',
    'pesas-antes-o-despues-del-cardio',
    'taper-puesta-a-punto-competencia'
  ],
  'entrenamiento-fuerza-adultos-mayores': [
    'entrenamiento-equilibrio-propiocepcion',
    'bandas-elasticas-para-fuerza',
    'maquinas-o-pesos-libres'
  ],
  'series-semanales-hipertrofia': [
    'frecuencia-semanal-entrenamiento-fuerza',
    'rutina-dividida-o-cuerpo-completo',
    'entrenar-al-fallo-muscular'
  ],
  'frecuencia-semanal-entrenamiento-fuerza': [
    'rutina-dividida-o-cuerpo-completo',
    'series-semanales-hipertrofia',
    'periodizacion-fuerza'
  ],
  'entrenar-al-fallo-muscular': [
    'repeticiones-en-reserva-rir',
    'series-descendentes-drop-sets',
    'perdida-velocidad-series-fuerza'
  ],
  'descanso-entre-series': [
    'superseries-ahorrar-tiempo',
    'entrenar-al-fallo-muscular',
    'cargas-livianas-pesadas-hipertrofia'
  ],
  'cargas-livianas-pesadas-hipertrofia': [
    'maquinas-o-pesos-libres',
    'entrenar-al-fallo-muscular',
    'series-semanales-hipertrofia'
  ],
  'orden-ejercicios-rutina': [
    'superseries-ahorrar-tiempo',
    'pesas-antes-o-despues-del-cardio',
    'rutina-dividida-o-cuerpo-completo'
  ],
  'rango-movimiento-ejercicios-fuerza': [
    'fuerza-o-estiramiento-flexibilidad',
    'tempo-repeticiones-hipertrofia',
    'entrenamiento-isometrico-fuerza'
  ],
  'tempo-repeticiones-hipertrofia': [
    'rango-movimiento-ejercicios-fuerza',
    'perdida-velocidad-series-fuerza',
    'cargas-livianas-pesadas-hipertrofia'
  ],
  'repeticiones-en-reserva-rir': [
    'entrenar-al-fallo-muscular',
    'perdida-velocidad-series-fuerza',
    'rpe-sesion-carga-entrenamiento'
  ],
  'perdida-velocidad-series-fuerza': [
    'repeticiones-en-reserva-rir',
    'entrenamiento-pliometrico-salto',
    'entrenar-al-fallo-muscular'
  ],
  'entrada-en-calor-especifica': [
    'calentamiento-prensa-fuerza-maxima',
    'entrada-en-calor-press-de-banca',
    'reactivacion-entretiempo-futbol'
  ],
  'estiramiento-antes-de-entrenar': [
    'entrada-en-calor-especifica',
    'fuerza-o-estiramiento-flexibilidad',
    'foam-roller-movilidad'
  ],
  'fuerza-prevencion-lesiones-deportivas': [
    'calentamiento-neuromuscular-futbol',
    'entrenamiento-equilibrio-propiocepcion',
    'entrenamiento-fuerza-corredores'
  ],
  'calentamiento-neuromuscular-futbol': [
    'fuerza-prevencion-lesiones-deportivas',
    'entrenamiento-equilibrio-propiocepcion',
    'entrada-en-calor-especifica'
  ],
  'proteina-entrenamiento-fuerza': [
    'horario-proteina-despues-entrenar',
    'proteina-vegetal-fuerza',
    'creatina-fuerza'
  ],
  'intervalos-intensos-capacidad-aerobica': [
    'combinar-fuerza-y-cardio',
    'respiracion-entrenamiento-inspiratorio',
    'rpe-sesion-carga-entrenamiento'
  ],
  'combinar-fuerza-y-cardio': [
    'pesas-antes-o-despues-del-cardio',
    'entrenamiento-fuerza-corredores',
    'intervalos-intensos-capacidad-aerobica'
  ],
  'taper-puesta-a-punto-competencia': [
    'periodizacion-fuerza',
    'sueno-rendimiento-deportivo',
    'entrenamiento-fuerza-corredores'
  ],
  'adherencia-volver-al-gimnasio': [
    'habito-socios-nuevos',
    'recuperar-socios',
    'musica-esfuerzo-entrenamiento'
  ],
  'rpe-sesion-carga-entrenamiento': [
    'musica-esfuerzo-entrenamiento',
    'repeticiones-en-reserva-rir',
    'periodizacion-fuerza'
  ],
  'calentamiento-prensa-fuerza-maxima': [
    'entrada-en-calor-especifica',
    'entrada-en-calor-press-de-banca',
    'pesas-antes-o-despues-del-cardio'
  ],
  'entrada-en-calor-press-de-banca': [
    'entrada-en-calor-especifica',
    'calentamiento-prensa-fuerza-maxima',
    'orden-ejercicios-rutina'
  ],
  'reactivacion-entretiempo-futbol': [
    'calentamiento-neuromuscular-futbol',
    'entrada-en-calor-especifica',
    'entrenamiento-pliometrico-salto'
  ],
  'carbohidratos-antes-de-pesas': [
    'carbohidratos-antes-de-entrenar',
    'desayuno-antes-de-un-fondo',
    'series-semanales-hipertrofia'
  ],
  'indice-glucemico-antes-de-correr': [
    'desayuno-antes-de-un-fondo',
    'carbohidratos-antes-de-entrenar',
    'carbohidratos-durante-entrenamiento'
  ],
  'desayuno-antes-de-un-fondo': [
    'indice-glucemico-antes-de-correr',
    'carbohidratos-durante-entrenamiento',
    'entrenamiento-fuerza-corredores'
  ],
  'creatina-ganancia-fuerza-tren-superior-inferior': [
    'creatina-fuerza',
    'creatina-fuerza-adultos-mayores',
    'creatina-fase-de-carga-reservas'
  ],
  'creatina-fuerza-adultos-mayores': [
    'entrenamiento-fuerza-adultos-mayores',
    'creatina-ganancia-fuerza-tren-superior-inferior',
    'creatina-fuerza'
  ],
  'creatina-antes-o-despues-de-entrenar': [
    'creatina-fase-de-carga-reservas',
    'creatina-fuerza',
    'creatina-ganancia-fuerza-tren-superior-inferior'
  ],
  'creatina-fase-de-carga-reservas': [
    'creatina-antes-o-despues-de-entrenar',
    'creatina-ganancia-fuerza-tren-superior-inferior',
    'creatina-fuerza'
  ]
}

export function relatedArticles(article, articles) {
  const picks = (readingLists[article.slug] ?? []).map(slug => articles.find(item => item.slug === slug))
  const sameCategory = articles.filter(item => item.category === article.category)
  return [...new Set([...picks, ...sameCategory, ...articles])]
    .filter(item => item && item.slug !== article.slug)
    .slice(0, 3)
    .map(({ slug, title, category, summary, image }) => ({ slug, title, category, summary, image }))
}
