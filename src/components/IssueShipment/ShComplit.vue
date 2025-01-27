<template>
  <div v-if="state.shipments" data-testid="ShComplit-main-container">
    <div class="block head_block" data-testid="ShComplit-head-block">
      <p>
        <span data-testid="ShComplit-order-number-label">
          <strong>№ Заказа: </strong>
          <span npo-copy data-testid="ShComplit-order-number-value">
            {{ state.number_order || '-' }}
          </span>
        </span>
        <span data-testid="ShComplit-designation-label">
          <strong>Обозначение: </strong>
          <span npo-copy data-testid="ShComplit-designation-value">
            {{ state.designation || '-' }}
          </span>
        </span>
      </p>
      <p>
        <span data-testid="ShComplit-order-date-label">
          <strong>Дата заказа: </strong>
          <span npo-copy data-testid="ShComplit-order-date-value">
            {{ state.date_order || '-' }}
          </span>
        </span>
        <span data-testid="ShComplit-transport-label">
          <strong>Транспортная компания: </strong>
          <span data-testid="ShComplit-transport-value">
            {{ state.transport || '-' }}
          </span>
        </span>
      </p>
      <p style="width: 100%">
        <span data-testid="ShComplit-planned-shipping-date-label">
          <strong>Дата планируемой отгрузки: </strong>
          <span data-testid="ShComplit-planned-shipping-date-value">
            {{ dateToFormat(state.date_shipments) || '-' }}
          </span>
        </span>
        <span data-testid="ShComplit-actual-shipping-date-label">
          <strong>Дата фактический отгрузки: </strong>
          <span data-testid="ShComplit-actual-shipping-date-value">
            {{ state.date_shipments_fakt || '-' }}
          </span>
        </span>
      </p>
      <p style="width: 100%">
        <span data-testid="ShComplit-assembler-initial-label">
          <strong>ФИО сборщика: </strong>
          <span data-testid="ShComplit-assembler-initial-value">
            {{ state.creater_user ? state.creater_user?.initial : 'Не выбран' }}
          </span>
        </span>
        <span data-testid="ShComplit-controller-initial-label">
          <strong>ФИО контроль: </strong>
          <span data-testid="ShComplit-controller-initial-value">
            {{
              state.responsible_user
                ? state.responsible_user?.initial
                : 'Не выбран'
            }}
          </span>
        </span>
      </p>
    </div>

    <div class="wh_50p">
      <div>
        <h3 data-testid="ShComplit-note-heading">Примечание</h3>
        <textarea
          maxlength="250"
          v-model="state.description"
          data-testid="ShComplit-note-textarea"
        ></textarea>
      </div>
      <TableDocument
        v-if="state.documentsData.length"
        :title="''"
        :key="state.table_document_key"
        :documents="state.documentsData"
        data-testid="ShComplit-documents-table"
      />

      <div style="margin-bottom: 50px">
        <h3 data-testid="ShComplit-add-files-heading">Добавить файлы</h3>
        <div style="height: 50px">
          <FileLoader
            :typeGetFile="'getfile'"
            @unmount="file_unmount"
            data-testid="ShComplit-file-loader"
          />
        </div>
      </div>
      <div
        class="btn-control"
        v-if="state.hasAcess && state.btn_update"
        style="margin-top: 50px"
        data-testid="ShComplit-update-button-container"
      >
        <button
          class="btn-small"
          @click="updateShComplite"
          data-testid="ShComplit-update-button"
        >
          Внести изменения
        </button>
      </div>
    </div>

    <ModalOpenFile
      :parametrs="state.docFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      data-testid="ShComplit-modal-open-file"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableDocument from '@/components/FileBase/TableDocument';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useShipmentStore } from '@/stores/shipments';
import { IShComplitProps } from '@/components/IssueShipment/interfaces/interfaces';
import { dateToFormat } from '@sep-erp-server/zod-shared';

const shipmentsStore = useShipmentStore();
const authStore = useAuthStore();
const props = withDefaults(defineProps<IShComplitProps>(), {});

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  showModalFiles: false,
  isChangeFolderFile: false,
  formData: new FormData(),

  komplect_generate_key: random(1, 999),
  showModalUser: false,
  keyModalUser: random(1, 999),
  change_complect: null,
  shipments: null,

  date_order: new Date().toLocaleDateString('ru-RU'),
  number_order: '',
  date_shipments: '',
  designation: '',
  description: '',

  name_check: '',

  responsible_user: null,
  creater_user: null,
  typeOpen: '',
  btn_update: true,

  date_create: new Date().toLocaleDateString('ru-RU'),
  transport: '',
  childrens: [],
  lastFormData: null,
  documentsData: [],
  table_document_key: random(10, 999),
  date_shipments_fakt: new Date().toLocaleDateString('ru-RU'),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('issueShipments', 'changeEverything')
  )
});

const file_unmount = e => {
  if (!e) return 0;

  state.formData = e.formData;
  for (const item of state.formData.getAll('document')) {
    state.documentsData.push(item);
  }
  state.table_document_key = random(1, 999);
};

const update = complite => {
  state.date_order = complite.date_order;
  state.number_order = complite.number_order;
  state.date_shipments = complite.date_shipments;
  state.description = complite.description;
  state.transport = complite.transport;
  state.date_shipments_fakt = dateToFormat(complite.date_shipments_fakt);
  state.name_check = complite.name_check;
  state.documentsData = complite.documents;
};

const updateShComplite = async () => {
  if (!props.sh_complit_id) return false;
  state.formData.append('id', props.sh_complit_id.toString());
  state.formData.append('description', state.description);

  await shipmentsStore.fetchCreateShUpdate(state.formData);
  showMessage('', 'Отгрузка изменена', 's');
  state.btn_update = false;
};

onMounted(async () => {
  try {
    if (!props.sh_complit_id) return false;
    const complite = await shipmentsStore.fetchShComplitById(
      props.sh_complit_id
    );
    state.shipments = complite;
    update(complite);
  } catch (err) {
    console.error(err);
  }
});
</script>

<style scoped>
.head_block * {
  margin: 5px;
}
.head_block span {
  margin-left: 10px;
}
.head_block p {
  display: flex;
}
table {
  width: 100%;
  font-size: 14px;
}
textarea {
  width: 100%;
  height: 140px;
}
</style>
