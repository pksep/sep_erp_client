<template>
  <div class="right-menu-modal" :data-testid="props.dataTestid">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalAddMoving-LeftCloseButton"
    ></div>
    <div :class="destroyModalRight" data-testid="ModalAddMoving-RightContent">
      <div :style="hiddens">
        <h3 data-testid="ModalAddMoving-Title">
          Создание Перемещение от
          {{ new Date().toLocaleString('ru-RU').split(',')[0] }}
        </h3>
        <div class="block header_block" v-if="state.hasAcess">
          <p data-testid="ModalAddMoving-SenderSelection">
            <span>Выбор отправителя:</span>
            <input
              type="text"
              :value="state.to_user ? state.to_user.login : ''"
              data-testid="ModalAddMoving-SenderInput"
            />
            <button
              class="btn-small"
              @click="openUserModal('to')"
              data-testid="ModalAddMoving-SenderSelectButton"
            >
              Выбрать
            </button>
          </p>
          <p data-testid="ModalAddMoving-ReceiverSelection">
            <span>Выбор получаеля:</span>
            <input
              type="text"
              :value="state.from_user ? state.from_user.login : ''"
              data-testid="ModalAddMoving-ReceiverInput"
            />
            <button
              class="btn-small"
              @click="openUserModal('from')"
              data-testid="ModalAddMoving-ReceiverSelectButton"
            >
              Выбрать
            </button>
          </p>
          <p>
            <label for="cause" data-testid="ModalAddMoving-ReasonLabel"
              >Причина перемещения
            </label>
            <select
              id="cause"
              class="select-small btn-add"
              v-model="state.cause"
              data-testid="ModalAddMoving-ReasonSelect"
            >
              <option
                value="Возврат на склад (товар в годном сосотоянии)"
                data-testid="ModalAddMoving-ReasonOption-Return"
              >
                Возврат на склад (товар в годном сосотоянии)
              </option>
              <option
                value="Износ (естественный износ или плохой товар)"
                data-testid="ModalAddMoving-ReasonOption-Wear"
              >
                Износ (естественный износ или плохой товар)
              </option>
              <option
                value="Поломка (виноват сотрудник)"
                data-testid="ModalAddMoving-ReasonOption-Breakage"
              >
                Поломка (виноват сотрудник)
              </option>
              <option
                value="Брак (виноват сотрудник)"
                data-testid="ModalAddMoving-ReasonOption-Defect"
              >
                Брак (виноват сотрудник)
              </option>
            </select>
          </p>
        </div>

        <div data-testid="ModalAddMoving-ProductTable-Wrapper">
          <table data-testid="ModalAddMoving-ProductTable">
            <thead data-testid="ModalAddMoving-ProductThead">
              <tr data-testid="ModalAddMoving-ProductTableHeader">
                <th data-testid="ModalAddMoving-ProductTableHeader-Select">
                  <unicon name="check" fill="royalblue" />
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Category">
                  Категория
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Type">
                  Тип
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Article">
                  Артикул
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Name">
                  Наименование
                </th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Unit">ЕИ</th>
                <th data-testid="ModalAddMoving-ProductTableHeader-Quantity">
                  Кол-во
                </th>
                <th
                  data-testid="ModalAddMoving-ProductTableHeader-MoveQuantity"
                >
                  Кол-во на перемещение
                </th>
              </tr>
            </thead>
            <tbody data-testid="ModalAddMoving-TableBody">
              <tr
                v-for="(product, inx) of state.all_product"
                :key="product.id"
                :data-testid="`ModalAddMoving-ProductTableRow${product.id}`"
              >
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  data-testid="ModalAddMoving-ProductTableSelectCell"
                >
                  <p
                    class="checkbox_block"
                    @click="e => toElements(product, e.target)"
                    data-testid="ModalAddMoving-ProductTableSelectCheckbox"
                  ></p>
                </td>
                <td data-testid="ModalAddMoving-ProductTableCategory">
                  Продукция
                </td>
                <td data-testid="ModalAddMoving-ProductTableType">П</td>
                <td data-testid="ModalAddMoving-ProductTableArticle">
                  {{ product.articl }}
                </td>
                <td data-testid="ModalAddMoving-ProductName">
                  {{ product.name }}
                </td>
                <td
                  class="center"
                  data-testid="ModalAddMoving-ProductTableUnit"
                >
                  шт
                </td>
                <td
                  class="center"
                  data-testid="ModalAddMoving-ProductTableQuantity"
                >
                  {{ product.quantity }}
                </td>
                <td
                  contenteditable="true"
                  @keyup="e => editMove(inx, e.target)"
                  data-testid="ModalAddMoving-ProductTableMoveQuantity"
                >
                  {{ product.movind_kolvo }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div data-testid="ModalAddMoving-ReasonDescription">
          <h3 data-testid="ModalAddMoving-ReasonDescriptionTitle">
            Причина перемещения
          </h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
            data-testid="ModalAddMoving-ReasonDescriptionTextarea"
          ></textarea>
        </div>

        <div class="block block_file" data-testid="ModalAddMoving-AttachFile">
          <input
            type="file"
            id="file"
            hidden
            @change="e => addDock(e.target)"
            data-testid="ModalAddMoving-AttachFileInput"
          />
          <label
            for="file"
            class="btn-small append_file"
            data-testid="ModalAddMoving-AttachFileLabel"
          >
            Прикрепить файл
          </label>
          <span
            v-if="state.formData.get('document')"
            data-testid="ModalAddMoving-AttachedFileName"
          >
            {{ state.formData.get('document').name }}
          </span>
        </div>

        <div
          class="container__out-btn-control"
          data-testid="ModalAddMoving-ButtonControls"
        >
          <div
            class="btn-control out-btn-control"
            data-testid="ModalAddMoving-ButtonControlsInner"
          >
            <div data-testid="ModalAddMoving-ButtonControlsLeft">
              <button
                class="btn-status"
                @click="
                  () => {
                    destroyModalF();
                  }
                "
                data-testid="ModalAddMoving-ButtonControlsCancelButton"
              >
                Отменить</button
              ><button
                v-if="state.hasAcess"
                class="btn-status btn-black"
                @click="save"
                data-testid="ModalAddMoving-ButtonControlsCreateButton"
              >
                Создать перемещение
              </button>
            </div>

            <button
              class="btn-status"
              @click="
                () => {
                  destroyModalF();
                }
              "
              data-testid="ModalAddMoving-ButtonControlsPrintButton"
            >
              Печать
            </button>
          </div>
        </div>
      </div>
    </div>
    <ModalAddFile
      :parametrs="state.docFiles"
      v-if="state.isChangeFolderFile"
      @unmount="unmount"
      :type-get-gile="'getfile'"
      :key="state.keyWhenModalGenerate"
      data-testid="ModalAddMoving-ModalAddFile"
    />
    <ModalUsersList
      v-if="state.showModalUser"
      :open-modal="state.showModalUser"
      :users-list="returnUsers()"
      :get-one="true"
      @close="state.showModalUser = false"
      @unmount="response_user_list"
      data-testid="ModalAddMoving-ModalUsersList"
    />
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Перемещение склад / производство / офис
 * [DiscoveryConditions]:
 * Кликнул на " Создать перемещение"
 */

import { random } from 'lodash';
import { showMessage } from '@/utils/';
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import ModalUsersList from '@/components/Users/ModalListUser.vue';
import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useProductStore } from '@/stores/product';
import { useMovingStore } from '@/stores/moving';
import { IDataTestidProp } from '@/utils/types/types';

