const KEY = 'polaroid-studio:template-favorites'

export function getFavoriteTemplates() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function setFavoriteTemplates(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(Array.from(new Set(ids))))
  } catch {
    // ignore storage failures
  }
}

export function toggleFavoriteTemplate(id) {
  const current = getFavoriteTemplates()
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
  setFavoriteTemplates(next)
  return next
}
