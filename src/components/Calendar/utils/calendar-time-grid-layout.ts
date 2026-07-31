import type {
  ICalendarEventColumnLayout,
  ICalendarEventLayoutCandidate
} from '@/views/Calendar/interfaces/calendar';

function eventsOverlap(
  left: ICalendarEventLayoutCandidate,
  right: ICalendarEventLayoutCandidate
): boolean {
  return left.start < right.end && left.end > right.start;
}

function layoutOverlapGroup(
  group: ICalendarEventLayoutCandidate[]
): ICalendarEventColumnLayout[] {
  const columns: ICalendarEventLayoutCandidate[][] = [];

  group.forEach(candidate => {
    const availableColumn = columns.find(column => {
      const previousCandidate = column[column.length - 1];
      return previousCandidate.end <= candidate.start;
    });

    if (availableColumn) {
      availableColumn.push(candidate);
    } else {
      columns.push([candidate]);
    }
  });

  const columnCount = columns.length;
  const longestDuration = Math.max(
    ...group.map(candidate => candidate.end - candidate.start)
  );
  const hasShorterEvent = group.some(
    candidate => candidate.end - candidate.start < longestDuration
  );
  const backgroundCandidate = hasShorterEvent
    ? group.find(
        candidate => candidate.end - candidate.start === longestDuration
      )
    : undefined;
  const positions = new Map<
    ICalendarEventLayoutCandidate,
    ICalendarEventColumnLayout
  >();

  columns.forEach((column, columnIndex) => {
    column.forEach(candidate => {
      let columnSpan = 1;

      for (
        let nextColumnIndex = columnIndex + 1;
        nextColumnIndex < columnCount;
        nextColumnIndex += 1
      ) {
        if (
          columns[nextColumnIndex].some(item => eventsOverlap(candidate, item))
        ) {
          break;
        }

        columnSpan += 1;
      }

      positions.set(candidate, {
        ...candidate,
        columnIndex: candidate === backgroundCandidate ? 0 : columnIndex,
        columnSpan:
          candidate === backgroundCandidate ? columnCount : columnSpan,
        columnCount,
        layer: candidate === backgroundCandidate ? 0 : 1
      });
    });
  });

  return group.map(candidate => positions.get(candidate)!);
}

export function layoutCalendarEventColumns(
  candidates: ICalendarEventLayoutCandidate[]
): ICalendarEventColumnLayout[] {
  const sortedCandidates = [...candidates].sort((left, right) => {
    const startDifference = left.start - right.start;
    if (startDifference !== 0) return startDifference;

    const endDifference = right.end - left.end;
    return endDifference || left.event.id.localeCompare(right.event.id);
  });
  const layouts: ICalendarEventColumnLayout[] = [];
  let overlapGroup: ICalendarEventLayoutCandidate[] = [];
  let overlapGroupEnd = Number.NEGATIVE_INFINITY;

  const appendOverlapGroup = () => {
    if (!overlapGroup.length) return;

    layouts.push(...layoutOverlapGroup(overlapGroup));
    overlapGroup = [];
    overlapGroupEnd = Number.NEGATIVE_INFINITY;
  };

  sortedCandidates.forEach(candidate => {
    if (overlapGroup.length && candidate.start >= overlapGroupEnd) {
      appendOverlapGroup();
    }

    overlapGroup.push(candidate);
    overlapGroupEnd = Math.max(overlapGroupEnd, candidate.end);
  });

  appendOverlapGroup();
  return layouts;
}
