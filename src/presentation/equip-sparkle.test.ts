// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const play = vi.fn((..._args: unknown[]) => () => {});
vi.mock('../ui-kit/fx-canvas', () => ({ fxLayer: () => ({ play }) }));

const { equipSparkle } = await import('./conduit-presentation');

describe('equip sparkle (D-501)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    play.mockClear();
    delete document.documentElement.dataset.motion;
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
    delete document.documentElement.dataset.motion;
  });

  it('does nothing for a slot that is no longer on screen', () => {
    const slot = document.createElement('li');
    equipSparkle(slot, 'Legendary');
    expect(play).not.toHaveBeenCalled();
    expect(slot.hasAttribute('data-lk-equipped')).toBe(false);
  });

  it('plays one finite burst, sheen and glow in the rarity colour, then removes every trace', () => {
    const slot = document.createElement('li');
    document.body.append(slot);
    equipSparkle(slot, 'Legendary');
    expect(play).toHaveBeenCalledTimes(1);
    expect(play.mock.calls[0]?.[3]).toMatchObject({ color: expect.any(String), strength: .55 });
    expect(slot.hasAttribute('data-lk-equipped')).toBe(true);
    expect(slot.querySelector('.luster-sheen')).not.toBeNull();
    vi.advanceTimersByTime(1000);
    expect(slot.hasAttribute('data-lk-equipped')).toBe(false);
    expect(slot.querySelector('.luster-sheen')).toBeNull();
    expect(slot.classList.contains('luster-host')).toBe(false);
  });

  it('shows only the static confirmed highlight under Reduce motion', () => {
    document.documentElement.dataset.motion = 'reduced';
    const slot = document.createElement('li');
    document.body.append(slot);
    const stop = equipSparkle(slot, 'Omnic');
    expect(play).not.toHaveBeenCalled();
    expect(slot.hasAttribute('data-lk-confirmed')).toBe(true);
    expect(slot.hasAttribute('data-lk-equipped')).toBe(false);
    expect(slot.querySelector('.luster-sheen')).toBeNull();
    stop();
    expect(slot.hasAttribute('data-lk-confirmed')).toBe(false);
  });
});
