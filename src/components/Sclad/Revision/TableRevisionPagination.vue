<template>
  <div :data-testid="props.dataTestid" class="revision__table">
    <Loader v-if="state.loader" data-testid="TableRevisionPagination-Loader" />
    <h4>{{ $tt('revision.table.quantity') }}: {{ props.totalCount }}</h4>
    <YTableNew
      @unmount-scroll="callPagination"
      class="revision__table-pagination"
    >
      <template #colspan>
        <colgroup>
          <col
            class="revision__table-pagination__col-number"
            v-if="props.typeObject === EntityTypes.product"
          />
          <col class="revision__table-pagination__col-designation" />
          <col class="revision__table-pagination__col-name" />
          <col class="revision__table-pagination__col-current" />
          <col class="revision__table-pagination__col-actual" />
        </colgroup>
      </template>
      <template #head>
        <YTableRowNew data-testid="TableRevisionPagination-TableRow-Header">
          <YTableTh
            :colspan="props.typeObject === EntityTypes.product ? '3' : '2'"
            scope="col"
            class="revision__table-pagination-title"
            data-testid="TableRevisionPagination-TableHead-Title"
          >
            {{ props.title }}
          </YTableTh>
          <YTableTh
            colspan="2"
            scope="col"
            class="revision__table-pagination-quantity"
            data-testid="TableRevisionPagination-TableHead-Quantity"
          >
            {{ $tt('revision.table.quantity') }}
          </YTableTh>
        </YTableRowNew>
        <YTableRowNew data-testid="TableRevisionPagination-TableRow-Columns">
          <template
            v-for="item of state.revisionTableItems.header"
            :key="item.label"
          >
            <YTableTh
              v-if="
                item.show === props.typeObject ||
                item.show === 'both' ||
                (props.typeObject !== EntityTypes.material &&
                  item.show === 'noMaterial')
              "
              :class="`${transformToClasses(item.label, ['revision', 'table'])} blue`"
              :data-testid="`DeficitCbed-TableHeader-${toPascalCase(item.label)}`"
            >
              {{ $tt(item.label) }}
            </YTableTh>
          </template>
        </YTableRowNew>
      </template>
      <template #search>
        <YSearch
          :placeholder="props.searchStringPlaceholder"
          @enter="keySearch"
          @choosed="keySearch"
          data-testid="TableRevisionPagination-SearchInput"
        />
      </template>
      <template #body>
        <YTableRowNew
          v-for="item in props.items"
          :key="item.id"
          class="td-row"
          :data-testid="`TableRevisionPagination-TableRow-Item${item.id}`"
        >
          <YTableTd
            v-if="props.typeObject === EntityTypes.material"
            @click="
              e =>
                setObjectDblClick(item, (e.target as HTMLElement).parentElement)
            "
            data-testid="TableRevisionPagination-TableData-Type"
          >
            {{ item?.material?.name }}
          </YTableTd>
          <YTableTd
            v-if="props.typeObject === EntityTypes.product"
            @click="
              e => {
                clickItem({
                  item,
                  e: (e.target as HTMLElement).parentElement
                });
              }
            "
            @dblclick="
              e =>
                setObjectDblClick(item, (e.target as HTMLElement).parentElement)
            "
            data-testid="TableRevisionPagination-TableData-FactoryNumber"
          >
            {{ item.designation }}
            <DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>
          <YTableTd
            v-if="props.typeObject !== EntityTypes.material"
            @click="
              e => {
                clickItem({
                  item,
                  e: (e.target as HTMLElement).parentElement
                });
              }
            "
            @dblclick="
              e =>
                setObjectDblClick(item, (e.target as HTMLElement).parentElement)
            "
            data-testid="TableRevisionPagination-TableData-Designation"
          >
            {{ item.articl || item.designation }}
            <DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>
          <YTableTd
            @click="
              e => {
                clickItem({
                  item,
                  e: (e.target as HTMLElement).parentElement
                });
              }
            "
            @dblclick="
              e =>
                setObjectDblClick(item, (e.target as HTMLElement).parentElement)
            "
            data-testid="TableRevisionPagination-TableData-Name"
          >
            {{ item.name }}
            <AttentionIcon v-if="item.attention" />
            <DiscontinuedIcon v-if="item.discontinued" />
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="TableRevisionPagination-TableData-Current"
          >
            {{ item?.update_kolvo || item.quantity }}
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="TableRevisionPagination-TableData-Actual"
          >
            <YInputNumber
              class="table-input"
              size="small"
              :min="0"
              :model-value="item.quantity"
              @update:model-value="(val: number) => (state.tempQuantity = val)"
              @keyup.enter="
                updateQuantity(props.typeObject, state.tempQuantity)
              "
            />
          </YTableTd>
        </YTableRowNew>
      </template>
    </YTableNew>
    <YDialog open width="492px" class="table__revision-table__dialog">
      <h3 class="table__revision-table__dialog-title">Изменение количества</h3>
      <p class="table__revision-table__dialog-paragraph">
        Изменить количество на {{ state.tempQuantity }}?
      </p>
      <div class="table__revision-table__dialog-buttons">
        <YButton type="secondary" size="small">Нет</YButton>
        <YButton type="primary" size="small">Да</YButton>
      </div>
    </YDialog>
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import useRevisionTable from '@/extensions/use-revision-table';
import { reactive, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { ITableRevisionPaginationProps } from '@/components/Sclad/Revision/interfaces/interfaces';
import { EntityTypes } from '@sep-erp-server/zod-shared';
import { useScladStore } from '@/stores/sclad';
import { handleScroll } from '@/utils/pagination';
import { useMaterialStore } from '@/stores/material';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { useDetalStore } from '@/stores/detal';
import { useRoute } from 'vue-router';
import { GetRemainsDto } from '@/stores/dto/sclad/get-remains.dto';
import { transformToClasses } from '@/utils/translate';
import { revisionTableItems } from './revision-items';
import { toPascalCase } from '@/utils';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AttentionIcon from '@/UI/AttentionIcon.vue';

const route = useRoute();

const detalStore = useDetalStore();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const materialStore = useMaterialStore();
const authStore = useAuthStore();
const scladStore = useScladStore();
const props = withDefaults(defineProps<ITableRevisionPaginationProps>(), {
  totalCount: 0,
  items: () => [],
  isTypeChanged: true
});
const emit = defineEmits([
  'unmount_click',
  'unmount',
  'unmount_dbl_click',
  'unmount_clear_data'
]);

const state = reactive({
  isScrolling: false,
  tr: null,
  updateQuantity: null,
  tempQuantity: 0,
  selected: null,
  typeObject: null,
  page: 0,
  loader: false,
  revisionTableItems,
  searchString: '',
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'revision', true)
  )
});

