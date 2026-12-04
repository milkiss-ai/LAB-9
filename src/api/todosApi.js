const STORAGE_KEY = 'todos'
const MOCK_DELAY_MS = 250

function readStoredTodos() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function createAbortError() {
  return new DOMException('Поиск отменён', 'AbortError')
}

export function searchTodos(query, { signal } = {}) {
  const normalized = query.trim().toLowerCase()

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError())
      return
    }

    console.info(`[API] searchTodos("${normalized}")`)

    let timerId

    const onAbort = () => {
      clearTimeout(timerId)
      reject(createAbortError())
    }

    timerId = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)

      const todos = readStoredTodos()
      const matched = normalized
        ? todos.filter((todo) => todo.text.toLowerCase().includes(normalized))
        : todos

      resolve(matched)
    }, MOCK_DELAY_MS)

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}
