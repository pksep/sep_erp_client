import { beforeEach, describe, expect, it, mock } from 'bun:test';
import { JSDOM } from 'jsdom';
import { scrollTimeDayIntoView } from '../src/views/TimeTracking/time-table-navigation';

const { window } = new JSDOM();
const scrollTo = mock();
let wrapper: HTMLElement;
let viewport: HTMLElement;
let dayLeft = 1000;
let reducedMotion = false;

Object.defineProperty(window, 'matchMedia', {
  value: (): { matches: boolean } => ({ matches: reducedMotion })
});

beforeEach((): void => {
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: window
  });
  wrapper = window.document.createElement('div');
  wrapper.innerHTML = `<div class="scroll-wrapper__slot"><table><thead>
    <tr><th class="time-sheet__person"></th><th class="time-sheet__total"></th></tr>
    <tr class="time-sheet__days-header"><th data-excel-column="day:2026-10-29"></th></tr>
  </thead></table></div>`;
  viewport = wrapper.querySelector<HTMLElement>('.scroll-wrapper__slot')!;
  const day = wrapper.querySelector<HTMLElement>('[data-excel-column]')!;
  const person = wrapper.querySelector<HTMLElement>('.time-sheet__person')!;
  const total = wrapper.querySelector<HTMLElement>('.time-sheet__total')!;
  dayLeft = 1000;
  reducedMotion = false;
  scrollTo.mockClear();
  Object.defineProperties(viewport, {
    clientWidth: { configurable: true, value: 1000 },
    scrollWidth: { configurable: true, value: 2800 },
    scrollLeft: { value: 300 },
    scrollTo: { value: scrollTo },
    getBoundingClientRect: {
      value: (): DOMRect => window.DOMRect.fromRect({ x: 100 })
    }
  });
  Object.defineProperty(day, 'getBoundingClientRect', {
    value: (): DOMRect => window.DOMRect.fromRect({ x: dayLeft, width: 80 })
  });
  Object.defineProperty(person, 'offsetWidth', { value: 190 });
  Object.defineProperty(total, 'offsetWidth', { value: 100 });
});

describe('time table navigation', (): void => {
  it('centers the day between sticky columns and only scrolls horizontally', (): void => {
    scrollTimeDayIntoView(wrapper, '2026-10-29', 'smooth');
    expect(scrollTo).toHaveBeenCalledWith({ left: 695, behavior: 'smooth' });
  });

  it('keeps dates at the period edges within the real scroll range', (): void => {
    dayLeft = -100;
    scrollTimeDayIntoView(wrapper, '2026-10-29', 'instant');
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: 'instant' });
    dayLeft = 2800;
    scrollTimeDayIntoView(wrapper, '2026-10-29', 'smooth');
    expect(scrollTo).toHaveBeenLastCalledWith({
      left: 1800,
      behavior: 'smooth'
    });
  });

  it('leaves a short period without horizontal overflow in place', (): void => {
    Object.defineProperty(viewport, 'scrollWidth', { value: 800 });
    scrollTimeDayIntoView(wrapper, '2026-10-29', 'smooth');
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, behavior: 'smooth' });
  });

  it('respects reduced motion for the Today action', (): void => {
    reducedMotion = true;
    scrollTimeDayIntoView(wrapper, '2026-10-29', 'smooth');
    expect(scrollTo).toHaveBeenCalledWith({ left: 695, behavior: 'instant' });
  });

  it('does not scroll a missing date or a table that is not visible yet', (): void => {
    scrollTimeDayIntoView(null, '2026-10-29', 'smooth');
    scrollTimeDayIntoView(wrapper, '2026-11-01', 'smooth');
    Object.defineProperty(viewport, 'clientWidth', { value: 0 });
    scrollTimeDayIntoView(wrapper, '2026-10-29', 'smooth');
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