const productStore = useProductStore();
const movingStore = useMovingStore();
const materialStore = useMaterialStore();

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = defineProps<IDataTestidProp>();

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: random(1, 999),
  isChangeFolderFile: false,
  showModalUser: false,
  keyModalUser: random(1, 999),
  formData: new FormData(),

  cause: 'Возврат на склад (товар в годном сосотоянии)',
  to_user: null,
  from_user: null,
  from_sklad: false,
  description: '',
  from_is_to: '',

  all_product: [],
  new_arr_product: [],
  getAllMaterials: computed(() => materialStore.getAllMaterials),
  allProduct: computed(() => productStore.allProduct),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('sclad', 'changeEverything', 'relocation', true)
  )
});

const save = () => {
  if (!state.to_user) return showMessage('', 'Выберите отправителя', 'w');
  if (!state.from_user && !state.from_sklad)
    return showMessage('', 'Выберите получателя', 'w');

  state.formData.append('arr_product', JSON.stringify(state.new_arr_product));
  state.formData.append('description', state.description);
  state.formData.append('to_user', state.to_user);
  state.formData.append('from_user', state.from_user);
  state.formData.append('from_sklad', `${state.from_sklad}`);
  state.formData.append('cause', state.cause);

  movingStore.fetchCreateMoving(state.formData);
};

