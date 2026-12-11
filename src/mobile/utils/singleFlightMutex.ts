export class SingleFlightMutex<T> {
  private inFlight: Promise<T> | null = null;

  async execute(action: () => Promise<T>): Promise<T> {
    if (this.inFlight) {
      return this.inFlight;
    }
    this.inFlight = action().finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }
}
