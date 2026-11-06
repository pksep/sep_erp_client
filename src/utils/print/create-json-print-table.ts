import type { JsonPrintTableConfiguration } from './interface';
import { getImageSource } from '@/utils/image-source';
import missingImage from '@/assets/img/not_fount_img.jpg';

/** Создаёт выбранные текстовые и графические столбцы без скрытого окна PrintJS. */
export const createJsonPrintTable = <TRow extends object>(
  configuration: JsonPrintTableConfiguration<TRow>
): HTMLTableElement => {
  const table = document.createElement('table');
  const header = table.createTHead().insertRow();
  const body = table.createTBody();

  table.style.cssText = 'border-collapse: collapse; width: 100%;';

  configuration.columns.forEach(column => {
    const cell = document.createElement('th');

    cell.textContent = column.displayName;
    cell.style.cssText =
      'font-weight: bold; padding: 5px; border: 1px solid #dddddd;';
    header.append(cell);
  });

  configuration.rows.forEach(item => {
    const row = body.insertRow();

    configuration.columns.forEach(column => {
      const cell = row.insertCell();

      cell.style.cssText = 'border: 1px solid lightgray;';

      const value: unknown = Reflect.get(item, column.field);

      if (column.render) {
        // Сложные ячейки добавляем как DOM-узлы, сохраняя их внутреннюю разметку.
        cell.append(column.render(item));
      } else if (column.image) {
        const image = document.createElement('img');

        // Используем тот же адрес и заглушку, что и существующий BaseImage.
        image.src =
          getImageSource(typeof value === 'string' ? value : null) ??
          missingImage;
        image.alt = '';
        image.style.cssText =
          'display: block; width: 86px; height: 75px; object-fit: contain; margin: auto;';

        /** Повреждённый файл показывает ту же заглушку, что и на экране. */
        image.onerror = (): void => {
          image.onerror = null;
          image.src = missingImage;
        };
        cell.append(image);
      } else {
        // Готовые плоские значения не пересчитываем и не интерпретируем как HTML.
        cell.textContent = String(value);
      }
    });
  });

  return table;
};

/** Ожидает только выбранные картинки; недоступный файл не блокирует печать. */
export const waitForPrintImages = (
  printable: HTMLElement,
  timeoutMs = 2000
): Promise<void> => {
  const images = Array.from(printable.querySelectorAll('img')).filter(
    image => !image.complete
  );

  if (!images.length) return Promise.resolve();

  return new Promise(resolve => {
    const pending = new Set(images);

    /** Заканчивает подготовку и снимает все временные обработчики. */
    const finish = (): void => {
      window.clearTimeout(timer);
      images.forEach(image => {
        image.removeEventListener('load', handleLoaded);
        image.removeEventListener('error', handleLoaded);
      });
      resolve();
    };

    /** Учитывает также загрузку стандартной заглушки после ошибки файла. */
    const handleLoaded = (event: Event): void => {
      const image = event.currentTarget;

      if (!(image instanceof HTMLImageElement) || !image.complete) return;

      pending.delete(image);

      if (!pending.size) finish();
    };

    const timer = window.setTimeout(() => {
      // Ограничение общее для таблицы, а не по две секунды на каждую строку.
      pending.forEach(image => {
        image.onerror = null;
        image.src = missingImage;
      });
      finish();
    }, timeoutMs);

    images.forEach(image => {
      image.addEventListener('load', handleLoaded);
      image.addEventListener('error', handleLoaded);
    });
  });
};
