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
  it('aligns the summary and places task counters together on the right', (): void => {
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
    const header = styles.find(
      ([selector]) =>
        selector.startsWith('.projects-tasks-section__summary[') &&
        !selector.includes('::') &&
        !selector.includes(' .accordion-button')
    )![1];
    const counter = styles.find(([selector]) =>
      selector.startsWith('.projects-tasks-section__comments')
    )![1];
    const taskCounters = styles.find(([selector]) =>
      selector.startsWith('.projects-tasks-section__task-counters[')
    )![1];
    const arrow = styles.find(([selector]) =>
      selector.endsWith(' .accordion-button')
    )!;
    const title = styles.find(([selector]) =>
      selector.startsWith('.projects-tasks-section__title[')
    )![1];
    expect(header.display).toBe('flex');
    expect(header['align-items']).toBe('center');
    expect(header.gap).toBe('10px');
    expect(title.flex).toBe('1');
    expect(title['min-width']).toBe('0');
    expect(counter['align-self']).toBe('center');
    expect(taskCounters['justify-content']).toBe('flex-end');
    expect(taskCounters['flex-wrap']).toBe('wrap');
    expect(arrow[1]['flex-shrink']).toBe('0');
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

  it('uses the standard message icon and new count in both scopes and task rows', (): void => {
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
    expect(source).toContain('unread > 0');
    expect(
      readFileSync('src/views/TaskBoard/TaskCardCounters.vue', 'utf8')
    ).toContain('<CommentCounter');
    expect(readFileSync('src/views/TaskBoard/TaskCard.vue', 'utf8')).toContain(
      '<TaskCardCounters'
    );
    expect(
      readFileSync('src/views/TaskBoard/ProjectsTasksSection.vue', 'utf8')
    ).toContain('<TaskCardCounters');
    expect(
      readFileSync('src/views/TaskBoard/ProjectsTasksSection.vue', 'utf8')
    ).toContain('unread-only');
    const page = readFileSync('src/views/TaskBoard/ProjectPage.vue', 'utf8');
    expect(page.indexOf('markTaskRead(task.id)')).toBeGreaterThan(
      page.indexOf("emit('taskOpened', task.id)")
    );
  });
});
