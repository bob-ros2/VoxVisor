import { afterEach, describe, expect, it, vi } from 'vitest';
import { migrateLegacyLocalStorage } from '../src/storage-migration';

function createStorage(entries: Record<string, string>): Storage {
  const map = new Map(Object.entries(entries));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    clear: () => map.clear(),
    key: (index) => Array.from(map.keys())[index] ?? null,
    get length() {
      return map.size;
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('legacy storage migration', () => {
  it('copies old keys when the new key does not exist yet', () => {
    const storage = createStorage({
      'webhub.settings.v1': '{"language":"de"}',
      'webhub.locale.v1': 'de',
      'webhub.vision.faces.v1': '[]',
    });
    vi.stubGlobal('localStorage', storage);

    migrateLegacyLocalStorage();

    expect(storage.getItem('voxvisor.settings.v1')).toBe('{"language":"de"}');
    expect(storage.getItem('voxvisor.locale.v1')).toBe('de');
    expect(storage.getItem('voxvisor.vision.faces.v1')).toBe('[]');
    expect(storage.getItem('voxvisor.history.v1')).toBeNull();
  });

  it('never overwrites data already stored under the new key', () => {
    const storage = createStorage({
      'webhub.settings.v1': 'old',
      'voxvisor.settings.v1': 'new',
    });
    vi.stubGlobal('localStorage', storage);

    migrateLegacyLocalStorage();

    expect(storage.getItem('voxvisor.settings.v1')).toBe('new');
  });
});
