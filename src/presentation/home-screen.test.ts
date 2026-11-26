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
import { sanctuaryHeader, sanctuaryRail } from './sanctuary';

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

describe('Home on the Radiance kit (D-498, N4)', () => {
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
    const stage = host.querySelector<HTMLElement>('[data-home-leader]')!;
    expect(stage.dataset.accent).toBe('oceanic');
    expect(stage.querySelector('.lk-home-name')?.textContent).toBe(characterName('tide', 1));
    expect(stage.textContent).toContain('Oceanic');
    expect(stage.textContent).toContain('Lv.20');
    expect(stage.textContent).toContain('Leader Skill ·');
    // The exact Leader Skill effect sits behind its information button, never dropped.
    const tip = stage.querySelector<HTMLElement>('.lk-tip')!;
    expect(stage.querySelector('.lk-info')?.getAttribute('popovertarget')).toBe(tip.id);
    expect(tip.textContent).toContain('%');
    expect(stage.querySelector('.lk-home-figure')?.getAttribute('data-team-character')).toBe('tide');
    expect(stage.querySelector('img')?.getAttribute('src')).toContain(`characters/${characterArt('tide', 1).art}.png`);
    const members = Array.from(host.querySelectorAll<HTMLElement>('[data-home-member]'));
    expect(members.map(member => member.dataset.teamCharacter ?? 'empty')).toEqual(['tide', 'ember', 'empty']);
    expect(members[0]!.getAttribute('aria-label')).toContain('squad leader');
    expect(members[2]!.dataset.teamArea).toBe('squad');
    expect(host.querySelector('[data-home-squad] .lk-panel-title')?.textContent).toBe('Squad 2 / 3');
    expect(host.querySelector('[data-home-squad] [role="group"]')?.getAttribute('aria-label')).toBe('Your squad, 2 / 3 Element-Bearers');
    expect(host.querySelector('[data-home-loadouts]')?.getAttribute('data-page')).toBe('team');
    expect(host.querySelector('[aria-label="Manage squad"]')?.getAttribute('data-team-area')).toBe('squad');
    for (const wording of ['Frozen', 'Preview', 'preview', 'study', 'Radiant Encounters', 'data-page="radiant"']) expect(host.innerHTML).not.toContain(wording);
    expect(wallet).toEqual(before);
  });

  it('reaches every primary destination from visible controls on Home and its shell, repeating none of the rail', () => {
    const host = mount(homeScreen(getStarter('tide'), account()));
    for (const page of ['team', 'story', 'summon', 'gameplay', 'events'])
      expect(host.querySelector(`[data-page="${page}"]`), page).not.toBeNull();
    const shell = mount(`${sanctuaryHeader('home', 1, 1)}${sanctuaryRail('home')}`);
    for (const page of ['inventory', 'collections', 'stores', 'profile', 'gameplay', 'summon', 'team'])
      expect(shell.querySelector(`[data-page="${page}"]`), page).not.toBeNull();
    expect(host.querySelector('[data-page="inventory"], [data-page="collections"], [data-page="stores"]')).toBeNull();
    expect(host.querySelector('[hidden]')).toBeNull();
    expect(host.querySelector('[data-home-carousel], [data-home-slide]')).toBeNull();
    expect(host.querySelector('[data-war-activity]')?.getAttribute('data-page')).toBe('gameplay');
    for (const tile of Array.from(host.querySelectorAll('.lk-home-tile'))) expect(tile.querySelector('.lk-home-tile-title')?.textContent?.trim()).not.toBe('');
  });

  it('lights only the key entrance on press and never a navigation tile', () => {
    const host = mount(homeScreen(getStarter('tide'), account()));
    expect(Array.from(host.querySelectorAll('[data-lk-fx]')).map(node => node.getAttribute('data-page'))).toEqual(['story']);
  });

  it('shows each tile as art or a glyph, never a glyph painted over art', () => {
    const host = mount(homeScreen(getStarter('tide'), account()));
    for (const tile of Array.from(host.querySelectorAll('.lk-home-tile')))
      expect(tile.querySelectorAll('.lk-home-tile-art, .lk-home-glyph')).toHaveLength(1);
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
    expect(html).toContain('No leader yet');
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
    expect(story.querySelector('.lk-eyebrow')?.textContent).toBe(chapterOneTitle);
    expect(story.hasAttribute('data-lk-fx')).toBe(true);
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
    expect(panel.textContent).toContain('2026-11');
    const next = panel.querySelector('.lk-home-attendance-next')!;
    expect(next.textContent).toContain('Next claim, including any streak bonus:');
    expect(Array.from(next.querySelectorAll('b')).map(amount => amount.textContent?.trim())).toEqual(['4,000 Prismatica', '10 Null-Prismatica']);
    expect(panel.querySelector('[data-social-calendar="attendance"]')?.textContent).toContain('Review & claim');
    expect(panel.querySelector('[data-calendar-action]')).toBeNull();
    expect(view).toEqual(before);
  });

  it('reports a saved day in text, with no claim and no invented reward', () => {
    const host = mount(homeScreen(getStarter('ember'), account(), true));
    updateHomeAttendance(host, attendance({ attendance: 30, attendedToday: true, streak: 30 }));
    const panel = host.querySelector('[data-home-attendance]')!;
    expect(panel.textContent).toContain('Day 30 of 30');
    expect(panel.textContent).toContain('Come back after the next reset');
    expect(panel.textContent).toContain('Saved for today (30 of 30 days this month).');
    expect(panel.querySelector('.lk-home-attendance-next')).toBeNull();
    expect(panel.querySelector('button')?.textContent).toBe('View attendance');
  });

  it('does not show invented rewards or dead claim controls for a local account', () => {
    const host = mount(homeScreen(getStarter('ember'), account(), false));
    expect(host.querySelector('[data-home-attendance]')?.textContent).toContain('Sign in online');
    expect(host.querySelector('[data-home-attendance] button')?.getAttribute('data-page')).toBe('profile');
    expect(host.querySelector('[data-social-calendar]')).toBeNull();
    expect(host.querySelector('.lk-home-attendance-next')).toBeNull();
  });
});

describe('Home shell wiring', () => {
  const main = readFileSync(join(process.cwd(), 'src', 'main.ts'), 'utf8');
  it('renders Home as a migrated screen and loads its stylesheet after the kit', () => {
    expect(main).toContain("new Set<MenuPage>(['home', 'gameplay', 'story', 'team', 'character', 'squad', 'summon', 'special-banner-archive', 'inventory', 'stores', 'conduit-store', 'conduit-upgrade', 'collections', 'archives', 'glossary', 'profile'])");
    expect(main.indexOf("import './ui-kit/screens/home.css'")).toBeGreaterThan(main.indexOf("import './ui-kit/overlay.css'"));
    expect(main).toContain('lk-legacy-dialogs');
  });
  it('keeps the leader ambient motion behind the full-motion switch', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'ui-kit', 'screens', 'home.css'), 'utf8');
    for (const line of css.split('\n').filter(line => /animation: lk-home-/.test(line)))
      expect(line).toContain(':root[data-motion-effective="full"]');
  });
});
