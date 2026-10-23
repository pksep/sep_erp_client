import { describe, expect, it } from 'bun:test';
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  parse,
  compileScript,
  compileTemplate,
  compileStyle
} from '@vue/compiler-sfc';
import postcss from 'postcss';

describe('shared task comment counter', () => {
  it('keeps the total and unread counter left of both standard disclosure arrows on the same row', (): void => {
    const filename = 'src/views/TaskBoard/ProjectsTasksSection.vue';
    const { descriptor } = parse(readFileSync(filename, 'utf8'));
    const compiled = compileStyle({
      filename,
      id: 'data-v-counter-alignment',
      source: descriptor.styles[0].content,
      scoped: true
    });
    expect(compiled.errors).toEqual([]);
    const declarations: Record<string, Record<string, string>> = {};
    postcss.parse(compiled.code).walkRules(rule => {
      const values: Record<string, string> = {};
      rule.walkDecls(declaration => {
        values[declaration.prop] = declaration.value;
      });
      declarations[rule.selector] = values;
    });
    const styles = Object.entries(declarations);
    const header = styles.find(([selector]) =>
      selector.endsWith('.accordion-yui-kit__summary')
    )![1];
    const counter = styles.find(([selector]) =>
      selector.startsWith('.projects-tasks-section__comments')
    )![1];
    const arrows = styles.find(([selector]) =>
      selector.includes('> .chevron-up')
    )!;
    expect(header['grid-template-columns']).toBe('minmax(0, 1fr) auto auto auto');
    expect(header['align-items']).toBe('center');
    expect(counter['grid-column']).toBe('3');
    expect(counter['grid-row']).toBe('1');
    expect(arrows[0]).toContain('> .chevron-down');
    expect(arrows[1]['grid-column']).toBe('4');
    expect(arrows[1]['grid-row']).toBe('1');
  });

  it('runs the real store without sending any network requests', (): void => {
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-task-comment-counters.ts'],
      { cwd: process.cwd(), encoding: 'utf8', timeout: 30000 }
    );
    if (result.status !== 0) console.error(result.stdout, result.stderr);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('session isolation passed');
  }, 40000);

  it('uses the standard message icon and tag for the new count in both scopes and task rows', (): void => {
    const source = readFileSync(
      'src/components/Comments/CommentCounter.vue',
      'utf8'
    );
    const { descriptor } = parse(source, {
      filename: resolve('src/components/Comments/CommentCounter.vue')
    });
    expect(() =>
      compileScript(descriptor, {
        id: 'comment-counter',
        fs: {
          fileExists: existsSync,
          readFile: (path: string): string => readFileSync(path, 'utf8')
        }
      })
    ).not.toThrow();
    expect(
      compileTemplate({
        source: descriptor.template!.content,
        filename: 'CommentCounter.vue',
        id: 'comment-counter'
      }).errors
    ).toEqual([]);
    expect(source).toContain('name="message"');
    expect(source).toContain('<YBadges');
    expect(source).toContain('unread > 0');
    expect(readFileSync('src/views/TaskBoard/TaskCard.vue', 'utf8')).toContain(
      '<CommentCounter'
    );
    expect(
      readFileSync('src/views/TaskBoard/ProjectsTasksSection.vue', 'utf8')
    ).toContain('<CommentCounter');
    const page = readFileSync('src/views/TaskBoard/ProjectPage.vue', 'utf8');
    expect(page.indexOf('markTaskRead(task.id)')).toBeGreaterThan(
      page.indexOf("emit('taskOpened', task.id)")
    );
  });
});
