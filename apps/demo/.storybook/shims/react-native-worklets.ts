export function scheduleOnRN<Args extends unknown[]>(
  fn: (...args: Args) => unknown,
  ...args: Args
): void {
  queueMicrotask(() => {
    fn(...args);
  });
}
