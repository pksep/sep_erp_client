<!-- @TODO компонент нигде не юзается. удалить-->
<template>
  <div data-testid="ShComplit-MainContainer">
    <div class="block head_block" data-testid="ShComplit-HeadBlock">
      <p data-testid="ShComplit-OrderNumber-OrderParagraph">
        <span data-testid="ShComplit-OrderNumber-Label">
          <strong data-testid="ShComplit-OrderParagraph-Number"
            >№ Заказа:
          </strong>
          <span npo-copy data-testid="ShComplit-OrderNumber-Value">
            {{ state.number_order || '-' }}
          </span>
        </span>
        <span data-testid="ShComplit-Designation-Label">
          <strong data-testid="ShComplit-OrderParagraph-DesignationTitle"
            >Обозначение:
          </strong>
          <span
            npo-copy
            data-testid="ShComplit-OrderParagraph-DesignationValue"
          >
            {{ state.designation || '-' }}
          </span>
        </span>
      </p>
      <p data-testid="ShComplit-OrderDate-Paragraph">
        <span data-testid="ShComplit-OrderDate-Label">
          <strong>Дата заказа: </strong>
          <span npo-copy data-testid="ShComplit-OrderDate-Value">
            {{ state.date_order || '-' }}
          </span>
        </span>
        <span data-testid="ShComplit-Transport-Label">
          <strong>Транспортная компания: </strong>
          <span data-testid="ShComplit-Transport-Value">
            {{ state.transport || '-' }}
          </span>
        </span>
      </p>
      <p
        style="width: 100%"
        data-testid="ShComplit-PlanedShippingDate-Paragraph"
      >
        <span data-testid="ShComplit-PlannedShipping-DateLabel">
          <strong data-testid="ShComplit-PlannedShipping-Title"
            >Дата планируемой отгрузки:
          </strong>
          <span data-testid="ShComplit-PlannedShippingDate-Value">
            {{ dateToFormat(state.date_shipments) || '-' }}
          </span>
        </span>
        <span data-testid="ShComplit-ActualShipping-DateLabel">
          <strong data-testid="ShComplit-ActualShipping-Title"
            >Дата фактический отгрузки:
          </strong>
          <span data-testid="ShComplit-ActualShipping-DateValue">
            {{ state.date_shipments_fakt || '-' }}
          </span>
        </span>
      </p>
      <p style="width: 100%" data-testid="ShComplit-ActualShipping-Paragraph">
        <span data-testid="ShComplit-AssemblerInitial-Label">
          <strong data-testid="ShComplit-AssemblerInitial-Title"
            >ФИО сборщика:
          </strong>
          <span data-testid="ShComplit-Assembler-InitialValue">
            {{ state.creater_user ? state.creater_user?.initial : 'Не выбран' }}
          </span>
        </span>
        <span data-testid="ShComplit-Controller-InitialLabel">
          <strong>ФИО контроль: </strong>
          <span data-testid="ShComplit-Controller-InitialValue">
            {{
              state.responsible_user
                ? state.responsible_user?.initial
                : 'Не выбран'
            }}
          </span>
        </span>
      </p>
    </div>

    <div class="wh_50p" data-testid="ShComplit-Note-Block">
      <div data-testid="ShComplit-Note-Wrapper">
        <h3 data-testid="ShComplit-Note-Heading">Примечание</h3>
        <textarea
          maxlength="250"
          v-model="state.description"
          data-testid="ShComplit-Note-Textarea"
        ></textarea>
      </div>
      <TableDocument
        v-if="state.documentsData.length"
        :title="''"
        :key="state.table_document_key"
        :documents="state.documentsData"
        data-testid="ShComplit-TableDocument"
      />

      <div data-testid="ShComplit-AddFiles-Wrapper" style="margin-bottom: 50px">
        <h3 data-testid="ShComplit-AddFiles-Heading">Добавить файлы</h3>
        <div
          data-testid="ShComplit-AddFiles-FileLoaderBlock"
          style="height: 50px"
        >
          <FileLoader
            :typeGetFile="'getfile'"
            @unmount="file_unmount"
            data-testid="ShComplit-AddFiles-FileLoader"
          />
        </div>
      </div>
      <div
        class="btn-control"
        v-if="state.hasAcess && state.btn_update"
        style="margin-top: 50px"
        data-testid="ShComplit-Update-ButtonContainer"
      >
        <button
          class="btn-small"
          @click="updateShComplite"
          data-testid="ShComplit-Update-Button"
        >
          Внести изменения
        </button>
      </div>
    </div>

    <ModalOpenFile
      :parametrs="state.docFiles"
      v-if="state.showModalFiles"
      :key="state.keyWhenModalGenerateFileOpen"
      :data-testid="`ShComplit-OpenFie${state.keyWhenModalGenerateFileOpen}`"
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
