<template>
  <BasePage
    class="diff-sclad"
    data-testid="diffSclad"
    data-tour-id="DiffSklad-Main"
    @unmount-support="startThisTour"
  >
    <template #title>Дефицит на складе</template>

    <template #default>
      <div class="diff-sclad__content" data-testid="diffSclad-Content">
        <div class="diff-sclad__column" data-testid="diffSclad-Content-Column">
          <div
            class="diff-sclad__main"
            data-testid="diffSclad-Content-Column-Main"
          >
            <div
              class="diff-sclad__attr"
              data-testid="diffSclad-Content-Column-Main-Attr-1"
            >
              <div
                class="diff-sclad__attr-title"
                data-testid="diffSclad-Content-Column-Main-Attr-1-AttrTitle"
              >
                Минимальный остаток (месячное потребление):
              </div>

              <YInputNumber
                v-model="state.model.minRemainder"
                class="diff-sclad__input secondary"
                data-testid="diffSclad-Content-Column-Main-Attr-1-Input"
                data-tour-id="DiffSklad-Field-MinRemainder"
                min="0"
              />
            </div>

            <div
              class="diff-sclad__attr"
              data-testid="diffSclad-Content-Column-Main-Attr-2"
            >
              <div
                class="diff-sclad__attr-title"
                data-testid="diffSclad-Content-Column-Main-Attr-2-AttrTitle"
              >
                Рекомендуемый остаток (месячное потребление):
              </div>

              <YInputNumber
                v-model="state.model.recommendedRemainder"
                class="diff-sclad__input secondary"
                data-testid="diffSclad-Content-Column-Main-Attr-2-Input"
                data-tour-id="DiffSklad-Field-RecommendedRemainder"
                min="0"
              />
            </div>
          </div>

          <YButton
            class="diff-sclad__button"
            data-testid="diffSclad-Content-Column-Main-Button"
            data-tour-id="DiffSklad-Button-Obnovit-1"
            size="small"
            :disabled="isOldValues || !state.hasAcess"
            @click="unmountsSetUpdate"
          >
            Обновить
          </YButton>
        </div>
      </div>
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { diffSkladTour } from './diff-sklad.tour';
import { computed, ComputedRef, onMounted, reactive } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useDeficitSettings } from './composables/use-deficit-settings';
import useDeficitApi from '@/api/deficit';
import BasePage from '@/components/BasePage/BasePage.vue';
import { ModelDeficit } from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import { isEqual } from 'lodash';
import { SETTINGS_DEFICIT_UPDATE_PERMISSION } from '@/utils/permissions/permission-policies';

const permissionsStore = usePermissionsStore();
const deficitSettings = useDeficitSettings();
const deficitApi = useDeficitApi();

const isOldValues = computed(() => isEqual(state.model, state.oldValue));

const state = reactive<{
  id: null | number;
  loader: boolean;
  updateDeficit: boolean;
  model: {
    minRemainder: number;
    recommendedRemainder: number;
  };
  oldValue: {
    minRemainder: number;
    recommendedRemainder: number;
  };
  getDeficit: ComputedRef<ModelDeficit>;
  hasAcess: ComputedRef<boolean>;
}>({
  model: {
    minRemainder: 0,
    recommendedRemainder: 0
  },
  oldValue: {
    minRemainder: 0,
    recommendedRemainder: 0
  },
  id: null,
  loader: false,

  updateDeficit: false,
  getDeficit: computed(() => deficitSettings.getDeficit.value),
  hasAcess: computed(() =>
    permissionsStore.canRequirement(SETTINGS_DEFICIT_UPDATE_PERMISSION)
  )
});

/** Сохраняет настройки дефицита и исходные значения формы. */
const unmountsSetUpdate = async (): Promise<void> => {
  // Разрешения и доступность кнопки проверяет прежний экран.
  state.loader = true;
  const res = await deficitApi.updateDeficit({
    minRemainder: state.model.minRemainder,
    recommendedRemainder: state.model.recommendedRemainder,
    id: state.id
  });

  if (res) {
    showMessage('', 'Дефицит обновлен', 's');
    state.oldValue.minRemainder = state.model.minRemainder;
    state.oldValue.recommendedRemainder = state.model.recommendedRemainder;
  } else {
    showMessage('', 'Ошибка обновления дефицита', 'e');
  }
  state.loader = false;

  state.updateDeficit = false;
};

onMounted(async () => {
  state.loader = true;
  await deficitSettings.fetchDeficit();

  state.loader = false;

  if (state.getDeficit) {
    state.model.minRemainder = state.getDeficit.minRemainder;
    state.model.recommendedRemainder = state.getDeficit.recommendedRemainder;
    state.oldValue.minRemainder = state.getDeficit.minRemainder;
    state.oldValue.recommendedRemainder = state.getDeficit.recommendedRemainder;
    state.id = state.getDeficit.id;
  }
});

const { startThisTour } = useTour('diff-sklad-tour', diffSkladTour);
</script>

<style scoped>
.diff-sclad {
  --base-page-font-size: 16px;
}
.diff-sclad__content {
  display: flex;
  justify-content: flex-start;
}

.diff-sclad__column,
.diff-sclad__attr {
  display: flex;
  flex-direction: column;
}

.diff-sclad__column {
  gap: 10px;
}

.diff-sclad__main {
  padding: 20px;
  background-color: var(--surface-overlay);
  display: flex;
  gap: 25px;
  border-radius: 5px;
}

.diff-sclad__attr {
  gap: 10px;
}

.diff-sclad__input {
  min-width: 300px;
  width: 100%;
}

.diff-sclad__button {
  align-self: flex-end;
  padding: 11.5px 13px;
  height: 40px;
}
</style>
