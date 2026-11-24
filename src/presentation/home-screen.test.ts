// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { emptyAccount, type Account } from '../game/account';
import { getStarter } from '../content/starters';
import { characterArt, characterName } from '../content/character-art';
import { attendanceReward } from '../content/social-calendar';
import { storyEncounter, storyRules } from '../content/story';
import { chapterOneTitle } from '../content/story-codex';
import { createCreatureCopy } from '../game/character-instances';
import type { SocialCalendarView } from '../online/social-calendar';
import { assetUrl } from './portrait';
import { homeScreen, updateHomeAttendance } from './home-screen';

function account(): Account {
  return { ...emptyAccount(), characters: { ember: { level: 12, evolution: 1 }, tide: { level: 20, evolution: 1 } }, squad: ['tide', 'ember'] };
}
function mount(html: string): HTMLElement {
  const host = document.createElement('main');
  host.innerHTML = html;
  return host;
}
function attendance(overrides: Partial<SocialCalendarView> = {}): SocialCalendarView {
  return {
    serverTime: Date.parse('2026-11-12T02:00:00Z'), resetDay: '2026-11-11', nextResetAt: '2026-11-13T01:00:00Z',
    month: '2026-11', attendance: 6, daysInMonth: 30, attendedToday: false, streak: 6,
    nextReward: attendanceReward(7, 7), giftSentToday: false, seedChoices: [], mail: [], ...overrides,
  };
}

describe('Home on the interface kit (D-497, G1a)', () => {
  it('is one kit screen with a single heading and no legacy class names', () => {
    const html = homeScreen(getStarter('tide'), account());
    expect(html).toMatch(/^<section class="lk-screen" data-menu-screen="home"/);
    expect(html.match(/<h1/g)).toHaveLength(1);
    const classes = [...html.matchAll(/class="([^"]+)"/g)].flatMap(match => match[1]!.split(' '));
    // The only non-kit class is the shared portrait image the Team screens also use.
    expect(classes.filter(name => !name.startsWith('lk-') && name !== 'radiant-ally-art' && name !== 'ui-icon')).toEqual([]);
  });

  it('stages the acquired leader with exact level, attunement and Leader Skill, and lists the squad in order without writes', () => {
    const wallet = account();
    const before = structuredClone(wallet);
    const host = mount(homeScreen(getStarter('tide'), wallet));
    const stage = host.querySelector('.lk-home-stage')!;
    expect(stage.querySelector('.lk-home-name')?.textContent).toBe(characterName('tide', 1));
    expect(stage.textContent).toContain('Oceanic');
    expect(stage.textContent).toContain('Lv.20');
    expect(stage.textContent).toContain('Leader Skill ·');
    expect(stage.querySelector('.lk-home-portrait')?.getAttribute('data-team-character')).toBe('tide');
    expect(stage.querySelector('img')?.getAttribute('src')).toContain(`characters/${characterArt('tide', 1).art}.png`);
    const members = Array.from(host.querySelectorAll<HTMLElement>('[data-home-member]'));
    expect(members.map(member => member.dataset.teamCharacter ?? 'empty')).toEqual(['tide', 'ember', 'empty']);
    expect(members[0]!.getAttribute('aria-label')).toContain('squad leader');
    expect(members[2]!.dataset.teamArea).toBe('squad');
    expect(host.querySelector('[data-home-leader] .lk-panel-aside')?.textContent).toBe('2 / 3 Element-Bearers');
    expect(host.querySelector('[data-home-loadouts]')?.getAttribute('data-page')).toBe('team');
    expect(host.textContent).toContain('Manage squad');
    for (const wording of ['Frozen', 'Preview', 'preview', 'study', 'Radiant Encounters', 'data-page="radiant"']) expect(host.innerHTML).not.toContain(wording);
    expect(wallet).toEqual(before);
  });

  it('reaches every primary destination from visible controls, with nothing hidden behind a carousel', () => {
    const host = mount(homeScreen(getStarter('tide'), account()));
    for (const page of ['events', 'stores', 'inventory', 'collections', 'team', 'story', 'summon', 'gameplay', 'profile'])
      expect(host.querySelector(`[data-page="${page}"]`), page).not.toBeNull();
    expect(host.querySelector('[hidden]')).toBeNull();
    expect(host.querySelector('[data-home-carousel], [data-home-slide]')).toBeNull();
    expect(host.querySelector('[data-war-activity]')?.getAttribute('data-page')).toBe('gameplay');
    for (const link of Array.from(host.querySelectorAll('.lk-home-links button'))) expect(link.textContent?.trim()).not.toBe('');
  });

  it('shows a stored pre-D-471 six-member squad as its first three without writing', () => {
    const wallet = account();
    const ids = ['tide', 'ember', 'sprout', 'atmoso', 'bruno', 'elise'] as const;
    for (const id of ids) wallet.characters[id] ??= { level: 1, evolution: 1 };
    wallet.squad = [...ids];
    const before = structuredClone(wallet);
    const host = mount(homeScreen(getStarter('tide'), wallet));
    expect(host.querySelectorAll('[data-home-member]:not([data-empty])')).toHaveLength(3);
    expect(host.querySelector('[data-team-character="atmoso"]')).toBeNull();
    expect(wallet).toEqual(before);
  });

  it('never shows captured Elemental-Devourers as squad members and asks for a replacement', () => {
    const wallet = account();
    const copy = createCreatureCopy('infusion:treasury:0', 1, 65);
    wallet.capturedCharacters = [copy];
    wallet.squad = [copy.instanceId];
    const before = structuredClone(wallet);
    const html = homeScreen(getStarter('ember'), wallet);
    expect(html).not.toContain(copy.instanceId);
    expect(html).toContain('One saved member is not an acquired Element-Bearer and cannot fight.');
    expect(mount(html).querySelectorAll('[data-home-member][data-empty]')).toHaveLength(3);
    expect(html).toContain('No leader selected');
    expect(wallet).toEqual(before);
  });

  it.each([0, 19, 20, 22, 39, 40, 59, 60, 79, 80, 99, 100, 119, 120])('continues Story at the current arena after %i completed stages without changing progress', (completed) => {
    const wallet = account();
    wallet.storyCompleted = completed;
    const before = structuredClone(wallet);
    const encounter = storyEncounter(Math.min(storyRules.stages, completed + 1));
    const story = mount(homeScreen(getStarter('tide'), wallet)).querySelector<HTMLElement>('.lk-home-story')!;
    expect(story.dataset.page).toBe('story');
    expect(story.querySelector('img')?.getAttribute('src')).toBe(assetUrl(`backgrounds/${encounter.background}`));
    expect(story.textContent).toContain(`${completed} / ${storyRules.stages} cleared`);
    expect(story.textContent).toContain('Story · Chapter 1');
    expect(story.textContent).toContain(chapterOneTitle);
    expect(story.querySelector('[role="meter"]')?.getAttribute('aria-valuenow')).toBe(String(completed));
    expect(story.querySelector('.lk-home-cta')?.textContent).toContain(completed >= storyRules.stages ? 'Replay' : 'Continue');
    expect(story.innerHTML).not.toContain('story-world-map.png');
    expect(wallet).toEqual(before);
  });

  it('reports an account error instead of rendering an empty Home', () => {
    expect(homeScreen(getStarter('ember'), null)).toContain('role="alert"');
  });

  it('renders the arrival flag only when asked', () => {
    expect(homeScreen(getStarter('tide'), account(), false, true)).toContain('data-arrive');
    expect(homeScreen(getStarter('tide'), account())).not.toContain('data-arrive');
  });
});

