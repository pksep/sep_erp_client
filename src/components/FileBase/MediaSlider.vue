<template>
  <p
    v-if="
      !IS_FILE_SERVICE_ENABLED && props.data?.length && !filesForPreview?.length
    "
    role="status"
  >
    Файловое хранилище отключено на этом стенде
  </p>
  <YSlider
    v-else-if="state.show"
    :key="state.files.length"
    ref="sliderRef"
    :data-testid="props.dataTestid"
    :items="state.files"
    @file-copied="showMessage('', 'Файл успешно скопирован', 's')"
  />
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { IS_FILE_SERVICE_ENABLED } from '@/utils/development-services';
import type {
  IMediaSliderPreparedFile,
  IMediaSliderPreloadResult,
  IMediaSliderProps,
  TMediaSliderExpectedFileType
} from '@/components/FileBase/interfaces/interfaces';
import { photoPreloadUrl } from '@pksep/zod-shared';
import useFile from '@/extensions/file/use-file';
import { showMessage } from '@/utils/helpers/show-message';

const { getLoadFile } = useFile();

const props = withDefaults(defineProps<IMediaSliderProps>(), {
  dataTestid: 'MediaSlider'
});

const state = reactive<{
  files: IMediaSliderPreparedFile[];
  show: boolean;
}>({
  files: [],
  show: false
});

const sliderRef = ref(null);

/** В автономном стенде сохраняет локальные превью, исключая запросы к хранилищу. */
const filesForPreview = computed(() =>
  IS_FILE_SERVICE_ENABLED
    ? props.data
    : props.data?.filter(file => /^(?:blob:|data:)/i.test(file.path || ''))
);

/**
 * Переключает слайдер на файл по id.
 */
const changeSlide = (id: number): void => {
  // Ищем индекс уже подготовленного файла в списке слайдера.
  const index = state.files.findIndex(e => e.id === id);

  // Если файла нет в текущем списке, оставляем активный слайд без изменений.
  if (index === -1) return;

  // Передаем индекс во внутренний компонент слайдера.
  sliderRef.value?.setSlide(index);
};

/**
 * Возвращает ожидаемый тип файла для валидации ответа CDN.
 */
const getExpectedFileType = (
  res: IMediaSliderPreloadResult
): TMediaSliderExpectedFileType | undefined => {
  // PDF валидируем отдельно, чтобы не передавать viewer html-ответ.
  if (res.typename === 'pdf') {
    return 'pdf';
  }

  // Для изображений проверяем, что CDN действительно вернул image/*.
  if (res.type === 'img') {
    return 'img';
  }

  // Остальные форматы проходят только базовую проверку на HTML/JSON.
  return undefined;
};

/**
 * Формирует объект файла для передачи в YSlider.
 */
const getSliderFile = (
  file: any,
  path: string,
  type?: string
): IMediaSliderPreparedFile => ({
  // Сохраняем id, чтобы таблица документов могла переключить слайдер на нужный файл.
  id: file.id,
  // Передаем проверенный url или маркер ошибки.
  path,
  // Оставляем распознанный тип для совместимости с существующими данными.
  type,
  // Сохраняем имя, чтобы слайдер мог показывать название файла.
  name: file.name,
  // Пробрасываем признак аватара для текущей сортировки и совместимости.
  ava: file.ava,
  // Пробрасываем дату создания для текущей сортировки и совместимости.
  createdAt: file.createdAt
});

/**
 * Подготавливает один файл для показа в слайдере.
 */