const response_user_list = user => {
  if (state.from_is_to == 'to') state.to_user = user;
  if (state.from_is_to == 'from') state.from_user = user;
};

const returnUsers = (): Array<number> => {
  if (state.from_is_to == 'to') return [state.to_user?.id];
  if (state.from_is_to == 'from') return [state.from_user?.id];
};

const unmount = e => {
  if (!e) return 0;
  state.formData = e.formData;
};

const addDock = val => {
  val.files.forEach(f => {
    state.docFiles.push(f);
  });
  state.keyWhenModalGenerate = random(10, 999);
  state.isChangeFolderFile = true;
};

const openUserModal = from_is_to => {
  state.from_is_to = from_is_to;
  state.keyModalUser = random(1, 999);
  state.showModalUser = true;
};

const editMove = (inx, e) => {
  if (!Number(e.innerText)) return false;
  state.all_product[inx].movind_kolvo = Number(e.innerText);
  for (const product in state.new_arr_product) {
    if (state.new_arr_product[product].id == state.all_product[inx].id)
      state.new_arr_product[product].movind_kolvo = Number(e.innerText);
  }
};

const toElements = (product, e) => {
  e.classList.toggle('checkbox_block_select');
  for (const nap of state.new_arr_product) {
    if (nap.id == product.id) {
      state.new_arr_product = state.new_arr_product.filter(
        p => p.id !== product.id
      );
      return false;
    }
  }
  state.new_arr_product.push(product);
};

onMounted(async () => {
  await productStore.getAllProduct();
  state.all_product = state.allProduct;
  for (const product in state.all_product) {
    state.all_product[product].movind_kolvo = 0;
  }
});
</script>

<style scoped>
.append_file {
  margin: 20px;
  color: black;
  border: 1px solid rgba(160, 160, 160, 0.377);
  cursor: pointer;
  border-radius: 10px;
  padding: 10px;
  background: #e9e9e9;
}
.block_file {
  height: 30px;
  padding: 20px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 6px;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.header_block {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
.header_block > p:not(:last-child) {
  width: 100%;
  display: flex;
  justify-content: space-around;
  align-items: center;
}

.header_block input[type='text'] {
  width: 50%;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
}
label {
  margin: 0px;
}
.two_header * {
  margin: 4px;
}
.two_header input {
  width: 23%;
}
.two_header p {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-modal-right-menu {
  width: 50vw;
}
.left-block-modal {
  width: 50vw;
}
@keyframes width {
  from {
    width: 1vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes width-right {
  from {
    width: 0vw;
  }
  to {
    width: 50vw;
  }
}
@keyframes hidden-content {
  from {
    opacity: 0;
  }
  80% {
    opacity: 0;
  }
  90% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes width-replace {
  from {
    width: 50vw;
  }
  to {
    width: 00vw;
  }
}
@keyframes width-right-replace {
  from {
    width: 50vw;
  }
  to {
    width: 0vw;
  }
}
@keyframes hidden-content-replace {
  from {
    opacity: 1;
  }
  20% {
    opacity: 0;
  }
  to {
    opacity: 0;
  }
}
</style>
