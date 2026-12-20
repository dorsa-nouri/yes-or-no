import { ref } from 'vue'
import { fetchVerdict } from '../api/yesNo.js'

export function useYesNo() {
  const status = ref('idle') // idle | loading | answer | error
  const verdict = ref(null)
  const errorMessage = ref('')
  let latestRequest = 0

  async function ask(force) {
    const requestId = ++latestRequest
    status.value = 'loading'
    errorMessage.value = ''

    try {
      const data = await fetchVerdict(force)
      if (requestId !== latestRequest) return
      verdict.value = data
      status.value = 'answer'
    } catch (error) {
      if (requestId !== latestRequest) return
      errorMessage.value = error.message || 'Could not reach the oracle. Try again.'
      status.value = 'error'
    }
  }

  function reset() {
    latestRequest++
    status.value = 'idle'
    verdict.value = null
    errorMessage.value = ''
  }

  return { status, verdict, errorMessage, ask, reset }
}
