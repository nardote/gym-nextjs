import english from './translations-en.js'

// Map known server messages only. The API's raw messages and user-entered
// names stay unchanged; only the copy shown by the UI is translated.
const legacyCenterMessages = {
  "Gimnasio inválido.": "Centro de entrenamiento inválido.",
  "Gimnasio creado.": "Centro de entrenamiento creado.",
  "Ingresá un nombre de gimnasio de hasta 120 caracteres.": "Ingresá un nombre de centro de entrenamiento de hasta 120 caracteres.",
  "Ya administrás un gimnasio.": "Ya administrás un centro de entrenamiento.",
  "Pedile a tu gimnasio el código de invitación para activar esta cuenta.": "Pedile a tu centro de entrenamiento el código de invitación para activar esta cuenta.",
  "No tenés acceso a ese gimnasio.": "No tenés acceso a ese centro de entrenamiento.",
  "El gimnasio no tiene logo.": "El centro de entrenamiento no tiene logo.",
  "No tenés permisos de gestión en este gimnasio.": "No tenés permisos de gestión en este centro de entrenamiento.",
  "Solo un administrador puede configurar el gimnasio.": "Solo un administrador puede configurar el centro de entrenamiento.",
  "Cliente inexistente en este gimnasio.": "Cliente inexistente en este centro de entrenamiento.",
  "Esa cuenta ya está vinculada a este gimnasio.": "Esa cuenta ya está vinculada a este centro de entrenamiento.",
  "El gimnasio alcanzó el límite de socios de su plan.": "El centro de entrenamiento alcanzó el límite de socios de su plan.",
  "No tenés acceso a la rutina de este gimnasio.": "No tenés acceso a la rutina de este centro de entrenamiento.",
  "Cambió la moneda del gimnasio. Recargá la configuración.": "Cambió la moneda del centro de entrenamiento. Recargá la configuración.",
  "Cobertura inexistente en este gimnasio.": "Cobertura inexistente en este centro de entrenamiento.",
  "Cambió la moneda del gimnasio. Recargá el panel antes de registrar el pago.": "Cambió la moneda del centro de entrenamiento. Recargá el panel antes de registrar el pago.",
  "Elegí una cobertura activa de este gimnasio.": "Elegí una cobertura activa de este centro de entrenamiento.",
  "Desvinculá socios hasta llegar al límite de tu plan para seguir gestionando el gimnasio.": "Desvinculá socios hasta llegar al límite de tu plan para seguir gestionando el centro de entrenamiento.",
  "Ya hay una solicitud de suscripción para este gimnasio.": "Ya hay una solicitud de suscripción para este centro de entrenamiento.",
  "Hay un pago proporcional en proceso para este gimnasio.": "Hay un pago proporcional en proceso para este centro de entrenamiento.",
  "La actividad con agenda no está disponible en este gimnasio.": "La actividad con agenda no está disponible en este centro de entrenamiento.",
  "No tenés acceso a las clases de este gimnasio.": "No tenés acceso a las clases de este centro de entrenamiento.",
}

export function translate(text, language) {
  const label = Object.hasOwn(legacyCenterMessages, text) ? legacyCenterMessages[text] : text
  return language === 'en' && Object.hasOwn(english, label) ? english[label] : label
}
