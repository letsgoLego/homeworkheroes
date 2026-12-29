import { describe, expect, it } from 'vitest';
import { decidePushRepair } from '@/lib/pushWorker';

const on = {
  permission: 'granted' as NotificationPermission,
  hasStoredWebSubscription: true,
  hasLocalSubscription: true,
  workerIsPushWorker: true,
};

describe('decidePushRepair', () => {
  it('leaves a healthy subscription alone', () => {
    expect(decidePushRepair(on)).toBe('none');
  });

  it('subscribes again when notifications are on but the browser lost its subscription', () => {
    expect(decidePushRepair({ ...on, hasLocalSubscription: false, workerIsPushWorker: false })).toBe('resubscribe');
  });

  it('moves a subscription still held by the old app worker to the push worker', () => {
    expect(decidePushRepair({ ...on, workerIsPushWorker: false })).toBe('reregister');
  });

  it('never subscribes a browser where notifications were not allowed', () => {
    expect(decidePushRepair({ ...on, permission: 'default', hasLocalSubscription: false })).toBe('none');
    expect(decidePushRepair({ ...on, permission: 'denied', hasLocalSubscription: false })).toBe('none');
  });

  it('does nothing for someone who never turned notifications on', () => {
    expect(decidePushRepair({ ...on, hasStoredWebSubscription: false, hasLocalSubscription: false })).toBe('none');
  });
});
