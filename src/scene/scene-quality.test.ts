// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { interfaceQualityLow, lowerInterfaceQuality, rememberedLowQuality, SCENE_QUALITY_KEY, useQualityStorage, weakDevice } from './scene-quality';

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: vi.fn((key: string) => values.get(key) ?? null), setItem: vi.fn((key: string, value: string) => { values.set(key, value); }), removeItem: vi.fn((key: string) => { values.delete(key); }) };
}

describe('interface quality switch (N10c)', () => {
  afterEach(() => { useQualityStorage(null); delete document.documentElement.dataset.sceneQuality; vi.restoreAllMocks(); });

  it('lowers the interface for this session without writing anything unless asked to remember', () => {
    const storage = memoryStorage();
    useQualityStorage(storage);
    expect(interfaceQualityLow()).toBe(false);
    lowerInterfaceQuality();
    expect(document.documentElement.dataset.sceneQuality).toBe('low');
    expect(storage.setItem).not.toHaveBeenCalled();
  });
  it('remembers a slow-frame downgrade once under its own key', () => {
    const storage = memoryStorage();
    useQualityStorage(storage);
    lowerInterfaceQuality({ remember: true });
    lowerInterfaceQuality({ remember: true });
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(storage.setItem).toHaveBeenCalledWith(SCENE_QUALITY_KEY, 'low');
    expect(rememberedLowQuality()).toBe(true);
  });
  it('reads only "low" as a remembered downgrade and never rewrites another value', () => {
    const storage = memoryStorage({ [SCENE_QUALITY_KEY]: 'ultra' });
    useQualityStorage(storage);
    expect(rememberedLowQuality()).toBe(false);
    expect(storage.setItem).not.toHaveBeenCalled();
    useQualityStorage(null);
    expect(rememberedLowQuality()).toBe(false);
  });
  it('keeps the session low when storage refuses the write', () => {
    useQualityStorage({ getItem: () => null, setItem: () => { throw new Error('quota'); }, removeItem: () => {} });
    expect(() => lowerInterfaceQuality({ remember: true })).not.toThrow();
    expect(interfaceQualityLow()).toBe(true);
  });
  it('treats four cores or 4 GB of memory as a weak device', () => {
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(4);
    expect(weakDevice()).toBe(true);
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(16);
    expect(weakDevice()).toBe(false);
  });
});
