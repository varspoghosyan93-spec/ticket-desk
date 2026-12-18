export function createWriteQueue(limit: number) {
  let running = 0
  const waiting: Array<() => void> = []

  const startNext = () => {
    if (running >= limit) return
    const start = waiting.shift()
    if (start) start()
  }

  return function run<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      waiting.push(() => {
        running += 1
        task()
          .then(resolve, reject)
          .finally(() => {
            running -= 1
            startNext()
          })
      })
      startNext()
    })
  }
}


export async function withRetry<T>(
  task: () => Promise<T>,
  shouldRetry: (error: unknown) => boolean,
  retries = 2,
  delayMs = 300,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task()
    } catch (error) {
      if (attempt >= retries || !shouldRetry(error)) throw error
      await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)))
    }
  }
}