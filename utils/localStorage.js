const REACTON_STORAGE_KEY = 'reacton_scores'

export function getStoredScores() {
    const empty = { prev: [], tries: 0, daily: {} }
    if (typeof window === 'undefined') return empty
    try {
        const raw = window.localStorage.getItem(REACTON_STORAGE_KEY)
        if (!raw) return empty
        const data = JSON.parse(raw)
        return {
            prev: Array.isArray(data.prev) ? data.prev : [],
            tries: typeof data.tries === 'number' ? data.tries : 0,
            daily: data.daily && typeof data.daily === 'object' && !Array.isArray(data.daily) ? data.daily : {},
        }
    } catch {
        return empty
    }
}

export function setStoredScores({ prev = [], tries = 0, daily = {} }) {
    if (typeof window === 'undefined') return
    try {
        window.localStorage.setItem(REACTON_STORAGE_KEY, JSON.stringify({ prev, tries, daily }))
    } catch (e) {
        console.warn('Could not save scores to localStorage', e)
    }
}
