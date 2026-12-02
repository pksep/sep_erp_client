import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { JSDOM } from 'jsdom';
import ts from 'typescript';
import { ref } from 'vue';
import type {
  IQueueStartTimeSaveReply,
  IQueueStartTimeTestHarness
} from './interface/production-queue-start-time';

const originalDocument = globalThis.document;
globalThis.document = new JSDOM('').window.document;

// Уведомление использует настоящий локальный форматтер с настройками языка.
const { getLocalDateAndTime } = await import(
  '../src/utils/date/date-to-locale'
);
globalThis.document = originalDocument;

/** Исполняет реальный обработчик страницы с управляемым ответом сохранения. */
const harness = (page: string): IQueueStartTimeTestHarness => {
  const source = readFileSync(
    new URL(
      `../src/views/Production/ProductionTask/${page}.vue`,
      import.meta.url
    ),
    'utf8'
  );
  const script = source.match(/<script setup[^>]*>([\s\S]*?)<\/script>/)?.[1];

  if (!script) throw new Error(`Script not found: ${page}`);

  const ast = ts.createSourceFile(page, script, ts.ScriptTarget.Latest, true);
  let declaration = '';

  // Выбираем существующий setTime, не повторяя его обработку ответа в тесте.
  for (const statement of ast.statements) {
    if (!ts.isVariableStatement(statement)) continue;

    for (const variable of statement.declarationList.declarations) {
      if (variable.name.getText(ast) === 'setTime') {
        declaration = `const ${variable.getText(ast)};`;
      }
    }
  }

  if (!declaration) throw new Error(`setTime not found: ${page}`);

  const date = ref<Date | null>(new Date('2026-09-22T08:00:00+05:00'));
  const params = { userId: '19', equipmentId: '19' };
  const requests: unknown[][] = [];
  const messages: string[] = [];
  let resolveReply: (value: IQueueStartTimeSaveReply) => void;
  const response = new Promise<IQueueStartTimeSaveReply>(resolve => {
    resolveReply = resolve;
  });

  /** Подменяет только сетевую границу, сохраняя точный payload страницы. */
  const saveRequest = (
    ...args: unknown[]
  ): Promise<IQueueStartTimeSaveReply> => {
    requests.push(args);

    return response;
  };

  const { outputText } = ts.transpileModule(`${declaration}\nsetTime;`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  });
  const save: unknown = runInNewContext(outputText, {
    Date,
    date,
    savedQueueStart: ref<Date | null>(null),
    route: { params },
    fetchSetStartTimeByUserId: saveRequest,
    fetchSetStartTimeDetalByEquipmentId: saveRequest,
    getLocalDateAndTime,
    isClientError: (): boolean => false,
    showMessage: (_title: string, message: string): void => {
      messages.push(message);
    }
  });

  if (typeof save !== 'function') throw new Error(`Invalid setTime: ${page}`);

  return {
    date,
    params,
    requests,
    messages,
    save: async (): Promise<void> => {
      await save();
    },
    reply: (time: string): void => {
      resolveReply({ time });
    }
  };
};

describe.each(['TaskByUser', 'TaskByEquipment'])(
  '%s queue start save',
  (page): void => {
    it('applies the saved Moscow workday start instead of retaining 08:00 in UTC+5', async (): Promise<void> => {
      const state = harness(page);
      const saving = state.save();

      // 08:00 в Екатеринбурге отправляется как 03:00 UTC, без потери пояса.
      expect(state.requests).toEqual(
        page === 'TaskByUser'
          ? [[{ userId: 19, time: '2026-09-22T03:00:00.000Z' }]]
          : [[19, '2026-09-22T03:00:00.000Z']]
      );

      // Сервер сохраняет 08:00 МСК = 10:00 Екатеринбург = 05:00 UTC.
      state.reply('2026-09-22T05:00:00.000Z');
      await saving;

      expect(state.date.value?.toISOString()).toBe('2026-09-22T05:00:00.000Z');
      expect(state.messages).toEqual([
        `По рабочему календарю начало работ перенесено на ${getLocalDateAndTime(new Date('2026-09-22T05:00:00Z'), true)} (местное время).`
      ]);
    });

    it('preserves an allowed start without a transfer notification', async (): Promise<void> => {
      const state = harness(page);
      state.date.value = new Date('2026-09-22T11:00:00+05:00');
      const saving = state.save();
      state.reply('2026-09-22T06:00:00.000Z');
      await saving;

      expect(state.date.value?.toISOString()).toBe('2026-09-22T06:00:00.000Z');
      expect(state.messages).toEqual([]);
    });

    it('shows the saved day after the server skips a nonworking weekend', async (): Promise<void> => {
      const state = harness(page);
      state.date.value = new Date('2026-09-20T08:00:00+05:00');
      const saving = state.save();
      state.reply('2026-09-21T05:00:00.000Z');
      await saving;

      expect(state.date.value?.toISOString()).toBe('2026-09-21T05:00:00.000Z');
      expect(state.messages).toHaveLength(1);
    });

    it('does not overwrite a more recent date selection with a late reply', async (): Promise<void> => {
      const state = harness(page);
      const saving = state.save();
      state.date.value = new Date('2026-09-23T11:00:00+05:00');
      state.reply('2026-09-22T05:00:00.000Z');
      await saving;

      expect(state.date.value?.toISOString()).toBe('2026-09-23T06:00:00.000Z');
      expect(state.messages).toEqual([]);
    });

    it('does not apply the previous resource reply after navigation', async (): Promise<void> => {
      const state = harness(page);
      const saving = state.save();
      state.params.userId = '20';
      state.params.equipmentId = '20';
      state.reply('2026-09-22T05:00:00.000Z');
      await saving;

      expect(state.date.value?.toISOString()).toBe('2026-09-22T03:00:00.000Z');
      expect(state.messages).toEqual([]);
    });
  }
);
