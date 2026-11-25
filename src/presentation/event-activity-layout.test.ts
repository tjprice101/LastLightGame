// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { emptyAccount } from '../game/account';
import { bindActivityDifficulties } from './calamity';
import { playRouteFromHash, playScreen } from './play-screen';

const activeTime = Date.parse('2026-11-11T05:00:00Z');
const closedTime = Date.parse('2026-12-01T01:00:00Z');

function account() {
  const value = emptyAccount();
  value.characters.ember = { level: 105, evolution: 6 };
  value.infusionStages.roses = 35;
  value.infusionStages.moon = 35;
  return value;
}

function render(hash: string, online: boolean, now: number) {
  const saved = account();
  const before = structuredClone(saved);
  document.body.innerHTML = playScreen(saved, { route: playRouteFromHash(hash), eventAccess: { online, now } });
  bindActivityDifficulties(document.body);
  return { saved, before };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('event activities in Play (D-498 N5)', () => {
  it('lists both displayed events as cards, never the unlaunched Sunshade', () => {
    const { saved, before } = render('#gameplay-events', true, activeTime);
    const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-play-list="events"] [data-play-route]'));
    expect(cards.map(card => card.querySelector('.lk-play-card-title')!.textContent)).toEqual(['Passion of Crimson Roses', 'The Harbor of Unreturned Names']);
    expect(cards.map(card => card.dataset.playRoute)).toEqual(['#gameplay-events/roses', '#gameplay-events/moon']);
    expect(document.body.textContent).not.toContain('Beneath the Borrowed Dawn');
    expect(saved).toEqual(before);
  });

  it('opens each event as its own view with entry, materials and Calamity where it has one', () => {
    render('#gameplay-events/roses', true, activeTime);
    expect(document.querySelector('[data-infusion="roses"]')).not.toBeNull();
    expect(document.body.textContent).toContain('Seed of Rosethorn');
    expect(document.querySelector('[data-activity-difficulty="roses"]')).not.toBeNull();
    document.querySelector<HTMLButtonElement>('[data-difficulty="calamity"]')!.click();
    expect(document.querySelector<HTMLElement>('[data-difficulty-panel="calamity"]')!.hidden).toBe(false);
    render('#gameplay-events/moon', true, activeTime);
    expect(document.querySelector('[data-infusion="moon"]')).not.toBeNull();
    expect(document.body.textContent).toContain('Seed of Moonwake');
    expect(document.querySelector('[data-activity-difficulty]')).toBeNull();
  });

  it.each([
    ['offline', false, activeTime],
    ['after closure', true, closedTime],
  ])('keeps both events browseable but unavailable %s', (_label, online, now) => {
    for (const id of ['roses', 'moon']) {
      const { saved, before } = render(`#gameplay-events/${id}`, online, now);
      expect(document.querySelector('[data-infusion]')).toBeNull();
      expect(document.querySelector('[data-page="special-banner-archive"]')).not.toBeNull();
      expect(document.querySelector<HTMLButtonElement>('.lk-play-enter button:disabled')).not.toBeNull();
      expect(saved).toEqual(before);
    }
    render('#gameplay-events', online, now);
    expect(Array.from(document.querySelectorAll('[data-play-list="events"] .lk-play-card-status')).map(line => line.textContent)).toEqual(['Entry unavailable', 'Entry unavailable']);
  });
});
