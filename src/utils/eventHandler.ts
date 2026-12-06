/** Observe asynchronous work started by a browser event whose dispatcher ignores return values. */
export function eventHandler<Args extends unknown[]>(
  handler: (...args: Args) => unknown,
): (...args: Args) => void {
  return (...args) => {
    const result = handler(...args);
    if (result != null) Promise.resolve(result).catch(reportEventError);
  };
}

export function reportEventError(error: unknown): void {
  if (typeof globalThis.reportError === "function") globalThis.reportError(error);
  else console.error(error);
}