const { updateQuantity } = useRevisionTable(state, emit);

watch(
  () => props.typeObject,
  async () => {
    clearPaginationData();
    await updateData();
  }
);

const clearPaginationData = () => {
  state.page = 0;
  state.searchString = '';
  emit('unmount_clear_data');
};

const clickItem = data => {
  state.tr = eSelectSpan(state.tr, data.e);
  emit('unmount_click', data);
};

const setObjectDblClick = async (item, e) => {
  state.selected = item;
  state.tr = eSelectSpan(state.tr, e);
  if (!item.id) return false;
  emit('unmount_dbl_click', item);
};

const keySearch = async str => {
  clearPaginationData();
  state.searchString = str.trim();
  await updateData();
};

const updateData = async (entityId: number = null) => {
  state.loader = true;
  const paginationData: GetRemainsDto = {
    page: state.page,
    searchString: state.searchString,
    typeObject: props.typeObject
  };

  if (entityId) paginationData.entityId = entityId;

  const result = await scladStore.fetchRemainsPagination(paginationData);

  if (props.typeObject === EntityTypes.detal) {
    detalStore.addDetalPagination(result);
  } else if (props.typeObject === EntityTypes.product) {
    productStore.addProductsPagination(result);
  } else if (props.typeObject === EntityTypes.cbed) {
    cbedStore.addAllCbedPagination(result);
  } else if (props.typeObject === EntityTypes.material) {
    materialStore.pushAllMaterialsPagination(result);
  }

  state.loader = false;
};

const paginationFetch = async () => {
  state.page += 1;
  await updateData();
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: props.totalCount,
    allFilesLength: props.items.length,
    state: state,
    scrollElement: '.revision__table-pagination'
  });
};

onMounted(async () => {
  let entityId = null;
  emit('unmount_clear_data');
  state.typeObject = props.typeObject;
  if (
    route.params.entityId !== 'null' &&
    route.params.entityType === props.typeObject &&
    !props.isTypeChanged
  )
    entityId = Number(route.params.entityId);

  await updateData(entityId);
});
</script>

<style scoped>
.revision__table {
  display: grid;
  justify-items: center;
  align-content: start;
  background-color: var(--white);
  padding: 12px;
  gap: 10px;
  & h4 {
    color: var(--text-blue);
    margin: 0;
  }
}

.revision__table-pagination {
  height: calc(100vh - 312px);
  --th-vertical-padding: 8px;
  --th-horizontal-padding: 8px;
}

th.blue {
  color: var(--text-blue);
  line-height: 16.5px;
}

.table-input {
  --white: var(--blue9);
  width: 100%;
  & :deep(.input-yui-kit__input) {
    padding: 5px 8px !important;
  }
}

.table__revision-table__dialog.dialog-yui-kit {
  & :deep(.dialog-yui-kit__dialog-content) {
    display: grid;
    gap: 15px;
    justify-items: center;
  }
  h3.table__revision-table__dialog-title {
    font-weight: bold;
    font-size: 20px;
    margin: 0;
    margin-top: 5px;
  }
  p.table__revision-table__dialog-paragraph {
    font-size: 14px;
    font-weight: bold;
    margin: 0;
    margin-bottom: 10px;
    color: var(--text-grey);
  }
}

.table__revision-table__dialog.dialog-yui-kit
  .table__revision-table__dialog-buttons {
  display: grid;
  gap: 10px;
  grid-auto-flow: column;
  margin-bottom: 5px;
  & button.button-yui-kit {
    display: grid;
    width: 170px;
    height: 35px;
    padding: 9px 13px;
    justify-items: center;
    &:first-child {
      --blue1: #181818;
    }
  }
}

table {
  & th.revision__table-pagination-quantity {
    width: 195px;
  }
  & col.revision__table-pagination__col-number {
    width: 130px;
  }
  & col.revision__table-pagination__col-designation {
    width: 115px;
  }
  & col.revision__table-pagination__col-current {
    width: 80px;
  }
  & col.revision__table-pagination__col-actual {
    width: 115px;
  }
}
</style>
