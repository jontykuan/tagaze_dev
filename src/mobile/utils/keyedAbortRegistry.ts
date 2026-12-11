export class KeyedAbortRegistry {
  private readonly map = new Map<string, AbortController>();

  register(key: string, controller: AbortController): void {
    const existing = this.map.get(key);
    if (existing && !existing.signal.aborted) {
      existing.abort();
    }
    this.map.set(key, controller);
  }

  get(key: string): AbortController | undefined {
    return this.map.get(key);
  }

  clear(key: string, controller?: AbortController): void {
    if (!controller || this.map.get(key) === controller) {
      this.map.delete(key);
    }
  }
}