describe('Home attendance', () => {
  it('uses the monthly authority state and next streak reward, with review rather than an invented claim', () => {
    const host = mount(homeScreen(getStarter('ember'), account(), true)), view = attendance(), before = structuredClone(view);
    updateHomeAttendance(host, view);
    const panel = host.querySelector('[data-home-attendance]')!;
    expect(panel.textContent).toContain('Day 7 of 30');
    expect(panel.querySelectorAll('.lk-home-days li')).toHaveLength(7);
    expect(panel.querySelectorAll('[data-saved]')).toHaveLength(6);
    expect(panel.querySelector('[aria-current="step"]')?.textContent).toContain('4,000');
    expect(panel.querySelector('[aria-current="step"]')?.textContent).toContain('10');
    expect(panel.textContent).toContain('Next claim: 4,000 Prismatica + 10 Null-Prismatica, including any streak bonus.');
    expect(panel.querySelector('[data-social-calendar="attendance"]')?.textContent).toContain('Review & claim');
    expect(panel.querySelector('[data-calendar-action]')).toBeNull();
    expect(view).toEqual(before);
  });

  it('marks saved days with text and shows the remaining monthly days without fake seven-day resets', () => {
    const host = mount(homeScreen(getStarter('ember'), account(), true));
    updateHomeAttendance(host, attendance({ attendance: 30, attendedToday: true, streak: 30 }));
    const panel = host.querySelector('[data-home-attendance]')!;
    expect(panel.textContent).toContain('Day 30 of 30');
    expect(panel.textContent).toContain('Come back after the next reset');
    expect(panel.querySelectorAll('.lk-home-days li')).toHaveLength(2);
    expect(panel.querySelectorAll('[data-saved]')).toHaveLength(2);
    expect(panel.querySelector('button')?.textContent).toBe('View attendance');
  });

  it('does not show invented rewards or dead claim controls for a local account', () => {
    const host = mount(homeScreen(getStarter('ember'), account(), false));
    expect(host.querySelector('[data-home-attendance]')?.textContent).toContain('Sign in online');
    expect(host.querySelector('[data-home-attendance] button')?.getAttribute('data-page')).toBe('profile');
    expect(host.querySelector('[data-social-calendar]')).toBeNull();
    expect(host.querySelector('.lk-home-days')).toBeNull();
  });
});

describe('Home shell wiring', () => {
  const main = readFileSync(join(process.cwd(), 'src', 'main.ts'), 'utf8');
  it('renders Home as a migrated screen and loads its stylesheet after the kit', () => {
    expect(main).toContain("new Set<MenuPage>(['home', 'gameplay', 'story'])");
    expect(main.indexOf("import './ui-kit/screens/home.css'")).toBeGreaterThan(main.indexOf("import './ui-kit/overlay.css'"));
    expect(main).toContain('lk-legacy-dialogs');
  });
  it('keeps the leader ambient motion behind the full-motion switch', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'ui-kit', 'screens', 'home.css'), 'utf8');
    for (const line of css.split('\n').filter(line => /animation: lk-home-/.test(line)))
      expect(line).toContain(':root[data-motion-effective="full"]');
  });
});
