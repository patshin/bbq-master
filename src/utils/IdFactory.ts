export class IdFactory {
  private nextId = 1;

  next(prefix = "piece"): string {
    const id = `${prefix}-${this.nextId}`;
    this.nextId += 1;
    return id;
  }

  reset(): void {
    this.nextId = 1;
  }
}
