const THEME_KEY = 'dualconnect_theme'

export function getTheme() {
  return localStorage.getItem(THEME_KEY) || 'light'
}

export function toggleTheme() {
  const actual = getTheme()
  const nuevo = actual === 'dark' ? 'light' : 'dark'

  localStorage.setItem(THEME_KEY, nuevo)
  document.body.setAttribute('data-theme', nuevo)
  document.body.setAttribute('data-bs-theme', nuevo)

  return nuevo
}
