import { afterEach, describe, expect, it, setSystemTime } from 'bun:test';
import { DateAlertMessage } from '../src/utils/enums';
import getDateTooltip from '../src/utils/date/get-date-tooltip';
import {
  getOperationDateNeighbours,
  getOperationEndAlert,
  getOperationSequenceStartAlert,
  getOperationStartAlert
} from '../src/utils/date/get-operation-date-alert';

/** Восстанавливает реальные часы после проверки дат локальных ПЗ. */
afterEach((): void => {
  setSystemTime();
});

describe('production operation date alerts', (): void => {
  it('does not flag the future start of local production task 830', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    // Реальная операция 19498: предыдущая комплектация закончена и даты не имеет.
    expect(getOperationStartAlert('2026-11-02T11:12:00Z')).toEqual({
      className: '',
      tooltip: ''
    });
  });

  it('flags the already past start of local production task 633', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    expect(getOperationStartAlert('2026-10-12T05:03:00Z')).toEqual({
      className: 'color_red',
      tooltip: DateAlertMessage.earlyStartTime
    });
  });

  it('omits false reasons and joins only active messages without a prefix', (): void => {
    expect(
      getDateTooltip([
        [false, 'ложная'],
        ['', 'нет даты']
      ])
    ).toBe('');
    expect(
      getDateTooltip([
        [false, 'ложная'],
        [true, 'пересечение']
      ])
    ).toBe('пересечение');
    expect(
      getDateTooltip([
        ['color_red', 'просрочка'],
        [true, 'пересечение']
      ])
    ).toBe('просрочка. пересечение');
  });

  it('does not compare the first operation start with its own end', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    const operations = [
      {
        idx: 1,
        startTime: '2026-10-14T11:50:00Z',
        calculateNeedsTime: '2026-10-15T11:27:00Z'
      }
    ];

    expect(
      getOperationSequenceStartAlert(operations[0].startTime, operations)
        .tooltip
    ).toBe('');
  });

  it('allows touching boundaries and a future nonoverlapping chain', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    const operations = [
      {
        idx: 3,
        startTime: '2026-10-14T12:00:00Z',
        calculateNeedsTime: '2026-10-14T12:10:00Z'
      },
      {
        idx: 1,
        startTime: '2026-10-14T11:50:00Z',
        calculateNeedsTime: '2026-10-14T12:00:00Z'
      }
    ];

    expect(
      getOperationSequenceStartAlert(operations[1].startTime, operations)
        .className
    ).toBe('');
    expect(
      getOperationEndAlert(
        operations[1].calculateNeedsTime,
        true,
        operations[1].startTime,
        null,
        operations[0].startTime
      ).tooltip
    ).toBe('');
  });

  it('detects an overlap farther down the route even when the first start is future', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    const operations = [
      {
        idx: 1,
        startTime: '2026-10-14T11:50:00Z',
        calculateNeedsTime: '2026-10-14T12:00:00Z'
      },
      {
        idx: 2,
        startTime: '2026-10-14T12:01:00Z',
        calculateNeedsTime: '2026-10-14T12:30:00Z'
      },
      {
        idx: 3,
        startTime: '2026-10-14T12:29:00Z',
        calculateNeedsTime: '2026-10-14T13:00:00Z'
      }
    ];

    expect(
      getOperationSequenceStartAlert(operations[0].startTime, operations)
    ).toEqual({
      className: 'color_red',
      tooltip: DateAlertMessage.earlyStartTimeOperation
    });
  });

  it('keeps neighbouring production tasks and archived operations out of the chain', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    const operations = [
      {
        idx: 1,
        productionTaskId: 830,
        calculateNeedsTime: '2026-11-02T11:00:00Z'
      },
      {
        idx: 2,
        productionTaskId: 831,
        calculateNeedsTime: '2026-12-01T11:00:00Z'
      },
      {
        idx: 2,
        productionTaskId: 830,
        ban: true,
        calculateNeedsTime: '2026-12-01T11:00:00Z'
      },
      { idx: 3, productionTaskId: 830, startTime: '2026-11-02T11:12:00Z' }
    ];

    expect(getOperationDateNeighbours(operations[3], operations).previous).toBe(
      operations[0]
    );
    expect(
      getOperationSequenceStartAlert('2026-11-02T11:12:00Z', operations).tooltip
    ).toBe('');
  });

  it('checks an assignment own start against the shared previous end', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    const end = '2026-11-02T11:00:00Z';

    expect(getOperationStartAlert('2026-11-02T10:59:00Z', end).tooltip).toBe(
      DateAlertMessage.overlappingPreviousOperation
    );
    expect(getOperationStartAlert('2026-11-02T11:01:00Z', end).tooltip).toBe(
      ''
    );
  });

  it('does not turn missing or invalid dates into epoch-date warnings', (): void => {
    for (const value of [null, undefined, '', 'Invalid Date']) {
      expect(getOperationStartAlert(value).tooltip).toBe('');
      expect(getOperationEndAlert(value, false).tooltip).toBe('');
    }
  });

  it('describes own readiness delay rather than falsely claiming a next-operation overlap', (): void => {
    expect(getOperationEndAlert('2026-11-02T12:00:00Z', false)).toEqual({
      className: 'color_red',
      tooltip: DateAlertMessage.latePrepare
    });
    expect(
      getOperationEndAlert('2026-11-02T12:00:00Z', undefined).tooltip
    ).toBe('');
  });

  it('describes actual overlap with the next operation', (): void => {
    expect(
      getOperationEndAlert(
        '2026-11-02T12:00:00Z',
        true,
        '2026-11-02T11:00:00Z',
        null,
        '2026-11-02T11:59:00Z'
      ).tooltip
    ).toBe(DateAlertMessage.lateNextOperation);
  });

  it('shows both independent violations when start is past and overlaps', (): void => {
    setSystemTime(new Date('2026-10-12T06:45:00Z'));

    const alert = getOperationStartAlert(
      '2026-10-12T05:00:00Z',
      '2026-10-12T05:01:00Z'
    );

    expect(alert.className).toBe('color_red');
    expect(alert.tooltip).toBe(
      `${DateAlertMessage.earlyStartTime}. ${DateAlertMessage.overlappingPreviousOperation}`
    );
  });
});
