import { useLanguage } from './language.jsx'

const errors = new WeakMap()
let nextErrorId = 0

export function clearFieldError(control) {
  const entry = errors.get(control)
  if (!entry) return
  entry.message.remove()
  for (const [attribute, value] of entry.attributes) {
    if (value === null) control.removeAttribute(attribute)
    else control.setAttribute(attribute, value)
  }
  errors.delete(control)
}

function displayError(control, text) {
  clearFieldError(control)
  const message = document.createElement('span')
  message.className = 'field-error'
  message.id = 'field-error-' + nextErrorId++
  message.setAttribute('role', 'alert')
  message.textContent = text
  const attributes = ['aria-invalid', 'aria-describedby'].map(attribute => [attribute, control.getAttribute(attribute)])
  control.setAttribute('aria-invalid', 'true')
  control.setAttribute('aria-describedby', [attributes[1][1], message.id].filter(Boolean).join(' '))
  const group = control.closest('[data-error-group]')
  const label = control.closest('label')
  if (group) group.after(message)
  else if (label) label.append(message)
  else control.after(message)
  errors.set(control, { message, attributes })
}

export function showFieldError(form, error, translate, field = error.field) {
  const control = field && Array.from(form.elements).find(element => element.name === field && !element.disabled)
  if (!control || !form.isConnected) return false
  displayError(control, translate(error.message))
  const focusTarget = control.hidden ? control.closest('[data-error-group]')?.querySelector('button') : control
  focusTarget?.focus()
  return true
}

export function ValidatedForm({ onSubmit, ...props }) {
  const { t } = useLanguage()

  function submit(event) {
    const form = event.currentTarget
    for (const control of form.elements) clearFieldError(control)
    if (form.checkValidity()) {
      onSubmit(event)
      return
    }
    event.preventDefault()
    Array.from(form.elements).find(control => control.willValidate && !control.validity.valid)?.focus()
  }

  function clearChanged(event) {
    const group = event.target.closest('[data-error-group]')
    if (group) {
      for (const control of group.querySelectorAll('input, select, textarea')) clearFieldError(control)
    } else clearFieldError(event.target)
  }

  return <form {...props} noValidate onSubmit={submit} onChangeCapture={clearChanged}
    onInvalidCapture={event => {
      event.preventDefault()
      displayError(event.target, event.target.validationMessage || t("Revisá este campo."))
    }} />
}

export const newPasswordHint = "Mínimo 8 caracteres, con al menos una mayúscula, una minúscula y un número."
export const newPasswordRules = { pattern: String.raw`(?=[\s\S]*\p{Lu})(?=[\s\S]*\p{Ll})(?=[\s\S]*[0-9])[\s\S]+` }