const processFile = async (file: any): Promise<IMediaSliderPreparedFile> => {
  return new Promise(resolve => {
    // Создаем fallback заранее, чтобы в любой ошибочной ветке вернуть валидный элемент слайдера.
    const errorFile = getSliderFile(file, 'error', file.type);

    // Без имени photoPreloadUrl не сможет определить расширение файла.
    if (!file?.name) {
      resolve(errorFile);
      return;
    }

    // Определяем тип файла по расширению через общий helper проекта.
    const preloadResult = photoPreloadUrl(
      file,
      async res => {
        // Обновляем fallback распознанным типом для корректного отображения ошибки.
        const currentErrorFile = getSliderFile(file, 'error', res.type);

        // Без пути файл нельзя проверить и загрузить.
        if (!file.path) {
          resolve(currentErrorFile);
          return;
        }

        try {
          // Проверяем наличие файла; для img/pdf дополнительно валидируем content-type.
          const loadFile = await getLoadFile(
            file.path,
            getExpectedFileType(res)
          );

          // Если CDN вернул ошибку, HTML или неверный строгий тип, показываем ошибку файла.
          if (!loadFile) {
            resolve(currentErrorFile);
            return;
          }

          // Передаем в слайдер любой доступный формат, а не только медиа whitelist.
          resolve(getSliderFile(file, loadFile, res.type));
        } catch {
          // Недоступный файл не блокирует остальные вложения и краткую информацию.
          // Callback не передаёт отклонение во внешний Promise, поэтому завершаем его явно.
          resolve(currentErrorFile);
        }
      },
      true
    );

    // photoPreloadUrl возвращает 0 для некорректного input и не вызывает callback.
    if (preloadResult === 0) {
      resolve(errorFile);
    }
  });
};

/**
 * Загружает и подготавливает список файлов для слайдера.
 */
const setFiles = async (): Promise<number | void> => {
  // Если документов нет, оставляем текущий список без изменений.
  if (!filesForPreview.value?.length) return 0;

  // Убираем архивные и запрещенные файлы из входного списка.
  const filteredData = filesForPreview.value.filter(
    file =>
      !file.ban &&
      file.name?.indexOf('_archive_', 1) === -1 &&
      file.path?.indexOf('_archive_', 1) === -1
  );

  // Если после фильтрации файлов не осталось, завершаем подготовку.
  if (!filteredData.length) return 0;

  // сортируем файлы по аватару (по убыванию) и дате создания, если аватаров несколько (от новых к старым)
  const avatar = [...filteredData].sort((a, b) => {
    // Сначала поднимаем файл, отмеченный как аватар.
    if (b.ava !== a.ava) return Number(b.ava) - Number(a.ava);

    // Среди одинаковых аватаров выбираем самый новый файл.
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  })[0];

  // Запоминаем индекс аватара, чтобы не обрабатывать его второй раз.
  const avatarIndex = filteredData.indexOf(avatar);

  // Обрабатываем аватар первым, чтобы начальный слайд появился быстрее.
  const processedAvatar = await processFile(avatar);

  if (processedAvatar) {
    // обрабатываем аватар для быстрой загрузки начального слайда
    state.files = [processedAvatar];
    state.show = true;
    await nextTick();
    changeSlide(processedAvatar.id);
  }

  // оставшиеся файлы обрабатываем параллельно
  const othersPromises = filteredData.map((file, index) =>
    // Для аватара возвращаем уже готовый результат.
    index === avatarIndex ? Promise.resolve(processedAvatar) : processFile(file)
  );

  // Ждем завершения проверки всех файлов.
  const allProcessed = await Promise.all(othersPromises);

  // Передаем слайдеру только успешно сформированные элементы.
  state.files = allProcessed.filter(Boolean);

  // Показываем слайдер, если первый быстрый слайд не был показан ранее.
  if (!state.show && state.files.length) {
    state.show = true;
  }

  // Дожидаемся рендера обновленного списка перед сменой активного слайда.
  await nextTick();

  // Возвращаем пользователя на аватар после полной загрузки списка.
  changeSlide(avatar.id);
};

defineExpose({
  changeSlide
});

watch(
  () => props.data,
  async () => {
    await setFiles();
  },
  { deep: true }
);

onMounted(setFiles);
</script>
