const KEY_EMPRESA = 'dualconnect_plan_empresa'
const KEY_CENTRO = 'dualconnect_plan_centro'

export const PLANES_EMPRESA = {
  start:  { nombre: 'Start',  precio: '24 €/mes',  vacantes_activas: 3,    candidaturas_mes: 40,  evaluaciones: false, usuarios: 1  },
  growth: { nombre: 'Growth', precio: '59 €/mes',  vacantes_activas: 12,   candidaturas_mes: 220, evaluaciones: true,  usuarios: 3  },
  pro:    { nombre: 'Pro',    precio: '119 €/mes', vacantes_activas: null,  candidaturas_mes: null, evaluaciones: true,  usuarios: 10 },
}

export const PLANES_CENTRO = {
  esencial: { nombre: 'Esencial', precio: '29 €/mes',  alumnos: 120,  convenios: 8,  exportacion_csv: false, historial_extendido: false },
  plus:     { nombre: 'Plus',     precio: '69 €/mes',  alumnos: 400,  convenios: 30, exportacion_csv: true,  historial_extendido: false },
  avanzado: { nombre: 'Avanzado', precio: '129 €/mes', alumnos: null, convenios: null, exportacion_csv: true, historial_extendido: true  },
}

export function getPlanEmpresa() {
  return localStorage.getItem(KEY_EMPRESA) || 'start'
}

export function getPlanCentro() {
  return localStorage.getItem(KEY_CENTRO) || 'esencial'
}

export function setPlanEmpresa(plan) {
  localStorage.setItem(KEY_EMPRESA, plan)
}

export function setPlanCentro(plan) {
  localStorage.setItem(KEY_CENTRO, plan)
}

export function canEmpresa(feature, plan) {
  const p = PLANES_EMPRESA[plan] ?? PLANES_EMPRESA.start
  return Boolean(p[feature])
}

export function canCentro(feature, plan) {
  const p = PLANES_CENTRO[plan] ?? PLANES_CENTRO.esencial
  return Boolean(p[feature])
}

// legacy compat
export function getPlan() { return getPlanEmpresa() }
export function setPlan(plan) { setPlanEmpresa(plan) }
export function isPremium() { return getPlanEmpresa() === 'pro' }
