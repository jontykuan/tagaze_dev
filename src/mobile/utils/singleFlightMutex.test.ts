import { describe, it, expect, vi } from 'vitest';
import { SingleFlightMutex } from './singleFlightMutex';

describe('Slice 01: SingleFlightMutex (Specifier)', () => {
  it('deduplicates concurrent calls and executes the underlying task exactly once', async () => {
    const mutex = new SingleFlightMutex<string>();
    const task = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
      return 'T_NEW';
    });

    const results = await Promise.all([
      mutex.execute(task),
      mutex.execute(task),
      mutex.execute(task),
      mutex.execute(task),
      mutex.execute(task)
    ]);

    expect(task).toHaveBeenCalledTimes(1);
    expect(results).toEqual(['T_NEW', 'T_NEW', 'T_NEW', 'T_NEW', 'T_NEW']);
  });

  it('allows a subsequent call after the previous task finishes', async () => {
    const mutex = new SingleFlightMutex<string>();
    const task1 = vi.fn(async () => 'T_FIRST');
    const task2 = vi.fn(async () => 'T_SECOND');

    const res1 = await mutex.execute(task1);
    const res2 = await mutex.execute(task2);

    expect(task1).toHaveBeenCalledTimes(1);
    expect(task2).toHaveBeenCalledTimes(1);
    expect(res1).toBe('T_FIRST');
    expect(res2).toBe('T_SECOND');
  });

  it('clears in-flight promise and propagates error when task rejects', async () => {
    const mutex = new SingleFlightMutex<string>();
    const failingTask = vi.fn(async () => {
      throw new Error('REFRESH_FAILED');
    });

    await expect(mutex.execute(failingTask)).rejects.toThrow('REFRESH_FAILED');

    // Subsequent call should be allowed to run
    const recoveryTask = vi.fn(async () => 'RECOVERED');
    const res = await mutex.execute(recoveryTask);
    expect(res).toBe('RECOVERED');
  });
});
