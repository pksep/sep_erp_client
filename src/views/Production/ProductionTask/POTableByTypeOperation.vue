<template>
  <div data-testid="POTableByTypeOperation-Container">
    <YTable
      data-testid="POTableByTypeOperation-Table"
      style="height: calc(100vh - 240px)"
    >
      <template #colspan>
        <col style="width: 68px" />
        <col style="width: 140px" />
        <col style="width: 130px" />
        <col style="width: 350px" />
        <col style="width: 110px" />
        <col style="width: 200px" />
        <col />
      </template>
      <template #head>
        <YHeadTableRow
          style="height: 66px"
          data-testid="POTableByTypeOperation-TableHeadRow"
        >
          <YTableTh data-testid="POTableByTypeOperation-TableHeadNumber"
            >№</YTableTh
          >
          <YTableTh data-testid="POTableByTypeOperation-TableHeadImage">
            Изображение
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadDesignation">
            Обозначение
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadName">
            Наименование
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadQuantity">
            Выбранное кол-во
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadExecutors">
            Исполнители
          </YTableTh>
          <YTableTh data-testid="POTableByTypeOperation-TableHeadEquipment">
            Оборудование
          </YTableTh>
        </YHeadTableRow>
      </template>
      <template #body>
        <YTableRow
          v-for="(item, inx) of props.items"
          :key="item.id"
          :data-testid="`POTableByTypeOperation-TableRow${item.id}`"
        >
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableNumber"
          >
            {{ inx + 1 }}
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableImage"
          >
            <img
              v-if="item.entity.ava_path"
              width="100"
              height="100"
              :src="state.pathCDN + item.entity.ava_path"
              alt=""
              data-testid="POTableByTypeOperation-TableImageAvailable"
            />
            <img
              v-else
              width="100"
              height="100"
              src="@/assets/img/not_fount_img.jpg"
              alt=""
              data-testid="POTableByTypeOperation-TableImageNotFound"
            />
          </YTableTd>
          <YTableTd data-testid="POTableByTypeOperation-TableDesignation">
            {{ item.entity.designation }}
          </YTableTd>
          <YTableTd
            data-testid="POTableByTypeOperation-TableName"
            class="link"
            @click="handleOpenEntityModal(item)"
          >
            {{ item.entity.name
            }}<AlertTriangle
              v-if="item.entity?.attention"
              :text="item.entity?.description"
            />
            <DiscontinuedIcon v-if="item.entity.discontinued" />
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableQuantity"
          >
            {{ item.myQuantity }}
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-TableExecutors"
          >
            <YBaseFilter
              default-option="Не выбран"
              style="width: max-content; margin: auto"
              class="editor__information-responsible"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
              is-search
              :model-value="defaultUser?.[inx]?.login || ''"
              :options="state.getUsersForMultiselect"
              @change="val => handleSelectUser(val, item)"
            />
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="POTableByTypeOperation-EquipmentSelect"
          >
            <YBaseFilter
              default-option="Не выбран"
              style="width: max-content; margin: auto"
              data-testid="POTableByTypeOperation-TableExecutorsMultiselect"
              is-search
              :model-value="defaultEquipment?.[inx]?.name || ''"
              :options="state.getEquipmentsForMultiselect"
              tooltip-position="top-right"
              @change="val => handleSelectEquipment(val, item)"
              is-posible-to-clear
            />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <ModalProduct
      :open="state.isShowProductModal"
      :id="state.entityId"
      :data-testid="`CommonTable-ModalProduct${state.entityId}`"
      @unmount="unmountCloseModal"
    />
    <ModalCbed
      :open="state.isShowCbedModal"
      :id="state.entityId"
      :data-testid="`CommonTable-ModalCbed${state.entityId}`"
      @unmount="unmountCloseModal"
    />
    <ModalDetal
      v-if="state.entityType === EntityTypes.detal"
      :id="state.entityId"
      :data-testid="`CommonTable-ModalDetal${state.entityId}`"
      @unmount="state.entityType = null"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, computed, ref } from 'vue';
