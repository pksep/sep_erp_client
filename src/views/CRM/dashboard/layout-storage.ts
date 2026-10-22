import { z } from 'zod';
import type { WidgetLayoutItem } from '@pksep/erp-widgets';
import { CRM_DASHBOARD_WIDGETS } from './charts';

const layoutSchema = z
  .array(
    z.object({
      i: z.string(),
      x: z.number().int().min(0).max(11),
      y: z.number().int().min(0).max(10000),
      w: z.number().int().min(1).max(12),
      h: z.number().int().min(1).max(100)
    })
  )
  .max(4);

/** Размещение хранится отдельно для каждого пользователя; записи CRM не кешируются. */
export function loadDashboardLayout(
  storage: Storage,
  userId: number
): WidgetLayoutItem[] {
  try {
    const raw = storage.getItem(`crm:dashboard:layout:v1:${userId}`);
    if (!raw) return [];
    const result = layoutSchema.safeParse(JSON.parse(raw));
    if (!result.success) return [];
    const ids = new Set<string>();

    return result.data
      .map(({ i, x, y, w, h }): WidgetLayoutItem => ({ i, x, y, w, h }))
      .filter(item => {
        if (
          ids.has(item.i) ||
          !CRM_DASHBOARD_WIDGETS.some(widget => widget.id === item.i) ||
          item.x + item.w > 12
        )
          return false;
        ids.add(item.i);

        return true;
      });
  } catch {
    return [];
  }
}

/** Ограничения браузерного хранилища не блокируют просмотр графиков. */
export function saveDashboardLayout(
  storage: Storage,
  userId: number,
  layout: WidgetLayoutItem[]
): void {
  try {
    storage.setItem(
      `crm:dashboard:layout:v1:${userId}`,
      JSON.stringify(layout)
    );
  } catch {
    /* Текущая раскладка остаётся доступной до закрытия страницы. */
  }
}
