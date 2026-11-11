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

  it('wraps all project cards in the same grid without a separate favourites strip', (): void => {
    expect(declarations('.projects-grid[')['flex-wrap']).toBe('wrap');
    expect(declarations('.projects-grid--favorites[')).toEqual({});
  });

  it('scrolls projects and task lists together while the history panel stays outside that scroll', (): void => {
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
    expect(declarations('.projects-page__favorites[')).toEqual({});
    expect(left['min-height']).toBe('0');
    expect(declarations('.projects-main-layout[').overflow).toBe('hidden');
  });

  it('uses the same themed card surface for all projects', (): void => {
    expect(declarations('.project-card[').background).toBe(
      'var(--surface-input-secondary)'
    );
  });

  it('keeps the project grid inset without a separate favourites panel', (): void => {
    expect(declarations('.projects-section__body[').padding).toBe(
      '0 16px 0 15px'
    );
    expect(declarations('.projects-section--favorites[')).toEqual({});
  });
});
