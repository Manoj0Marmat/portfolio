export function lifecycle<T>(
  open: () => Promise<T>,
  close: (resource: T) => Promise<void>,
  idle = 300000,
) {
  let current: T | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let busy = false;
  function arm() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      void stop().catch(() => arm());
    }, idle);
    timer.unref?.();
  }
  async function stop() {
    if (busy) throw Error("A SQL request is in progress.");
    clearTimeout(timer);
    if (current === undefined) return;
    busy = true;
    try {
      await close(current);
      current = undefined;
    } catch (error) {
      arm();
      throw error;
    } finally {
      busy = false;
    }
  }
  async function use<R>(fn: (resource: T) => Promise<R>) {
    if (busy) throw Error("Wait for the current SQL operation.");
    clearTimeout(timer);
    busy = true;
    try {
      current ??= await open();
      return await fn(current);
    } finally {
      busy = false;
      if (current !== undefined) arm();
    }
  }
  return {
    use,
    stop,
    status: () => (busy ? "Busy" : current === undefined ? "Stopped" : "Ready"),
  };
}
