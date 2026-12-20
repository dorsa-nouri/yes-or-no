const ENDPOINT = 'https://yesno.wtf/api'
const TIMEOUT_MS = 10000
const ANSWERS = new Set(['yes', 'no', 'maybe'])

/**
 * Ask the Yes/No API for a verdict.
 *
 * @param {'yes' | 'no' | 'maybe'} [force] Optional answer override (handy for testing).
 * @returns {Promise<{ answer: string, forced: boolean, image: string }>}
 */
export async function fetchVerdict(force) {
  const query = force && ANSWERS.has(force) ? `?force=${encodeURIComponent(force)}` : ''
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(`${ENDPOINT}${query}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`The oracle answered with HTTP ${response.status}. Try again.`)
    }

    const data = await response.json()
    if (!ANSWERS.has(data?.answer) || !isHttpsUrl(data?.image)) {
      throw new Error('The oracle sent an unexpected reply. Try again.')
    }

    return {
      answer: data.answer,
      forced: Boolean(data.forced),
      image: data.image,
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The oracle took too long to answer. Try again.')
    }
    if (error instanceof TypeError) {
      throw new Error('Could not reach the oracle. Check your connection and try again.')
    }
    throw error
  } finally {
    clearTimeout(timeout)
  }
}

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
