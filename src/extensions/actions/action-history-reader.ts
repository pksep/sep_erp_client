import { ActionEntityTypes } from '@pksep/zod-shared';
import type {
  ActionWithParsedTextType,
  IPaginationReturnData
} from '@pksep/zod-shared';
import useActions from '@/api/actions';
import boardApi from '@/utils/api/board-api';
import { IS_BOARD_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  ITaskActivityEvent,
  ITaskActivityPage
} from '@/views/TaskBoard/interface/task-activity';
import type { ActionsHistoryQuery, ActionHistoryRow } from './interface';

const pageSize = 100;
const emptyBoardPage: ITaskActivityPage = { items: [], nextCursor: null };
const eventLabels = {
  created: 'Создал задачу',
  updated: 'Изменил задачу',
  moved: 'Переместил карточку',
  deleted: 'Удалил задачу',
  commented: 'Добавил комментарий к задаче'
};

/** Определяет режимы, для которых ERP-журнал дополняется курсорной выдачей Board. */
export const needsBoardHistory = (query: ActionsHistoryQuery): boolean =>
  query.typeObject === ActionEntityTypes.issue ||
  (!query.typeObject && Boolean(query.entitySearch));

/** Преобразует событие Board в строку журнала, сохраняя отдельный идентификатор. */
function toHistoryRow(event: ITaskActivityEvent): ActionHistoryRow {
  const title = event.projectPrefix
    ? `${event.projectPrefix}-${event.taskNumber}`
    : String(event.taskNumber);

  return {
    id: -event.id,
    type_object: ActionEntityTypes.issue,
    createdAt: event.createdAt,
    ban: false,
    action: [],
    nameEntity: `${title} — ${event.taskTitle}`,
    entityId: event.taskId,
    relatedEntityName: null,
    parsedActionsText: [],
    boardAction: {
      author: event.actor?.login || '',
      authorId: Number(event.erpActorId) || undefined,
      text:
        event.metadata.eventType === 'subtask_created'
          ? 'Создал подзадачу'
          : eventLabels[event.actionType] ?? 'Изменил задачу'
    }
  };
}

/** Загружает только доступные сотруднику события из канонической ленты Board. */
async function fetchBoardHistory(
  input: ActionsHistoryQuery,
  beforeId?: number
): Promise<ITaskActivityPage> {
  if (!IS_BOARD_SERVICE_ENABLED) return emptyBoardPage;

  const query = new URLSearchParams({
    scope: 'all',
    history: 'true',
    limit: String(pageSize)
  });
  const start = input.rangeDate?.start;
  const end = input.rangeDate?.end;

  if (beforeId) query.set('beforeId', String(beforeId));
  if (start instanceof Date) query.set('from', start.toISOString());
  if (end instanceof Date) query.set('through', end.toISOString());
  if (input.entitySearch) query.set('search', input.entitySearch);
  if (input.responsibleId?.length)
    query.set('erpActorIds', input.responsibleId.join(','));

  const result = await boardApi.get<ITaskActivityPage>(
    `/activity/task-feed?${query}`
  );

  return result.ok && result.data?.history ? result.data : emptyBoardPage;
}

/** Объединяет страницы ERP и Board в порядке даты для одного набора фильтров. */
export function createActionHistoryReader(): (
  query: ActionsHistoryQuery
) => Promise<IPaginationReturnData<ActionHistoryRow>> {
  const { fetchActionsByObject } = useActions();
  const erp: ActionWithParsedTextType[] = [];
  const board: ActionHistoryRow[] = [];
  let nextErpOffset: number | null = 0;
  let nextBoardCursor: number | null | undefined;
  let displayed = 0;

  return async query => {
    const isBoardOnly = query.typeObject === ActionEntityTypes.issue;
    if (!needsBoardHistory(query)) return fetchActionsByObject(query);

    // Коммитим обе страницы вместе, чтобы повтор запроса не пропустил строки.
    const [erpPage, boardPage] = await Promise.all([
      !isBoardOnly && nextErpOffset !== null && erp.length < pageSize
        ? fetchActionsByObject({ ...query, offset: nextErpOffset })
        : undefined,
      nextBoardCursor !== null && board.length < pageSize
        ? fetchBoardHistory(query, nextBoardCursor).catch(() => emptyBoardPage)
        : undefined
    ]);

    if (erpPage && nextErpOffset !== null) {
      erp.push(...erpPage.rows);
      nextErpOffset =
        (nextErpOffset + 1) * pageSize < erpPage.count
          ? nextErpOffset + 1
          : null;
    }

    if (boardPage) {
      board.push(...boardPage.items.map(toHistoryRow));
      nextBoardCursor = boardPage.nextCursor;
    }

    const rows: ActionHistoryRow[] = [];

    // Сортировка каждого источника уже выполнена до его пагинации.
    while (rows.length < pageSize && (erp.length || board.length)) {
      const firstErp = erp[0];
      const firstBoard = board[0];

      if (
        !firstBoard ||
        (firstErp &&
          new Date(firstErp.createdAt).getTime() >=
            new Date(firstBoard.createdAt).getTime())
      ) {
        rows.push(erp.shift());
      } else {
        rows.push(board.shift());
      }
    }

    displayed += rows.length;
    const hasMore =
      erp.length ||
      board.length ||
      (!isBoardOnly && nextErpOffset !== null) ||
      nextBoardCursor !== null;

    // Журналу нужна граница прокрутки, точное число событий Board не запрашиваем.
    return { rows, count: displayed + (hasMore ? 1 : 0) };
  };
}
