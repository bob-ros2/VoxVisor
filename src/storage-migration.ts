// One-time migration of browser data saved before the rename to VoxVisor.
// New keys are always preferred; legacy keys are only copied when the new key
// is still empty, so existing settings, history, faces and wake models survive.
const LEGACY_LOCAL_STORAGE_KEYS: Record<string, string> = {
  'voxvisor.settings.v1': 'webhub.settings.v1',
  'voxvisor.history.v1': 'webhub.history.v1',
  'voxvisor.locale.v1': 'webhub.locale.v1',
  'voxvisor.vision.options.v1': 'webhub.vision.options.v1',
  'voxvisor.vision.faces.v1': 'webhub.vision.faces.v1',
};

export function migrateLegacyLocalStorage(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    for (const [key, legacyKey] of Object.entries(LEGACY_LOCAL_STORAGE_KEYS)) {
      if (localStorage.getItem(key) !== null) continue;
      const legacyValue = localStorage.getItem(legacyKey);
      if (legacyValue !== null) localStorage.setItem(key, legacyValue);
    }
  } catch {
    /* storage unavailable, full or disabled */
  }
}
