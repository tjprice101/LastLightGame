import { type MotionPreference } from './settings';
import { commands, allowedCodes, keyLabel, type Bindings } from '../game/hotkeys';
import { battleSpeeds, type BattleSpeed } from './battle-speed';
import { information } from './information';
import { defaultMusicPreferences, type MusicPreferences } from './music';
import { button, dialogHead } from '../ui-kit/html';

/** One titled group of the Settings drawer (D-498 step N8b): a short heading over its controls. */
function group(title: string, body: string, attrs = ''): string {
  return `<section class="lk-set-group"${attrs}><h3 class="lk-set-title">${title}</h3>${body}</section>`;
}

/** The Settings drawer content. Every id, `name` and `aria-describedby` target is a script hook (main.ts). */
export function settingsPanel(motion: MotionPreference, bindings: Bindings, speed: BattleSpeed, music: MusicPreferences = defaultMusicPreferences): string {
  return `${dialogHead({ title: 'Settings', id: 'settings-heading', closeLabel: 'settings', closeAttrs: 'id="close-settings"' })}
    <div class="lk-set">
    <div class="lk-set-info">${information('settings-information', 'Settings information', '<p>Settings are saved on this device. Battle speed changes visuals, not combat rules.</p><p>Selection keys must be distinct. They switch allies or targets without taking an action.</p>')}</div>
    ${group('Music', `<label class="lk-set-row" for="music-volume"><span class="lk-eyebrow">Music volume</span><output class="lk-set-value" id="music-volume-value" for="music-volume">${music.volume}%</output></label>
      <input class="lk-set-range" id="music-volume" type="range" min="0" max="100" step="1" value="${music.volume}" aria-describedby="music-description">
      <label class="lk-set-check" for="music-muted"><input id="music-muted" type="checkbox" ${music.muted ? 'checked' : ''}> Mute music</label>
      <p class="lk-set-note" id="music-description">Music pauses when this tab is hidden.</p>`)}
    ${group('Battle presentation', `<label class="lk-eyebrow lk-set-label" for="settings-battle-speed">Animation speed</label>
      <select class="lk-select" id="settings-battle-speed" data-battle-speed aria-describedby="speed-description">${battleSpeeds.map((value) =>
        `<option value="${value}" ${speed === value ? 'selected' : ''}>${value}&times;${value === 1 ? ' · Cinematic' : value === 2 ? ' · Quick' : ' · Fast'}</option>`).join('')}</select>
      <p class="lk-set-note" id="speed-description">Changes animation speed only. Saved automatically.</p>`)}
    <form id="settings-form" class="lk-set-group"><h3 class="lk-set-title">Motion &amp; accessibility</h3>
      <label class="lk-eyebrow lk-set-label" for="motion">Animation preference</label>
      <select class="lk-select" id="motion" name="motion" aria-describedby="motion-description">
        <option value="system" ${motion === 'system' ? 'selected' : ''}>Full animations</option>
        <option value="reduced" ${motion === 'reduced' ? 'selected' : ''}>Reduce motion</option>
      </select>
      <p class="lk-set-note" id="motion-description">Choose Reduce motion to disable animated effects. Save to apply your choice.</p>
      ${button({ label: 'Save motion preference', variant: 'primary', submit: true })}<p class="lk-set-status" id="settings-result" role="status"></p>
    </form>
    <form id="hotkey-form" class="lk-set-group"><h3 class="lk-set-title">Selection keys</h3>
      <p class="lk-set-note">Switch allies or targets without taking an action.</p>
      <div class="lk-set-keys">${commands.map(([command, label]) => `<div class="lk-set-key"><label class="lk-eyebrow lk-set-label" for="key-${command}">${label}</label>
        <select class="lk-select" id="key-${command}" name="${command}">${allowedCodes.map((code) =>
          `<option value="${code}" ${bindings[command] === code ? 'selected' : ''}>${keyLabel(code)}</option>`).join('')}</select></div>`).join('')}</div>
      ${button({ label: 'Save selection keys', variant: 'primary', submit: true })}<p class="lk-set-status" id="hotkey-result" role="status"></p>
    </form>
    ${group('Session', `<p class="lk-set-note">Return to the title ends any active battle. Saved progress and earned rewards are kept.</p>
      ${button({ label: 'Return to title', variant: 'danger', attrs: 'id="return-title"' })}`)}
    </div>`;
}
