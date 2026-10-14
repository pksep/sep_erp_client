import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { compileStyle, parse } from '@vue/compiler-sfc';
import postcss from 'postcss';

/** Читает декларации настоящего scoped CSS страницы, а не снимок разметки. */
function declarations(selector: string): Record<string, string> {
  const path = '../src/views/TaskBoard/ProjectsPage.vue';
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const { descriptor } = parse(source);
  const compiled = compileStyle({
    filename: path,
    id: 'data-v-project-sections-test',
    source: descriptor.styles[0].content,
    scoped: true
  });
  expect(compiled.errors).toEqual([]);
  const result: Record<string, string> = {};
  postcss.parse(compiled.code).walkRules(rule => {
    if (!rule.selector.startsWith(selector)) return;
    rule.walkDecls(declaration => {
      result[declaration.prop] = declaration.value;
    });
  });

  return result;
}

describe('main projects sections', () => {
  it('checks ownership and real sep-yui accordions in isolated memory', (): void => {
    // Моки не могут попасть в другие тесты; сеть и рабочие данные не используются.
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-projects-sections.ts'],
      { cwd: process.cwd(), encoding: 'utf8', timeout: 45000 }
    );
    if (result.status !== 0) console.error(result.stdout, result.stderr);
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Project sections: 8 passed, 0 failed');
  }, 60000);

  it('removes only the extra switch top margin', (): void => {
    const style = declarations('.projects-view-switch[');
    expect(style['margin-top']).toBe('0');
    expect(style['margin-bottom']).toBe('10px');
    expect(style.width).toBe('fit-content');
  });

  it('keeps favourites on one native scrolling row with unshrunk cards and room for corner badges', (): void => {
    const row = declarations('.projects-grid--favorites[');
    expect(row['flex-wrap']).toBe('nowrap');
    expect(row['overflow-x']).toBe('auto');
    expect(row['overflow-y']).toBe('hidden');
    expect(row['scrollbar-width']).toBe('none');
    expect(
      declarations(
        '.projects-grid--favorites[data-v-project-sections-test]::-webkit-scrollbar'
      ).display
    ).toBe('none');
    expect(row.padding).toBe('16px 16px 10px 0');
    expect(row['margin-top']).toBeUndefined();
    expect(
      declarations('.projects-grid--favorites .project-card')['flex-shrink']
    ).toBe('0');
    expect(declarations('.projects-grid[')['flex-wrap']).toBe('wrap');
  });

  it('scrolls favourites and all sections together while the history panel stays outside that scroll', (): void => {
    const section = declarations('.projects-section.accordion-yui-kit[');
    expect(section.background).toBe('var(--surface-overlay)');
    expect(section['--background']).toBe('var(--surface-overlay)');
    expect(section['border-radius']).toBe('10px');
    expect(section['flex-shrink']).toBe('0');
    const left = declarations('.projects-page[');
    expect(left.background).toBeUndefined();
    expect(left['overflow-y']).toBe('auto');
    expect(left['overflow-x']).toBe('hidden');
    expect(
      declarations('.projects-page__sections[')['overflow-y']
    ).toBeUndefined();
    expect(declarations('.projects-page__sections[')['flex-shrink']).toBe('0');
    expect(declarations('.projects-page__favorites[').overflow).toBe('visible');
    expect(declarations('.projects-page__favorites[')['flex-shrink']).toBe('0');
    expect(left['min-height']).toBe('0');
    expect(declarations('.projects-main-layout[').overflow).toBe('hidden');
  });

  it('uses the white themed surface only on favourite cards, not their scrolling row', (): void => {
    expect(
      declarations('.projects-grid--favorites .project-card').background
    ).toBe('var(--surface-overlay)');
    expect(
      declarations('.projects-grid--favorites[').background
    ).toBeUndefined();
    expect(declarations('.project-card[').background).toBe(
      'var(--surface-input-secondary)'
    );
  });

  it('removes the body top inset and leaves favourites without a white panel', (): void => {
    expect(declarations('.projects-section__body[').padding).toBe(
      '0 16px 0 15px'
    );
    const favorites = declarations('.projects-section--favorites[');
    expect(favorites.background).toBeUndefined();
    expect(favorites['--background']).toBeUndefined();
    expect(favorites['border-radius']).toBeUndefined();
    expect(
      declarations('.projects-section--favorites .projects-section__body')
        .padding
    ).toBe('0');
  });
});
