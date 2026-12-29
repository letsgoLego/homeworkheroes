import { supabase } from '@/integrations/supabase/client';
import { isNative } from '@/lib/platform';

// The web-push handler lives in its own small service worker (/sw-push.js).
// It is registered when someone turns notifications on or off, and re-registered
// by repairWebPush() for people who already had notifications on, so visitors
// who never asked for notifications never install a service worker.
export async function getPushRegistration(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw-push.js", { scope: "/" });
  return navigator.serviceWorker.ready;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export type WebPushError = 'config' | 'invalid' | 'store';

/** Subscribes this browser to push and stores the endpoint. Permission must already be granted. */
export async function subscribeThisBrowser(userId: string): Promise<WebPushError | null> {
  const { data: config, error: configError } = await supabase.functions.invoke('get-push-config');
  if (configError || !config?.publicKey) {
    console.error('Failed to get push config:', configError);
    return 'config';
  }

  const registration = await getPushRegistration();
  const subscription = await (registration as any).pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(config.publicKey),
  });

  const json = subscription.toJSON();
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) return 'invalid';

  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { error } = await (supabase as any)
    .from('push_subscriptions')
    .upsert({
      user_id: userId,
      endpoint: json.endpoint,
      p256dh: json.keys.p256dh,
      auth_key: json.keys.auth,
      platform: 'web',
      timezone,
    }, { onConflict: 'user_id,endpoint' });
  if (error) {
    console.error('Failed to store subscription:', error);
    return 'store';
  }
  return null;
}

export type PushRepairAction = 'none' | 'reregister' | 'resubscribe';

/**
 * What this browser needs so that notifications a person already turned on keep
 * arriving. "granted" permission is the sign that they were turned on here.
 */
export function decidePushRepair(state: {
  permission: NotificationPermission;
  hasStoredWebSubscription: boolean;
  hasLocalSubscription: boolean;
  workerIsPushWorker: boolean;
}): PushRepairAction {
  if (!state.hasStoredWebSubscription || state.permission !== 'granted') return 'none';
  if (!state.hasLocalSubscription) return 'resubscribe';
  return state.workerIsPushWorker ? 'none' : 'reregister';
}

/** 'ok' = this browser receives pushes (or never asked to); 'broken' = turned on here but could not be restored. */
export type PushRepairResult = 'ok' | 'broken';

const repairs = new Map<string, Promise<PushRepairResult>>();

/**
 * The old app worker (/sw.js) held the push subscription and is now removed by
 * its kill-switch, which silently ends the subscription. Restore it without the
 * person having to turn notifications off and on again. Safe to call on every load.
 */
export function repairWebPush(userId: string): Promise<PushRepairResult> {
  const running = repairs.get(userId);
  if (running) return running;
  const run = doRepair(userId).catch((err): PushRepairResult => {
    console.warn('[push] repair failed:', err);
    return 'broken';
  });
  repairs.set(userId, run);
  // Check again on the next call: the kill-switch may remove the worker later.
  void run.finally(() => repairs.delete(userId));
  return run;
}

async function doRepair(userId: string): Promise<PushRepairResult> {
  if (typeof window === 'undefined' || isNative()) return 'ok';
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return 'ok';
  if (Notification.permission !== 'granted') return 'ok';

  const { data } = await (supabase as any)
    .from('push_subscriptions')
    .select('id')
    .eq('user_id', userId)
    .not('endpoint', 'is', null)
    .limit(1);
  const hasStoredWebSubscription = !!(data && data.length > 0);

  const registration = await navigator.serviceWorker.getRegistration('/');
  const local = registration ? await registration.pushManager.getSubscription() : null;
  const worker = registration?.active ?? registration?.waiting ?? registration?.installing;
  const workerIsPushWorker = !!worker && new URL(worker.scriptURL).pathname === '/sw-push.js';

  const action = decidePushRepair({
    permission: Notification.permission,
    hasStoredWebSubscription,
    hasLocalSubscription: !!local,
    workerIsPushWorker,
  });

  if (action === 'none') return 'ok';
  if (action === 'reregister') {
    // Same scope, so the existing subscription moves over to the push worker.
    await getPushRegistration();
    return 'ok';
  }
  return (await subscribeThisBrowser(userId)) === null ? 'ok' : 'broken';
}
