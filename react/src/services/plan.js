const PLAN_KEY = 'dualconnect_plan'

export function getPlan() {
  return localStorage.getItem(PLAN_KEY) || 'gratuito'
}

export function setPlan(plan) {
  localStorage.setItem(PLAN_KEY, plan)
}

export function isPremium() {
  return getPlan() === 'premium'
}
