# Контекст для LLM: Система Туров и Документации

Этот проект использует систему `v-onboarding` для туров, которая интегрирована с автогенерацией документации.

## 1. Структура файлов

Туры вынесены в отдельные `.ts` файлы, которые должны лежать **рядом** с компонентом или страницей, к которой они относятся.

- **Naming Convention:** `[component-name].tour.ts`
- **Location:** `src/components/...` или `src/views/...` (рядом с `.vue` файлом)

Пример:
```
src/components/Sclad/
├── ModalShipmentsToIzed.vue       # Компонент
└── modal-shipments-to-ized.tour.ts # Файл тура
```

---

## 2. Формат файла тура

Файл должен экспортировать массив шагов v-onboarding и содержать **JSDoc Metadata** в начале файла.

### Обязательные метаданные (JSDoc):
- `@title` — Название компонента/страницы (на русском). Используется как заголовок в документации.
- `@type` — Тип объекта (`Страница`, `Modal`, `Компонент`).

### Пример файла:
```typescript
import { TourStep } from '@/stores/onboarding';

/**
 * @title Список заказов
 * @type Modal
 */
export const modalShipmentsToIzedTour: TourStep[] = [
    {
        attachTo: { element: '[data-testid="MyComponent-Title"]' },
        content: {
            title: 'Заголовок',
            description: 'Описание элемента интерфейса.'
        }
    },
    // ...
];
```

---

## 3. Data-Testid

Для стабильности туров используйте уникальные `data-testid`.

**Правило именования:** `[ComponentName]-[ElementName]-[Suffix]`
Пример: `ModalShipmentsToIzed-Info-Designation`

---

## 4. Автогенерация документации

Для генерации Markdown-файлов из туров используется скрипт `scripts/generate-docs.cjs`.

**Запуск:**
```bash
npm run docs:generate
```

**Результат:**
Скрипт сканирует все `*.tour.ts` файлы и генерирует зеркальную структуру в `docs/generated/`.

Пример выхода (`docs/generated/components/Sclad/modal-shipments-to-ized.md`):
> # Список заказов
> ...
> | Название | Описание |
> | --- | --- |
> | Заголовок | Описание элемента интерфейса. |
> ...
> **Тип:** `Modal`
> **Исходный файл:** `src/components/Sclad/modal-shipments-to-ized.tour.ts`

---

## 5. Как добавить новый тур

1. Создайте `[name].tour.ts` рядом с компонентом.
2. Добавьте JSDoc с `@title` и `@type`.
3. Опишите шаги (`attachTo`, `content`).
4. В компоненте `.vue`:
   - Импортируйте тур.
   - Используйте composable `useTour`.
   - Расставьте `data-testid` в шаблоне.
5. Запустите `npm run docs:generate`, чтобы создать документацию.
