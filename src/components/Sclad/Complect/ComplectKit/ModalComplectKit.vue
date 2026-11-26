<template>
  <ModalRight
    v-bind="props"
    data-tour-id="ModalComplectKit-Main"
    width="590px"
    :data-testid="props.dataTestid"
    @unmount-close="closeModal"
    @unmount-support="startThisTour"
  >
    <template #title>Передача на сборку</template>

    <template #default>
      <h3
        data-testid="ModalComplectKit-FillInfoTitle"
        style="margin-block: 0; font-size: 18px"
      >
        Информация о сущности
      </h3>
      <div data-testid="ModalComplectKit-RightContent">
        <div data-testid="ModalComplectKit-Hiddens">
          <div class="head-block" data-testid="ModalComplectKit-ContentWrapper">
            <div
              data-testid="ModalComplectKit-AssemblyName"
              data-tour-id="ModalComplectKit-EntityName"
            >
              <span class="title" data-testid="ModalComplectKit-Cbed-Name-Label"
                >Наименование:
              </span>
              <span data-testid="ModalComplectKit-Cbed-Name">{{
                state.assembly?.cbed?.name
              }}</span>
              <YCopyIcon
                data-testid="ModalComplectKit-Cbed-Name-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.name"
              />
            </div>
            <div
              data-testid="ModalComplectKit-AssemblyDesignation"
              data-tour-id="ModalComplectKit-EntityDesignation"
            >
              <span
                class="title"
                data-testid="ModalComplectKit-Cbed-Designation-Label"
                >Обозначение:
              </span>
              <span data-testid="ModalComplectKit-Cbed-Designation">{{
                state.assembly?.cbed?.designation
              }}</span>
              <YCopyIcon
                data-testid="ModalComplectKit-Cbed-Designation-CopyIcon"
                style="min-width: 24px"
                :content="state.assembly?.cbed?.designation"
              />
            </div>
            <div
              data-testid="ModalComplectKit-AssemblyRequired"
              data-tour-id="ModalComplectKit-Required"
            >
              <span class="title" data-testid="ModalComplectKit-Collected-Label"
                >Необходимо:
              </span>
              <span data-testid="ModalComplectKit-Collected">{{
                state.assembly?.collected
              }}</span>
            </div>
            <div
              data-testid="ModalComplectKit-AssemblyTransferred"
              data-tour-id="ModalComplectKit-Transferred"
            >
              <span class="title" data-testid="ModalComplectKit-Submitted-Label"
                >Передано:
              </span>
              <span data-testid="ModalComplectKit-Submitted">{{
                state.assembly?.submitted
              }}</span>
            </div>
            <div
              data-testid="ModalComplectKit-AssemblyRemaining"
              data-tour-id="ModalComplectKit-Remaining"
            >
              <span class="title" data-testid="ModalComplectKit-Remaining-Label"
                >Осталось:
              </span>
              <span data-testid="ModalComplectKit-Remaining">{{
                state.assembly?.collected - state.assembly?.submitted
              }}</span>
            </div>
          </div>
          <p
            data-testid="ModalComplectKit-AssemblyKitQuantityInfo"
            style="font-size: 14px; margin-block: 20px"
          >
            <span
              data-testid="ModalDeepDeficitForObject-DeficitExplanation-RedAsterisk"
              style="color: red; font-size: 18px"
              >*</span
            >Кол-во наборов для передачи (не более, чем скомплектовано, по
            умолчанию кол-во, равное кол-ву наборов)
          </p>

          <div :data-testid="`ModalComplectKit-AssemblyBlock`">
            <YTable
              :data-testid="`ModalComplectKit-AssemblyTable`"
              :is-error="state.isErrorFetch"
              @error-handler="unmountRefresh"
            >
              <template #colspan>
                <col style="width: 145px" />
                <col style="width: 80px" />
                <col style="width: 80px" />
                <col style="width: clamp(100px, 140px, 100%)" />
                <col style="width: 85px" />
              </template>
              <template #head>
                <YTableRow
                  :data-testid="`ModalComplectKit-AssemblyTableHeader`"
                >
                  <YTableTh
                    data-tour-id="ModalComplectKit-Column-Nabora-1"
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitNumber`"
                  >
                    № набора
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalComplectKit-Column-KolVoVNabore-2"
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitQuantity`"
                  >
                    Кол-во <br />
                    в наборе
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalComplectKit-Column-PeredanoNaSborku-3"
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderKitTransferred`"
                  >
                    Передано на сборку
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalComplectKit-Column-Poluchatel-4"
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderReceiver`"
                  >
                    Получатель
                  </YTableTh>
                  <YTableTh
                    data-tour-id="ModalComplectKit-Column-Vydelit-5"
                    :data-testid="`ModalComplectKit-AssemblyTableHeaderSelect`"
                  >
                    Выделить
                  </YTableTh>
                </YTableRow>
              </template>
              <template #body>
                <YTableRow
                  v-for="kit of state.assemblyKit"
                  :key="kit.id"
                  :data-testid="`ModalComplectKit-AssemblyTableRow${kit.id}`"
                >
                  <YTableTd
                    class="cetner"
                    :data-testid="`ModalComplectKit-AssemblyTableKitOrder${kit.id}`"
                  >
                    {{
                      kit?.number_order ||
                      new Date(kit?.createdAt).toLocaleDateString('ru-RU')
                    }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitCollected${kit.id}`"
                  >
                    {{ kit.kolvo_collected }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitSubmitted${kit.id}`"
                  >
                    {{ kit.kolvo_submitted }}
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitReceiver${kit.id}`"
                  >
                    <div class="center_block">
                      <span
                        v-if="!!kit?.receiving_user_id"
                        v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                        class="link left"
                        @click="handleOpenProfile(kit?.receiving_user_id)"
                      >
                        {{ showReceivingInitial(kit) }}
                      </span>
                      <YButton
                        v-else
                        class="select-button"
                        data-tour-id="ModalComplectKit-Button-Vybrat-1"
                        size="small"
                        type="secondary"
                        :disabled="!Number(kit.setValue)"
                        @click="selectUser(kit)"
                      >
                        Выбрать
                      </YButton>

                      <YButton
                        v-if="
                          !!kit?.receiving_user_id && !!Number(kit.setValue)
                        "
                        class="reset-button"
                        data-tour-id="ModalComplectKit-Button-Deistvie2-2"
                        size="small"
                        type="secondary"
                        @click.stop="kit.receiving_user_id = null"
                      >
                        <YIcon height="18" name="reset" width="18" />
                      </YButton>
                    </div>
                  </YTableTd>
                  <YTableTd
                    class="center"
                    :data-testid="`ModalComplectKit-AssemblyTableKitInput${kit.id}`"
                  >
                    <YInputNumber
                      v-model="kit.setValue"
                      class="minor"
                      size="small"
                      style="width: 45px"
                      is-integer
                      :disabled="kit.kolvo_collected - kit.kolvo_submitted <= 0"
                      :max="kit.kolvo_collected - kit.kolvo_submitted"
                      :min="0"
                      @update:model-value="
                        newVal => {
                          if (!Number(newVal)) {
                            kit.receiving_user_id = kit.oldReceivingUserId;
                          }
                        }
                      "
                    />
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
        </div>
      </div>
    </template>
    <template #bottom>
      <div
        class="template-item-modal__bottom"
        :data-testid="`${props.dataTestid}-Bottom`"
      >
        <div
          class="center_block"
          :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter`"
        >
          <YButton
            class="template-item-modal__button"
            data-tour-id="ModalComplectKit-Button-Otmenit-3"
            type="outline"
            autofocus
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            class="template-item-modal__button"
            data-tour-id="ModalComplectKit-Button-Provesti-4"
            :data-testid="`${props.dataTestid}-Bottom-ButtonsCenter-Save`"
            :disabled="
              !state.hasAcess ||
              state.assemblyKit.every(ass => !Number(ass.setValue))
            "
            @click="startToWokring()"
          >
            Провести
          </YButton>
        </div>
      </div>
    </template>
  </ModalRight>

  <ModalUsersList
    v-if="state.showModalUser"
    :data-testid="`ModalComplectKit-ModalUsersList${state.keyModalUser}`"
    :get-one="true"
    :open-modal="state.showModalUser"
    :users-list="[state.selectKit?.receiving_user_id]"
    @close="state.showModalUser = false"
    @unmount="unmountUser"
  />

  <Loader v-if="state.loader" data-testid="ModalComplectKit-Loader" />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalComplectKitTour } from './modal-complect-kit.tour';
