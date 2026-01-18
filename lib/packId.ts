export function makePackId(): string {
    // Simple unique-enough id for MVP (no DB). Replace with UUID later if you want.
    return `pk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
  