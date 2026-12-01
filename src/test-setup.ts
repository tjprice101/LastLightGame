import { afterEach, beforeEach, vi } from 'vitest';
import { setAvifPreferred } from './presentation/image-format';

setAvifPreferred(false);

// Deterministic calendar: the suite runs on 2026-11-15 12:00 New York time, while Roses Under Sunny Skies was open
// (it closed 2026-11-30 8 PM New York time). Only Date is faked; timers and performance stay real. Tests that need
// another moment pass an explicit `now` or set their own system time.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(Date.UTC(2026, 10, 15, 17));
});
afterEach(() => {
  vi.useRealTimers();
});
