// The web-push handler lives in its own small service worker (/sw-push.js).
// It is registered only when someone turns notifications on or off, so ordinary
// visits never install a service worker.
export async function getPushRegistration(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw-push.js", { scope: "/" });
  return navigator.serviceWorker.ready;
}
