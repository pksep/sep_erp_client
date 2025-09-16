<template>
  <div data-testid="POTableByTypeOperation-Container">
    <YTable
      data-testid="POTableByTypeOperation-Table"
      style="height: calc(100vh - 240px)"
    >
      <template #colspan>
        <col style="width: 68px" />
        <col style="width: 140px" />
        <col style="width: 185px" />
        <col style="width: 400px" />
        <col style="width: 165px" />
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
              :model-value="defaultUser?.[inx]?.login"
              :options="state.getUsersForMultiselect"
              @change="val => handleSelectUser(val, item)"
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

interface IPOTableByTypeOperationProps {
  items: any[];
  typeOperationId: number;
}

const usersStore = useUsersStore();
const defaultUser = ref(null);
const props = withDefaults(defineProps<IPOTableByTypeOperationProps>(), {});

const state = reactive({
  getUsersForMultiselect: [],
  pathCDN: computed(() => PATH_TO_FILE_CDN),
  getUsers: computed(() => usersStore.getUsers),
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
  const result = await usersStore.getUsersByTypeOperation(
    props.typeOperationId
  );

  if (result) {
    const userIds = result.map(user => user.id);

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
}
:deep(.filter__header-title) {
  display: none;
}
</style>
