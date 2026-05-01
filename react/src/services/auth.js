const TOKEN_KEY = 'dualconnect_token'
const USER_KEY = 'dualconnect_user'
const AUTH_EVENT = 'dualconnect-auth-changed'

function notifyAuthChanged() {
  window.dispatchEvent(new Event(AUTH_EVENT))
}

export function saveSession(accessToken, user) {
  localStorage.setItem(TOKEN_KEY, accessToken)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  notifyAuthChanged()
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  notifyAuthChanged()
}

export function isAuthenticated() {
  return Boolean(getToken())
}

export function subscribeAuthChange(listener) {
  window.addEventListener(AUTH_EVENT, listener)

  return () => {
    window.removeEventListener(AUTH_EVENT, listener)
  }
}
