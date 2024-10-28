<template>
  <div v-if="state.shipments">
    <div class="block head_block">
      <p>
        <span
          ><strong>№ Заказа: </strong>
          <span npo-copy>
            {{ state.number_order || '-' }}
          </span>
        </span>
        <span
          ><strong>Обозначение: </strong>
          <span npo-copy>
            {{ state.designation || '-' }}
          </span>
        </span>
      </p>
      <p>
        <span
          ><strong>Дата заказа: </strong>
          <span npo-copy>
            {{ state.date_order || '-' }}
          </span>
        </span>
        <span
          ><strong>Транспортная компания: </strong> {{ state.transport || '-' }}
        </span>
      </p>
      <p style="width: 100%">
        <span
          ><strong>Дата планируемой отгрузки: </strong>
          {{ dateToFormat(state.date_shipments) || '-' }}
        </span>
        <span
          ><strong>Дата фактический отгрузки: </strong>
          {{ state.date_shipments_fakt || '-' }}
        </span>
      </p>
      <p style="width: 100%">
        <span
          ><strong>ФИО сборщика: </strong>
          {{ state.creater_user ? state.creater_user?.initial : 'Не выбран' }}
        </span>
        <span
          ><strong>ФИО контроль: </strong>
          {{
            state.responsible_user
              ? state.responsible_user?.initial
              : 'Не выбран'
          }}
        </span>
      </p>
    </div>

    <div class="wh_50p">
      <div>
        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="state.description"></textarea>
      </div>
      <TableDocument
        v-if="state.documentsData.length"
        :title="''"
        :key="state.table_document_key"
        :documents="state.documentsData"
      />

      <div style="margin-bottom: 50px">
        <h3>Добавить файлы</h3>
        <div style="height: 50px">
          <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
        </div>
      </div>
      <div
        class="btn-control"
        v-if="state.hasAcess && state.btn_update"
        style="margin-top: 50px"
      >
        <button class="btn-small" @click="updateShComplite">
          Внести изменения
        </button>
      </div>
    </div>
    <ModalKomplect
      v-if="state.parametrs_komplect"
      :key="state.komplect_generate_key"
      :parametrs="state.parametrs_komplect"
      :change_complect="state.change_complect"
    />
    <ModalOpenFile
      :parametrs="state.docFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
    />
  </div>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import TableDocument from '@/components/FileBase/TableDocument';
import ModalKomplect from '@/components/IssueShipment/ModalKomplect';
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

  parametrs_komplect: null,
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