/**
 * [TemplateDiscovery]:
 * Скомплектованные наборы
 * [DiscoveryConditions]:
 *  Кликнул "  Передать на сборку"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import {
  EMPLOYEES_VIEW_PERMISSION,
  WAREHOUSE_COMPLETED_KITS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import { computed, reactive, watch } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import useAssemble from '@/api/assemble';
import { useUsersStore } from '@/stores/users';
import type {
  IModalComplectKitProps,
  IModalComplectKitEmits
} from '@/components/Sclad/Complect/interfaces/interfaces';
import { ModelUser, openInNewTab } from '@pksep/zod-shared';
import { ModelAssembleKit } from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { useRouter } from 'vue-router';

const usersStore = useUsersStore();
const assembleApi = useAssemble();
const permissionsStore = usePermissionsStore();
const router = useRouter();

const emit = defineEmits<IModalComplectKitEmits>();
const props = withDefaults(defineProps<IModalComplectKitProps>(), {});

const state = reactive({
  loader: false,
  isErrorFetch: false,
  keyModalUser: 0,
  selectUserIndex: 0,
  assembly: null,
  assemblyKit: [],
  docFiles: [],
  showModalUser: false,
  selectKit: null,
  keyWhenModalGenerate: 0,
  hasAcess: computed(() =>
    permissionsStore.canRequirement(WAREHOUSE_COMPLETED_KITS_PERMISSIONS.update)
  ),
  getUsers: computed(() => usersStore.getUsers)
});

const closeModal = (haveChange = false): void => {
  emit('unmount', haveChange);
};

const unmountUser = (user: ModelUser): void => {
  if (user) state.selectKit.receiving_user_id = user.id;
  else state.selectKit.receiving_user_id = null;

  state.keyModalUser = null;
};

const selectUser = (kit: ModelAssembleKit): void => {
  state.keyModalUser = random(1, 999);
  state.showModalUser = true;
  state.selectKit = kit;
};

const showReceivingInitial = (kit: ModelAssembleKit): string => {
  if (!kit) return 'Не выбран';

  for (const item of state.getUsers) {
    if (item.id === kit?.receiving_user_id) return item.login;
  }

  return 'Не выбран';
};

const startToWokring = async (): Promise<void> => {
  const updatePromises = state.assemblyKit
    .filter(assemblyKit => assemblyKit.setValue)
    .map(async assemblyKit => {
      const formData = new FormData();
      const { description, receiving_user_id, setValue, id } = assemblyKit;

      formData.append('description', description || '');
      formData.append('receivingUserId', receiving_user_id || 0);
      formData.append('idKit', id);
      formData.append('addedQuantity', setValue);

      state.loader = true;
      const res = await assembleApi.updateAssembleKit(formData);
      state.loader = false;

      if (res) {
        // Обновляем набор в локальной таблице до закрытия модального окна.
        emit('kit-updated', res);
        showMessage('', 'Сборочный набор изменен', 's');
      } else {
        showMessage('', 'Произошла ошибка при обновлении', 'e');
      }

      return Boolean(res);
    });

  const results = await Promise.all(updatePromises);
  if (results.every(Boolean)) {
    closeModal(true);
  } else {
    closeModal(false);
  }
};

const handleOpenProfile = (id: number): void => {
  const route = router.resolve({
    name: 'profile',
    params: {
      id
    }
  });
  openInNewTab(route.fullPath);
};

/**
 * Загружает данные модального окна комплектации и список пользователей.
 */
