import { beforeNavigation, trackUsage } from './usage.js'

// Stable event names keep the funnel independent of language and form values.
const milestones = [
  { coverage: 'demo_start', save: 'demo_payment_review', complete: 'demo_payment_saved' },
  {
    name: 'demo_workout_start', week: 'demo_template_created', add: 'demo_week_added',
    exercise: 'demo_exercise_picker', days: 'demo_exercise_selected', details: 'demo_exercise_details',
    review: 'demo_workout_review', open: 'demo_assignment_start', template: 'demo_template_picker',
    assign: 'demo_template_selected', complete: 'demo_workout_assigned'
  },
  { slot: 'demo_booking_start', confirm: 'demo_booking_dialog', complete: 'demo_booking_confirmed' },
  { signup: 'demo_signup_view' }
]

export function recordDemoStep(reached, scene, step) {
  const name = milestones[scene]?.[step]
  if (typeof name !== 'string' || reached.has(name)) return
  reached.add(name)
  trackUsage(name)
}

export function demoSignupClick(event) {
  if (event.defaultPrevented || (event.button !== 0 && event.button !== 1)) return
  const name = 'demo_signup_click'
  if (event.button === 1 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    trackUsage(name)
    return
  }
  const pending = beforeNavigation(name)
  if (!pending) return
  const url = event.currentTarget.href
  event.preventDefault()
  pending.finally(() => window.location.assign(url))
}
