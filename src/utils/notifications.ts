export type PermissionStatusValue = 'granted' | 'denied' | 'prompt' | 'unsupported';

export interface DevicePermissionsSnapshot {
  notifications: PermissionStatusValue;
  geolocation: PermissionStatusValue;
  camera: PermissionStatusValue;
}

export async function queryDevicePermissions(): Promise<DevicePermissionsSnapshot> {
  let notifications: PermissionStatusValue = 'unsupported';
  if (typeof window !== 'undefined' && 'Notification' in window) {
    const p = window.Notification.permission;
    notifications = p === 'default' ? 'prompt' : p;
  }

  let geolocation: PermissionStatusValue =
    typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported';
  let camera: PermissionStatusValue =
    typeof navigator !== 'undefined' &&
    typeof navigator.mediaDevices?.getUserMedia === 'function'
      ? 'prompt'
      : 'unsupported';

  if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
    try {
      const geoRes = await navigator.permissions.query({
        name: 'geolocation' as PermissionName,
      });
      geolocation = geoRes.state;
    } catch {
      // Browser does not support querying geolocation permission state
    }

    try {
      const camRes = await navigator.permissions.query({
        name: 'camera' as PermissionName,
      });
      camera = camRes.state;
    } catch {
      // Browser does not support querying camera permission state
    }
  }

  return { notifications, geolocation, camera };
}

export async function requestNotificationAccess(): Promise<PermissionStatusValue> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await window.Notification.requestPermission();
    return result === 'default' ? 'prompt' : result;
  } catch {
    return 'denied';
  }
}

export function triggerNativeNotification(title: string, body: string): boolean {
  if (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    window.Notification.permission === 'granted'
  ) {
    try {
      new window.Notification(title, { body });
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
