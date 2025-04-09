<template>
  <BasePage class="save-base-data">
    <template #title>
      Сохранение баз данных, настроек, истории действий
    </template>

    <template #default>
      <div class="save-base-data__content">
        <div class="save-base-data__column">
          <div class="save-base-data__title save-base-data__title_color">
            Cписок резервных копий: {{ countBackups }} {{ countLabel }}.
          </div>

          <div class="save-base-data__wrapper">
            <BaseTable
              :attrs="sortedDbByDateDesc"
              class="save-base-data__table"
              @unmount-choose="handleChooseDb"
            />

            <div class="save-base-data__bottom">
              <YButton
                :disalbed="!hasAccess"
                type="outline"
                class="save-base-data__button save-base-data__button_long"
                @click="pushNewDB"
              >
                Генерировать новую
              </YButton>

              <div class="save-base-data__buttons">
                <YButton
                  :disabled="!choosedDb"
                  class="save-base-data__button"
                  @click="loadDb"
                >
                  Запустить
                </YButton>

                <YButton
                  :disabled="!choosedDb"
                  class="save-base-data__button"
                  @click="dropDB"
                >
                  Удалить
                </YButton>

                <YButton
                  :disabled="!choosedDb"
                  class="save-base-data__button"
                  @click="downloadDb"
                >
                  <template #left-icon>
                    <YIcon name="uploadCloud" :width="16" :height="16" />
                  </template>

                  <template #default> Скачать </template>
                </YButton>
              </div>
            </div>
          </div>
        </div>

        <div class="save-base-data__column">
          <div class="save-base-data__title">
            Бездействие пользователя (Макс. мин)
          </div>

          <div class="save-base-data__row">
            <YInputNumber
              v-model="inaction"
              :min="0"
              class="save-base-data__input minor"
            />

            <YButton
              :disabled="!hasAccess || !isCanChange"
              class="save-base-data__button"
              @click="saveInaction"
            >
              Сохранить
            </YButton>
          </div>
        </div>
      </div>
      <Loader v-if="loader" data-testid="SaveBaseData-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage';
import BaseTable from '@/components/SaveBaseData/BaseTable.vue';
import useDb from '@/extensions/settings/use-db';
import { showMessage } from '@/utils';
import useInaction from '@/extensions/settings/use-inaction';

const composableDb = useDb();
const composableInaction = useInaction();
const authStore = useAuthStore();
const loader = ref<boolean>(false);

const hasAccess = computed(() =>
  authStore.hasRoleAccess('settings', 'changeEverything', 'backup', true)
);
const {
  choosedDb,
  countBackups,
  countLabel,
  sortedDbByDateDesc,
  handleChooseDb
} = composableDb;

const { inaction, isCanChange } = composableInaction;

const accessDecorator = <T extends (...args: any) => Promise<any>>(
  calle: T
): ((...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>>) => {
  return async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
    if (hasAccess.value) {
      return await calle(...args);
    } else {
      showMessage('', 'Не достаточно прав для выполнения действия', 'w');
    }
  };
};

const fetchAllDump = async () => {
  loader.value = true;
  await composableDb.fetchAllDump();
  loader.value = false;
};

const pushNewDB = accessDecorator(async () => {
  loader.value = true;
  await composableDb.pushNewDB();
  loader.value = false;
});

const loadDb = accessDecorator(async () => {
  loader.value = true;
  await composableDb.loadDb();
  loader.value = false;
});

const downloadDb = async () => {
  loader.value = true;
  await composableDb.downloadDb();
  loader.value = false;
};

const dropDB = accessDecorator(async () => {
  loader.value = true;
  await composableDb.dropDB();
  loader.value = false;
});

const saveInaction = accessDecorator(async () => {
  loader.value = true;
  await composableInaction.changeInaction();
  loader.value = false;
});

onMounted(async () => {
  loader.value = true;
  await composableInaction.fetchInaction();

  await fetchAllDump();
  loader.value = false;
});
</script>

<style scoped>
.save-base-data {
  --base-page-font-size: 16px;
}
.save-base-data__column,
.save-base-data__wrapper {
  display: flex;
  flex-direction: column;
}

.save-base-data__column {
  padding: 15px;
  background-color: var(--white);
  border-radius: 15px;
  gap: 15px;
}

.save-base-data__column:nth-child(2) {
  padding: 20px;
}

.save-base-data__title {
  font-size: 16px;
  font-weight: 700;
  color: #181818;
}

.save-base-data__title_color {
  color: var(--blue1);
}

.save-base-data__content {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: flex-start;
}

.save-base-data__wrapper {
  gap: 10px;
}

.save-base-data__bottom {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.save-base-data__button {
  padding: 10.5px 13px;
  gap: 10px;
}

.save-base-data__button_long {
  padding: 10.5px 72px;
}

.save-base-data__buttons {
  display: flex;
  gap: 10px;
}

.save-base-data__row {
  display: flex;
  gap: 10px;
}

fieldset.save-base-data__input.input-yui-kit.minor {
  background-color: var(--blue9);
  width: 320px;
}
</style>
