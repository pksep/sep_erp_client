import { describe, expect, it } from 'vitest';
import { effectScope, ref } from 'vue';
import { setRoutePageTitle, usePageTitle } from '@/extensions/use-page-title';

describe('Browser page titles', () => {
  it('preserves the task title through query changes and restores project, board and route titles', (): void => {
    setRoutePageTitle('Проекты');
    const project = effectScope();
    const task = effectScope();
    const subtask = effectScope();
    const boardName = ref('ERP / В работе');
    const taskName = ref<string | null>('Проверить поставку');
    const subtaskName = ref<string | null>(null);

    try {
      project.run(() => usePageTitle(() => boardName.value));
      expect(document.title).toBe('ERP / В работе');
      task.run(() => usePageTitle(() => taskName.value));
      subtask.run(() => usePageTitle(() => subtaskName.value));
      setRoutePageTitle('ERP');
      boardName.value = 'ERP / На проверку';
      expect(document.title).toBe('Проверить поставку');

      taskName.value = 'Проверить поставку сегодня';
      expect(document.title).toBe(taskName.value);
      subtaskName.value = 'Запросить документы';
      expect(document.title).toBe(subtaskName.value);
      subtaskName.value = null;
      expect(document.title).toBe(taskName.value);
      taskName.value = null;
      expect(document.title).toBe('ERP / На проверку');
      project.stop();
      setRoutePageTitle('Учёт времени');
      expect(document.title).toBe('Учёт времени');
    } finally {
      subtask.stop();
      task.stop();
      project.stop();
    }
  });

  it('cleans up a closed window without leaving an empty or stale tab name', (): void => {
    setRoutePageTitle('Учёт времени');
    const task = effectScope();
    task.run(() => usePageTitle(() => 'Задача из отчёта'));
    expect(document.title).toBe('Задача из отчёта');
    task.stop();
    expect(document.title).toBe('Учёт времени');
    setRoutePageTitle('');
    expect(document.title).toBe('NPO Автоматив');
  });
});
