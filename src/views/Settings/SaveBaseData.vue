<template>
  <BasePage class="save-base-data">
    <template #title>
      Сохранение баз данных, настроек, истории действий
    </template>

    <template #default>
      <div class="save-base-data__content">
        <div class="save-base-data__column">
          <div class="save-base-data__title save-base-data__title_color">
            Cписок резервных копий: {{ state.countBackups }}
            {{ state.countLabel }}.
          </div>

          <div class="save-base-data__wrapper">
            <BaseTable
              :attrs="state.sortedDbByDateDesc"
              class="save-base-data__table"
              @unmount-choose="handleChooseDb"
            />

            <div class="save-base-data__bottom">
              <YButton
                :disalbed="!state.hasAccess"
                type="outline"
                class="save-base-data__button save-base-data__button_long"
                @click="unmountsPushNewDB"
              >
                Генерировать новую
              </YButton>

              <div class="save-base-data__buttons">
                <YButton
                  :disabled="!state.choosedDb"
                  class="save-base-data__button"
                  @click="unmountsLoadDb"
                >
                  Запустить
                </YButton>

                <YButton
                  :disabled="!state.choosedDb"
                  class="save-base-data__button"
                  @click="unmountsDropDB"
                >
                  Удалить
                </YButton>

                <YButton
                  :disabled="!state.choosedDb"
                  class="save-base-data__button"
                  @click="unmountsDownloadDb"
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
              :disabled="!state.hasAccess || !state.isCanChange"
              class="save-base-data__button"
              @click="unmountsSaveInaction"
            >
              Сохранить
            </YButton>
          </div>
        </div>
      </div>
      <Loader v-if="state.loader" data-testid="SaveBaseData-Loader" />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, ComputedRef, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage';
import BaseTable from '@/components/SaveBaseData/BaseTable';
import useDb from '@/components/SaveBaseData/extensions/use-db';
import { showMessage } from '@/utils';
import useInaction from '@/components/SaveBaseData/extensions/use-inaction';
import { IAttrFiles } from '@/stores/interfaces/settings';

const composableDb = useDb();
const {
  choosedDb,
  countBackups,
  countLabel,
  sortedDbByDateDesc,
  handleChooseDb
} = composableDb;
const composableInaction = useInaction();
const authStore = useAuthStore();

const { inaction, isCanChange } = composableInaction;

const state = reactive<{
  choosedDb: ComputedRef<IAttrFiles | null>;
  countBackups: ComputedRef<number>;
  countLabel: ComputedRef<string>;
  sortedDbByDateDesc: ComputedRef<IAttrFiles[]>;
  hasAccess: ComputedRef<boolean>;
  loader: boolean;
  isCanChange: ComputedRef<boolean>;
}>({
  choosedDb: computed(() => choosedDb.value),
  countBackups,
  countLabel,
  sortedDbByDateDesc,
  hasAccess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'backup', true)
  ),
  loader: false,
  isCanChange
});

const accessDecorator = <T extends (...args: any) => Promise<any>>(
  calle: T
): ((...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>>) => {
  return async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
    if (state.hasAccess) {
      return await calle(...args);
    } else {
      showMessage('', 'Не достаточно прав для выполнения действия', 'w');
    }
  };
};

const fetchAllDump = async () => {
  state.loader = true;
  await composableDb.fetchAllDump();
  state.loader = false;
};

const unmountsPushNewDB = accessDecorator(async () => {
  state.loader = true;
  await composableDb.pushNewDB();
  state.loader = false;
});

const unmountsLoadDb = accessDecorator(async () => {
  state.loader = true;
  await composableDb.loadDb();
  state.loader = false;
});

const unmountsDownloadDb = async () => {
  state.loader = true;
  await composableDb.downloadDb();
  state.loader = false;
};

const unmountsDropDB = accessDecorator(async () => {
  state.loader = true;
  await composableDb.dropDB();
  state.loader = false;
});

const unmountsSaveInaction = accessDecorator(async () => {
  state.loader = true;
  await composableInaction.changeInaction();
  state.loader = false;
});

onMounted(async () => {
  state.loader = true;
  await composableInaction.fetchInaction();

  await fetchAllDump();
  state.loader = false;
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