const loadModalData = async (): Promise<void> => {
  // Показываем loader и сбрасываем прошлую ошибку перед загрузкой.
  state.loader = true;
  state.isErrorFetch = false;

  try {
    // Создаем локальную копию выбранной сборки для редактирования наборов.
    state.assembly = {
      ...props.selectKit,
      assembly_kits: props.selectKit.assembly_kits.map(kit => {
        // Сбрасываем вводимое количество при каждой загрузке модального окна.
        kit.setValue = 0;
        // Сохраняем исходного получателя для возможности сброса изменений.
        kit.oldReceivingUserId = kit.receiving_user_id;
        return kit;
      })
    };

    // Передаем подготовленные наборы в таблицу модального окна.
    state.assemblyKit = state.assembly.assembly_kits;

    // Загружаем пользователей, необходимых для отображения получателей.
    await usersStore.getAllUsers({ light: true, checkedCache: false });
  } catch {
    // Переключаем таблицу в состояние ошибки с возможностью повторной загрузки.
    state.isErrorFetch = true;
  } finally {
    // Снимаем loader после успешной или неуспешной загрузки.
    state.loader = false;
  }
};

/**
 * Повторно загружает данные модального окна после ошибки.
 */
const unmountRefresh = async (): Promise<void> => {
  // Повторяем полную загрузку данных с актуальным входным комплектом.
  await loadModalData();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      // Загружаем данные таблицы при открытии модального окна.
      await loadModalData();
    } else {
      closeModal();
    }
  }
);

const { startThisTour } = useTour(
  'modal-complect-kit-tour',
  modalComplectKitTour
);
</script>

<style scoped>
.head-block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--surface-input-secondary);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & span:not(.title) {
    hyphens: auto;
    word-break: break-word;
    margin-right: 13px;
  }

  & .title {
    color: var(--text-brand);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }
  }
}

.template-item-modal__bottom .center_block {
  gap: 20px;
}

.table-th {
  height: 66px;
}

.table-td {
  padding-block: 4px;
}

.select-button,
.reset-button {
  justify-content: center;
  margin: 0 5px;
  min-height: 30px !important;
  padding: 6.5px 13px !important;
}

.reset-button {
  width: 32px !important;
  padding: 0 !important;
}
</style>
