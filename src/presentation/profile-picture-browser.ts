import { canonicalProfilePicture, profilePictures, profilePictureUnlocked, isProfilePictureId } from '../content/profile-pictures';
import type { Account } from '../game/account';
import { getStarter } from '../content/starters';
import { profilePicture } from './profile-picture';
import { createGameDialog, escapeDialogText } from './game-dialog';
import { animatePictureBrowser, glintPicturePreview } from './social-luster';
import { button, dialogHead, segmented } from '../ui-kit/html';

function lockedPicture(id: string): string {
  return `<span class="lk-pic-locked">${profilePicture(id)}<span class="lk-pic-lock" aria-hidden="true">Locked</span></span>`;
}

export async function chooseProfilePicture(account: Account, current: string): Promise<string | null> {
  const inUse = canonicalProfilePicture(current);
  let selected = inUse;
  const unlocked = profilePictures.filter(picture => profilePictureUnlocked(account, picture.id)).length;
  const { dialog, dispose } = createGameDialog('Profile pictures', 'lg');
  const title = (name: string, character: string) => name.endsWith(`, ${character}`) ? name.slice(0, -character.length - 2) : name;
  const totalCharacters = profilePictures.length;
  const totalPictures = totalCharacters + 1;
  const percent = Math.round((unlocked + 1) / totalPictures * 100);
  dialog.classList.add('profile-picture-dialog', 'lk-pic');
  const categories = [['all', 'All', unlocked + 1, totalPictures], ['default', 'Default', 1, 1], ['characters', 'Characters', unlocked, totalCharacters], ['base', 'Acquisition', profilePictures.filter(p => p.form === 'base' && profilePictureUnlocked(account, p.id)).length, profilePictures.filter(p => p.form === 'base').length], ['omnic', 'Omnic', profilePictures.filter(p => p.form === 'omnic' && profilePictureUnlocked(account, p.id)).length, profilePictures.filter(p => p.form === 'omnic').length]] as const;
  const tile = (attrs: string, art: string, name: string, line: string) => `<button type="button" class="lk-pic-tile lk-frame" ${attrs}><span class="lk-pic-art">${art}<span class="lk-pic-mark" aria-hidden="true">✓</span></span><b>${name}</b><small>${line}</small></button>`;
  dialog.innerHTML = `${dialogHead({ title: 'Profile pictures', closeLabel: 'Profile pictures', closeAttrs: 'data-picture-close' })}
    <div class="lk-pic-layout"><section class="lk-pic-catalog" aria-label="Picture collection">
    <p class="lk-pic-progress" role="progressbar" aria-label="Profile pictures unlocked" aria-valuenow="${unlocked + 1}" aria-valuemin="0" aria-valuemax="${totalPictures}"><b>${unlocked + 1} / ${totalPictures}</b> unlocked <span>· ${unlocked} of ${totalCharacters} character pictures · ${percent}%</span></p>
    <div class="lk-col-tools lk-pic-tools" role="search" aria-label="Find pictures">
      <label class="lk-col-field lk-col-search"><span class="lk-eyebrow">Search</span><input class="lk-input" type="search" data-picture-search placeholder="Name or character"></label>
      <div class="lk-col-field"><span class="lk-eyebrow">Status</span>${segmented({ label: 'Picture filters', options: [
        { label: 'All', attrs: 'data-picture-filter="all"', selected: true }, { label: 'Unlocked', attrs: 'data-picture-filter="unlocked"' }, { label: 'Locked', attrs: 'data-picture-filter="locked"' },
      ] })}</div>
      <div class="lk-col-field lk-pic-wide"><span class="lk-eyebrow">Category</span>${segmented({ label: 'Picture categories', options: categories.map(([id, label, count, total]) => ({ label: `${label} <span class="lk-col-count">${count}/${total}</span>`, attrs: `data-picture-category="${id}"`, selected: id === 'all' })) })}</div>
    </div>
    <div class="lk-col-bar"><p class="lk-col-results" data-picture-showing role="status"></p></div>
    <div class="lk-pic-collection">
    <section class="lk-pic-group" data-picture-group="default"><h3 class="lk-eyebrow">Default · 1 / 1</h3><div class="lk-pic-grid">${tile(`data-picture="neutral" data-picture-category-id="default" aria-pressed="${selected === 'neutral'}"`, profilePicture('neutral'), 'Last Light', 'Default · Everyone')}</div></section>
    <section class="lk-pic-group" data-picture-group="characters"><h3 class="lk-eyebrow">Characters · ${unlocked} / 32</h3><div class="lk-pic-grid">${profilePictures.map(picture => {
      const available = profilePictureUnlocked(account, picture.id);
      const character = getStarter(picture.characterId).name;
      return tile(`data-picture="${picture.id}" data-picture-category-id="${picture.form}" data-picture-name="${escapeDialogText(`${picture.name} ${picture.form === 'base' ? 'Acquisition Base Common' : 'Omnic'}`.toLowerCase())}" data-unlocked="${available}" aria-label="${escapeDialogText(picture.name)} · ${available ? 'Unlocked' : 'Locked'}" aria-pressed="${selected === picture.id}"${available ? '' : ' data-state="locked"'}`,
        available ? profilePicture(picture.id) : lockedPicture(picture.id), escapeDialogText(title(picture.name, character)), `${picture.form === 'base' ? 'Common' : 'Omnic'} · ${escapeDialogText(character)}`);
    }).join('')}</div></section><p class="lk-soc-empty" data-picture-empty hidden>No matching pictures.</p></div></section>
    <aside class="lk-pic-preview lk-frame"><div class="lk-pic-preview-content" aria-live="polite"></div><form method="dialog" class="lk-pic-preview-actions">${button({ label: 'Use this picture', variant: 'primary', submit: true, attrs: 'value="use" data-dialog-value="use"' })}${button({ label: 'Back to profile', variant: 'quiet', submit: true, attrs: 'value="cancel"' })}</form></aside></div>`;
  try {
      let filter = 'all';
      let category = 'all';
      let previewed = selected;
      const refresh = () => {
        const query = dialog.querySelector<HTMLInputElement>('[data-picture-search]')!.value.trim().toLowerCase();
        dialog.querySelectorAll<HTMLElement>('[data-picture]').forEach(button => {
          const available = button.dataset.unlocked !== 'false';
          const matchesCategory = category === 'all' || category === button.dataset.pictureCategoryId ||
            category === 'characters' && button.dataset.picture !== 'neutral';
          button.hidden = !matchesCategory || !(button.dataset.pictureName ?? 'last light default').includes(query) || filter === 'locked' && available || filter === 'unlocked' && !available;
          button.setAttribute('aria-pressed', String(button.dataset.picture === selected));
        });
        dialog.querySelectorAll<HTMLElement>('[data-picture-group]').forEach(group => {
          group.hidden = !group.querySelector('[data-picture]:not([hidden])');
        });
        const visible = dialog.querySelectorAll('[data-picture]:not([hidden])').length;
        dialog.querySelector<HTMLElement>('[data-picture-showing]')!.textContent = `Showing ${visible} of ${totalPictures} pictures`;
        const picture = profilePictures.find(entry => entry.id === selected);
        const available = selected === 'neutral' || isProfilePictureId(selected) && profilePictureUnlocked(account, selected);
        const character = picture ? getStarter(picture.characterId).name : '';
        const chevron = (direction: -1 | 1) => `<button class="lk-icon-button" type="button" data-picture-step="${direction}" aria-label="${direction < 0 ? 'Previous' : 'Next'} picture" ${visible < 2 ? 'disabled' : ''}><span aria-hidden="true">${direction < 0 ? '‹' : '›'}</span></button>`;
        dialog.querySelector('.lk-pic-preview-content')!.innerHTML = `<div class="lk-pic-hero">${chevron(-1)}<div class="lk-pic-preview-art" data-picture-preview-art>${available ? profilePicture(selected) : lockedPicture(selected)}</div>${chevron(1)}</div>
          <h3 class="lk-pic-name">${escapeDialogText(picture ? title(picture.name, character) : 'Last Light')}</h3>${character && title(picture!.name, character) !== character ? `<p class="lk-pic-character">${escapeDialogText(character)}</p>` : ''}
          <p class="lk-pic-tags"><span class="lk-chip">${picture?.form === 'omnic' ? 'Omnic' : picture ? 'Common' : 'Default'}</span>${picture ? `<span class="lk-chip">${picture.form === 'base' ? 'Acquisition' : 'Final evolution'}</span>` : ''}${selected === inUse ? '<span class="lk-chip" data-on>In use</span>' : ''}</p>
          <div class="lk-pic-requirement"${available ? ' data-tone="gain"' : ''}><span class="lk-eyebrow">${available ? '✓ Unlocked' : 'Locked'}</span><p>${escapeDialogText(picture?.requirement ?? 'Available to every player.')}</p></div>`;
        const use = dialog.querySelector<HTMLButtonElement>('[data-dialog-value="use"]')!;
        use.disabled = !available || selected === inUse;
        use.querySelector('span')!.textContent = selected === inUse ? 'Currently in use' : !available ? 'Picture locked' : 'Use this picture';
        dialog.querySelector<HTMLElement>('[data-picture-empty]')!.hidden = visible > 0;
        if (selected !== previewed) {
          previewed = selected;
          glintPicturePreview(dialog);
        }
      };
      dialog.addEventListener('input', refresh);
      dialog.addEventListener('click', event => {
        if (!(event.target instanceof Element)) return;
        if (event.target.closest('[data-picture-close]')) { dialog.close(); return; }
        const picture = event.target.closest<HTMLElement>('[data-picture]');
        const tab = event.target.closest<HTMLElement>('[data-picture-filter]');
        const categoryButton = event.target.closest<HTMLElement>('[data-picture-category]');
        const step = event.target.closest<HTMLElement>('[data-picture-step]');
        if (picture) selected = canonicalProfilePicture(picture.dataset.picture!);
        if (tab) {
          filter = tab.dataset.pictureFilter!;
          dialog.querySelectorAll('[data-picture-filter]').forEach(button => button.setAttribute('aria-pressed', String(button === tab)));
        }
        if (categoryButton) {
          category = categoryButton.dataset.pictureCategory!;
          dialog.querySelectorAll('[data-picture-category]').forEach(button => button.setAttribute('aria-pressed', String(button === categoryButton)));
        }
        if (step) {
          const visible = Array.from(dialog.querySelectorAll<HTMLElement>('[data-picture]:not([hidden])'));
          if (visible.length) {
            const index = visible.findIndex(button => button.dataset.picture === selected);
            const next = index < 0 ? Number(step.dataset.pictureStep) > 0 ? 0 : visible.length - 1 : (index + Number(step.dataset.pictureStep) + visible.length) % visible.length;
            selected = canonicalProfilePicture(visible[next].dataset.picture!);
          }
        }
        if (picture || tab || categoryButton || step) refresh();
        if (step) dialog.querySelector<HTMLButtonElement>(`[data-picture-step="${step.dataset.pictureStep}"]`)?.focus({ preventScroll: true });
      });
      refresh();
      return await new Promise<string | null>((resolve, reject) => {
        dialog.addEventListener('close', () => resolve(null), { once: true });
        dialog.addEventListener('submit', event => {
          event.preventDefault();
          const use = event.submitter instanceof HTMLButtonElement && event.submitter.value === 'use';
          if (use && selected !== 'neutral' && (!isProfilePictureId(selected) || !profilePictureUnlocked(account, selected))) {
            reject(new Error('This profile picture is locked.'));
            dialog.close();
            return;
          }
          resolve(use && selected !== inUse ? selected : null);
          dialog.close();
        });
        dialog.addEventListener('cancel', event => { event.preventDefault(); resolve(null); dialog.close(); });
        dialog.addEventListener('keydown', event => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          resolve(null);
          dialog.close();
        });
        try { dialog.showModal(); } catch (error) { reject(error); return; }
        animatePictureBrowser(dialog);
      });
  } finally { dispose(); }
}
