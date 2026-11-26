// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const motion = vi.hoisted(() => ({ reduced: false }));
vi.mock('./settings', () => ({ reducedMotion: () => motion.reduced }));
import { animateSocial, glintPicturePreview, resetSocialEntrance } from './social-luster';
import { chatShell } from './friend-chat';

function profile(tab: 'info' | 'friends'): HTMLElement {
  document.body.innerHTML = `<section class="lk-screen" data-menu-screen="profile"><div class="lk-soc" data-social-view="${tab}">
    <section class="lk-panel" data-profile-card><div class="profile-main-avatar"></div></section>
    <div class="lk-soc-main"><dl class="lk-stats" data-profile-metrics><div class="lk-stat"></div></dl><div class="lk-soc-panels"><section class="lk-panel"></section><section class="lk-panel"></section><section class="lk-panel"></section></div></div></div></section>`;
  return document.body;
}
function chats(): HTMLElement {
  document.body.innerHTML = '<section class="lk-screen"><div class="lk-soc lk-soc-chats" data-social-view="chats"><div class="lk-chat"><section class="lk-panel"></section><section class="lk-panel"></section><aside class="lk-panel"></aside></div></div></section>';
  return document.body;
}
const playing = () => document.querySelectorAll('.luster-sheen, .luster-stagger-item').length > 0;

beforeEach(() => { vi.useFakeTimers(); motion.reduced = false; resetSocialEntrance(); });
afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ''; });

describe('Social entrance (D-465)', () => {
  it('cascades panels and glints the picture once per Player info arrival, never on a re-render', () => {
    animateSocial(profile('info'));
    expect(document.querySelectorAll('.luster-stagger-item')).toHaveLength(5);
    expect(document.querySelector('.profile-main-avatar .luster-sheen')).not.toBeNull();
    vi.advanceTimersByTime(2000);
    expect(playing()).toBe(false);
    animateSocial(profile('info'));
    expect(playing()).toBe(false);
  });

  it('treats each tab and a friend profile as its own arrival, and replays after leaving Social', () => {
    animateSocial(profile('info'));
    vi.advanceTimersByTime(2000);
    animateSocial(profile('friends'));
    expect(playing()).toBe(true);
    expect(document.querySelector('.luster-sheen')).toBeNull();
    vi.advanceTimersByTime(2000);
    animateSocial(chats());
    expect(document.querySelectorAll('.luster-stagger-item')).toHaveLength(3);
    vi.advanceTimersByTime(2000);
    document.body.innerHTML = '<div class="home"></div>';
    animateSocial(document.body);
    animateSocial(chats());
    expect(playing()).toBe(true);
  });

  it('stays static under Reduce motion', () => {
    motion.reduced = true;
    animateSocial(profile('info'));
    document.body.insertAdjacentHTML('beforeend', '<div data-picture-preview-art></div>');
    glintPicturePreview(document.body);
    expect(playing()).toBe(false);
  });
});

describe('Social and Settings skin (D-465, D-498)', () => {
  const css = (name: string) => readFileSync(resolve(__dirname, name), 'utf8');
  it('uses tokens instead of the old mono-gray surfaces', () => {
    expect(css('settings-panel.css')).not.toMatch(/#(131314|131315|151518|1a1a1c|eee|ededf0|b5b5bc|303034|2d2d31)\b/i);
    expect(css('settings-panel.css')).not.toContain('Segoe UI');
    const social = css('../ui-kit/screens/social.css');
    expect(social).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(social).not.toMatch(/!important\s*[;}]/);
    expect(social).not.toMatch(/:not\(#_\)\s*[{,:.]/);
  });
  it('visually hides the chat composer label', () => {
    expect(css('../ui-kit/screens/social.css')).toMatch(/\.lk-soc-sr \{[^}]*clip-path: inset\(50%\)/);
    expect(document.createRange().createContextualFragment(chatShell()).querySelector('.chat-composer > label')?.classList.contains('lk-soc-sr')).toBe(true);
  });
});
