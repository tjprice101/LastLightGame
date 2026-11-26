import type { CleanseChoice } from '../game/native-kits';
import { createGameDialog } from './game-dialog';
import { button, dialogActions, dialogHead } from '../ui-kit/html';

export function createCleanseChoicePicker(): {
  result: Promise<CleanseChoice | null>; cancel: () => void;
} {
  const { dialog, dispose } = createGameDialog('Choose a status to remove');
  dialog.innerHTML = `${dialogHead({ title: 'Choose a status to remove' })}<div class="lk-dialog-body"><p class="lk-dialog-message">Remove one application from the selected ally. The other status remains.</p></div>
    ${dialogActions([
    button({ label: 'Cancel', submit: true, attrs: 'value="cancel" autofocus' }),
    button({ label: 'Remove Burn', variant: 'primary', submit: true, attrs: 'value="burn"' }),
    button({ label: 'Remove Weaken', variant: 'primary', submit: true, attrs: 'value="weaken"' }),
  ], { form: true })}`;
  let finish: (choice: CleanseChoice | null) => void = () => {};
  const result = new Promise<CleanseChoice | null>(resolve => {
    let settled = false;
    finish = choice => {
      if (settled) return;
      settled = true;
      dispose();
      resolve(choice);
    };
    dialog.addEventListener('submit', event => {
      event.preventDefault();
      const value = event.submitter instanceof HTMLButtonElement ? event.submitter.value : '';
      if (value === 'burn' || value === 'weaken') finish(value);
      else finish(null);
    });
    dialog.addEventListener('cancel', event => { event.preventDefault(); finish(null); });
    dialog.addEventListener('close', () => finish(null));
    dialog.addEventListener('click', event => { if (event.target === dialog) finish(null); });
  });
  try { dialog.showModal(); } catch (error) { finish(null); throw error; }
  return { result, cancel: () => finish(null) };
}
