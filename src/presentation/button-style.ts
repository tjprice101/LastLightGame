/**
 * Presentation-only button styling (D-168). Tags buttons that have no artwork or
 * existing gradient fill so button-style.css can add a subtle accent gradient,
 * and classifies them as text, icon or tile so labels can sit off-center.
 */
const BUTTON_SELECTOR = 'button, a[class], [role="button"]';
const TEXT_BUTTON_MAX_HEIGHT = 72;
/* Bubble controls (D-433) own their gel/orb surfaces and are never retagged. */
const OWN_SURFACE = '.hub-bubble, .bubble-mini-member, .bubble-back, .ref-home-art';

export type ButtonKind = 'text' | 'icon' | 'tile' | 'filled' | 'art';

export function classifyButton(
  element: HTMLElement,
  backgroundImage: string,
  height: number,
  width = height,
): ButtonKind {
  if (backgroundImage.includes('url(')) return 'art';
  const rect = element.getBoundingClientRect();
  const largeImage = Array.from(element.querySelectorAll('img, picture, canvas')).some((art) => {
    const box = art.getBoundingClientRect();
    return box.width * box.height > rect.width * rect.height * 0.25;
  });
  if (largeImage) return 'art';
  if (backgroundImage && backgroundImage !== 'none') return height > TEXT_BUTTON_MAX_HEIGHT ? 'art' : 'filled';
  if (height > TEXT_BUTTON_MAX_HEIGHT) return 'tile';
  const text = (element.textContent ?? '').replace(/\s+/g, '');
  // Only compact, roughly square controls become round icons; wide labelled buttons stay text pills.
  return text.length <= 2 || (height < 32 && width < height * 1.6) ? 'icon' : 'text';
}

/** Interface-kit controls (D-497) own their surfaces: anything in the kit shell, the opening frame (N8c) or a kit
 * dialog. A legacy screen hosted inside the kit shell is still tagged. */
function kitControl(element: HTMLElement): boolean {
  return element.matches('[class^="lk-"], [class*=" lk-"]') || (!!element.closest('.lk-shell, .lk-opening, .lk-dialog, .lk-battle') && !element.closest('.lk-legacy'));
}

function tag(element: HTMLElement): void {
  if (element.dataset.buttonSurface) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  // Layout size ignores entrance transforms (scale-in) that would otherwise misclassify wide buttons.
  const height = element.offsetHeight || rect.height, width = element.offsetWidth || rect.width;
  const kind = classifyButton(element, getComputedStyle(element).backgroundImage, height, width);
  element.dataset.buttonSurface = kind;
}

export function installButtonStyle(root: HTMLElement = document.body): () => void {
  let frame = 0;
  const scan = (): void => {
    frame = 0;
    root.querySelectorAll<HTMLElement>(BUTTON_SELECTOR).forEach((element) => {
      if (!element.closest('.battle-unit, .battle-field, .battle-units') && !element.matches(OWN_SURFACE) && !kitControl(element)) tag(element);
    });
  };
  const schedule = (): void => {
    if (document.hidden) { scan(); return; }
    if (!frame) frame = requestAnimationFrame(scan);
  };
  const observer = new MutationObserver(schedule);
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'open', 'aria-hidden', 'aria-expanded'] });
  scan();
  return () => {
    observer.disconnect();
    if (frame) cancelAnimationFrame(frame);
  };
}
