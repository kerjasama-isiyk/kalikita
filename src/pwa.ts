export type PwaState = 'initializing' | 'ready' | 'update' | 'unsupported' | 'dev' | 'error';
let state: PwaState = import.meta.env.DEV ? 'dev' : 'initializing';
const listeners = new Set<(value: PwaState) => void>();
function publish(value: PwaState) { state = value; listeners.forEach(fn => fn(value)); }
export function subscribePwa(fn: (value: PwaState) => void) { listeners.add(fn); fn(state); return () => { listeners.delete(fn); }; }
let registration: ServiceWorkerRegistration | undefined;
let updating = false;
let updateTimer: ReturnType<typeof setTimeout> | undefined;
const observed = new WeakSet<ServiceWorker>();
function observe(worker: ServiceWorker | null) {
  if (!worker || observed.has(worker)) return;
  observed.add(worker);
  const check = () => {
    if (worker.state === 'installed' && navigator.serviceWorker.controller) publish('update');
    if (worker.state === 'redundant' && !navigator.serviceWorker.controller) publish('error');
  };
  worker.addEventListener('statechange', check);
  check();
}
if (!import.meta.env.DEV) {
  if (!('serviceWorker' in navigator)) publish('unsupported');
  else {
    const sw = navigator.serviceWorker;
    sw.addEventListener('controllerchange', () => {
      if (updating) {
        if (updateTimer !== undefined) clearTimeout(updateTimer);
        window.location.reload();
      } else if (sw.controller) {
        // Another tab may have accepted the update. Do not interrupt a session.
        if (state !== 'update') publish('ready');
      }
    });
    void sw.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL, updateViaCache: 'none' })
      .then(reg => {
        registration = reg;
        reg.addEventListener('updatefound', () => observe(reg.installing));
        observe(reg.installing);
        if (reg.waiting && sw.controller) publish('update');
        else if (sw.controller) publish('ready');
        void sw.ready.then(() => { if (sw.controller && state !== 'update') publish('ready'); });
        window.addEventListener('online', () => { void reg.update().catch(() => {}); });
      }).catch(() => publish(sw.controller ? 'ready' : 'error'));
  }
}
export async function applyUpdate() {
  if (updating) return;
  const waiting = registration?.waiting;
  if (!waiting) {
    // Another tab has already activated the waiting release.
    window.location.reload();
    return;
  }
  updating = true;
  updateTimer = setTimeout(() => { updating = false; publish('update'); }, 15000);
  try { waiting.postMessage({ type: 'SKIP_WAITING' }); }
  catch (error) { updating = false; clearTimeout(updateTimer); throw error; }
}
