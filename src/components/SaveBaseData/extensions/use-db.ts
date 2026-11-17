import { IAttrFile } from '@/stores/interfaces/settings';
import useSettingsApi from '@/api/settings';
import loadFile from '@/utils/file/load-file';
import type { IDbTable } from '../interface/composables';
import { showMessage } from '@/utils';
import getDateFromNormal from '@/utils/date/get-date-from-normal';
import numword from '@/utils/word/numword';
import { computed, ref } from 'vue';

/** Хранит резервные копии и выбор пользователя в одной таблице. */
const useDb = (): IDbTable => {
  const settingsApi = useSettingsApi();
  const getDB = ref<IAttrFile[]>([]);
  const choosedDb = ref<IAttrFile | null>(null);
  const isUpdateDb = ref<boolean>(false);

  const countBackups = computed(() => getDB.value.length);
  const countLabel = computed(() =>
    numword(countBackups.value, ['копия', 'копии', 'копий'])
  );

  const sortedDbByDateDesc = computed(() =>
    getDB.value
      .slice()
      .sort(
        (a, b) =>
          getDateFromNormal(b.date).getTime() -
          getDateFromNormal(a.date).getTime()
      )
  );

  /** Запоминает выбранную резервную копию. */
  const handleChooseDb = (attr: IAttrFile | null): void => {
    // Выбор принадлежит только текущей таблице.
    choosedDb.value = attr;
  };

  /** Загружает актуальный список резервных копий. */
  const fetchAllDump = async (): Promise<IAttrFile[]> => {
    // Обновляем таблицу только после успешного ответа.
    getDB.value = await settingsApi.fetchDB();

    return getDB.value;
  };

  /** Создаёт копию и обновляет список после ответа сервера. */
  const pushNewDB = async (): Promise<void> => {
    // Уведомление предшествует повторной загрузке, как и раньше.
    const res = await settingsApi.fetchAddDB();
    if (res) showMessage('', 'Резервная копия успешно сгенерированна', 's');
    else showMessage('', 'Произошла ошибка на сервере', 'e');

    await fetchAllDump();
  };

  /** Удаляет выбранную копию с прежней проверкой текстового ответа. */
  const dropDB = async (): Promise<void> => {
    // Отсутствие выбора обрабатывается до запроса.
    if (!choosedDb.value) {
      showMessage('', 'Выберите резервную копию', '');
      return;
    }

    const name = choosedDb.value.name;
    const res = await settingsApi.fetchDropDB(name);

    if (res) {
      // Сохраняем прежнее условие: пустое текстовое тело не меняет таблицу.
      getDB.value = getDB.value.filter(db => db.name != name);
      showMessage('', 'Резервная копия успешно удалена', 's');
      choosedDb.value = null;
    }
  };

  /** Восстанавливает выбранную копию в заданном режиме. */
  const loadDb = async (): Promise<void> => {
    // Сохраняем прежнюю проверку выбора и порядок уведомлений.
    if (!choosedDb.value) {
      showMessage('', 'Выберите резервную копию', '');
      return;
    }

    await settingsApi.fetchLoadDb(choosedDb.value.name, isUpdateDb.value);

    showMessage('', 'Резервная копия успешно загружена', 's');
  };

  /** Скачивает выбранную копию через браузер. */
  const downloadDb = async (): Promise<void> => {
    // Проверяем выбор до запроса потока.
    if (!choosedDb.value) {
      showMessage('', 'Выберите резервную копию', '');
      return;
    }

    const name = choosedDb.value.name;
    const res = await settingsApi.fetchDownloadDb(name);

    if (!res) {
      showMessage('', 'Произошла ошибка при скачивание резервной копии', 'e');
      return;
    }

    // Поток скачивается прежним браузерным помощником.
    const blob = await res.blob();
    loadFile(blob, name);
  };

  return {
    getDB,
    choosedDb,
    countBackups,
    countLabel,
    isUpdateDb,
    sortedDbByDateDesc,

    handleChooseDb,
    fetchAllDump,
    pushNewDB,
    dropDB,
    loadDb,
    downloadDb
  };
};

export default useDb;