import { useUsersStore } from '@/stores/users';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { EntityTypes } from '@sep-erp-server/zod-shared';
import { useEquipmentStore } from '@/stores/equipment';

interface IPOTableByTypeOperationProps {
  items: any[];
  typeOperationId: number;
}

const usersStore = useUsersStore();
const equipmentStore = useEquipmentStore();
const defaultUser = ref(null);
const defaultEquipment = ref(null);
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {});

const state = reactive({
  getUsersForMultiselect: [],
  getEquipmentsForMultiselect: [],
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  getUsers: computed(() => usersStore.getUsers),
  getEquipments: computed(() => equipmentStore.allEquipment),
  entityId: null,
  entityType: null,
  isShowProductModal: false,
  isShowCbedModal: false
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.entityType = null;
  state.entityId = null;
};

const handleSelectUser = (val: string, item) => {
  const user = state.getUsersForMultiselect.find(user => user.login === val);
  item.selectedUsers = user ? [user.id] : [];
};

const handleSelectEquipment = (val: string, item) => {
  const equipment = state.getEquipmentsForMultiselect.find(
    equipment => equipment.name === val
  );
  item.selectedEquipments = equipment ? [equipment.id] : [];
};

const handleOpenEntityModal = item => {
  state.entityType = item.typeIzd;

  if (item.typeIzd === EntityTypes.cbed) {
    state.isShowCbedModal = true;
  }

  if (item.typeIzd === EntityTypes.product) {
    state.isShowProductModal = true;
  }
  state.entityId = item.entity.id;
};

onMounted(async () => {
  const usersResult = await usersStore.getUsersByTypeOperation(
    props.typeOperationId
  );

  if (usersResult) {
    const userIds = usersResult.map(user => user.id);

    const responsibleUsers = [];
    const otherUsers = [];

    for (const user of state.getUsers) {
      if (userIds.includes(user.id)) {
        responsibleUsers.push({
          ...user,
          key: user.login,
          value: user.login,
          used: true
        });
      } else {
        otherUsers.push({ ...user, key: user.login, value: user.login });
      }
    }

    if (responsibleUsers.length > 0) {
      props.items.forEach(item => {
        if (item.selectedUsers.length === 0)
          item.selectedUsers = [responsibleUsers[0].id];
      });
    }

    state.getUsersForMultiselect = [...responsibleUsers, ...otherUsers];
    defaultUser.value = props.items
      .map(item => item.selectedUsers)
      .map(item =>
        state.getUsersForMultiselect.find(user => user.id === item[0])
      );
  }

  await equipmentStore.fetchAllEquipment(true);

  const equipmentResult = await equipmentStore.getEquipmentsByTypeOperation(
    props.typeOperationId
  );

  if (equipmentResult) {
    const equipmentIds = equipmentResult.map(equipment => equipment.id);

    const responsibleEquipments = [];
    const otherEquipments = [];

    console.log(state.getEquipments);

    for (const equipment of state.getEquipments) {
      if (equipmentIds.includes(equipment.id)) {
        responsibleEquipments.push({
          ...equipment,
          key: equipment.name,
          value: equipment.name,
          used: true
        });
      } else {
        otherEquipments.push({
          ...equipment,
          key: equipment.name,
          value: equipment.name
        });
      }
    }

    if (responsibleEquipments.length > 0) {
      props.items.forEach(item => {
        if (item.selectedEquipments.length === 0)
          item.selectedEquipments = [responsibleEquipments[0].id];
      });
    }

    state.getEquipmentsForMultiselect = [
      ...responsibleEquipments,
      ...otherEquipments
    ];
    defaultEquipment.value = props.items
      .map(item => item.selectedEquipments)
      .map(item =>
        state.getEquipmentsForMultiselect.find(
          equipment => equipment.id === item[0]
        )
      );
  }
});
</script>

<style scoped>
:deep(.select-list-yui-kit__list) {
  transform: translateX(-285px);
  text-align: left;
  top: 180px;
}
:deep(.filter__header) {
  padding: 6px 10px !important;
  max-width: 150px !important;
}
:deep(.filter__header-title) {
  display: none;
}
</style>
