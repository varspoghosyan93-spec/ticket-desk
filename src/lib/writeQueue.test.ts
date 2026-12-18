import { describe, expect, it, vi } from 'vitest'
import { createWriteQueue, withRetry } from './writeQueue'

function deferred<T = void>() {
  let resolve!: (value: T) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('createWriteQueue', () => {
  it('never runs more than the limit at the same time', async () => {
    const run = createWriteQueue(4)
    const tasks = Array.from({ length: 6 }, () => deferred())
    let running = 0
    let maxRunning = 0

    const results = tasks.map((task) =>
      run(async () => {
        running += 1
        maxRunning = Math.max(maxRunning, running)
        await task.promise
        running -= 1
      }),
    )

    await flush()
    expect(running).toBe(4)

    tasks[0].resolve()
    await flush()
    expect(running).toBe(4)

    tasks.forEach((task) => task.resolve())
    await Promise.all(results)
    expect(maxRunning).toBe(4)
  })

  it('frees the slot when a task fails', async () => {
    const run = createWriteQueue(1)
    const failed = run(() => Promise.reject(new Error('boom')))
    const next = run(() => Promise.resolve('ok'))

    await expect(failed).rejects.toThrow('boom')
    await expect(next).resolves.toBe('ok')
  })
})

describe('withRetry', () => {
  it('retries temporary errors and then succeeds', async () => {
    const task = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('temporary'))
      .mockResolvedValueOnce('saved')

    await expect(withRetry(task, () => true, 2, 0)).resolves.toBe('saved')
    expect(task).toHaveBeenCalledTimes(2)
  })

  it('does not retry errors that are not temporary', async () => {
    const task = vi.fn<() => Promise<string>>().mockRejectedValue(new Error('conflict'))

    await expect(withRetry(task, () => false, 2, 0)).rejects.toThrow('conflict')
    expect(task).toHaveBeenCalledTimes(1)
  })
})