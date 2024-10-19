<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          Создание Перемещение от
          {{ new Date().toLocaleString('ru-RU').split(',')[0] }}
        </h3>
        <div class="block header_block" v-if="state.hasAcess">
          <p>
            <span>Выбор отправителя:</span>
            <input
              type="text"
              :value="state.to_user ? state.to_user.login : ''"
            />
            <button class="btn-small" @click="openUserModal('to')">
              Выбрать
            </button>
          </p>
          <p>
            <span>Выбор получаеля:</span>
            <input
              type="text"
              :value="state.from_user ? state.from_user.login : ''"
            />
            <button class="btn-small" @click="openUserModal('from')">
              Выбрать
            </button>
          </p>
          <p>
            <label for="cause">Причина перемещения </label>
            <select
              id="cause"
              class="select-small btn-add"
              v-model="state.cause"
            >
              <option value="Возврат на склад (товар в годном сосотоянии)">
                Возврат на склад (товар в годном сосотоянии)
              </option>
              <option value="Износ (естественный износ или плохой товар)">
                Износ (естественный износ или плохой товар)
              </option>
              <option value="Поломка (виноват сотрудник)">
                Поломка (виноват сотрудник)
              </option>
              <option value="Брак (виноват сотрудник)">
                Брак (виноват сотрудник)
              </option>
            </select>
          </p>
        </div>

        <div>
          <table>
            <thead>
              <tr>
                <th><unicon name="check" fill="royalblue" /></th>
                <th>Категория</th>
                <th>Тип</th>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>Кол-во на перемещение</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(product, inx) of state.all_product" :key="product">
                <td
                  class="center_block checkbox_parent"
                  style="border: none; border-bottom: 1px solid #e4e4e4ce"
                >
                  <p
                    class="checkbox_block"
                    @click="e => toElements(product, e.target)"
                  ></p>
                </td>
                <td>Продукция</td>
                <td>П</td>
                <td>{{ product.articl }}</td>
                <td>{{ product.name }}</td>
                <td class="center">шт</td>
                <td class="center">{{ product.quantity }}</td>
                <td
                  contenteditable="true"
                  @keyup="e => editMove(inx, e.target)"
                >
                  {{ product.movind_kolvo }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h3>Причина перемещения</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="state.description"
          ></textarea>
        </div>

        <div class="block block_file">
          <input
            type="file"
            id="file"
            hidden
            @change="e => addDock(e.target)"
          />
          <label for="file" class="btn-small append_file"
            >Прикрепить файл</label
          >
          <span v-if="state.formData.get('document')">{{
            state.formData.get('document').name
          }}</span>
        </div>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <div>
              <button
                class="btn-status"
                @click="
                  () => {
                    destroyModalF();
                  }
                "
              >
                Отменить</button
              ><button
                v-if="state.hasAcess"
                class="btn-status btn-black"
                @click="save"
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
      :typeGetFile="'getfile'"
      :key="state.keyWhenModalGenerate"
    />
    <ModalUsersList
      v-if="state.showModalUser"
      :key="state.keyModalUser"
      :get_one="true"
      @unmount="response_user_list"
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
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import ModalUsersList from '@/components/Users/ModalListUser';

import { useModal } from '@/extensions/use-modal';
import { reactive, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useMaterialStore } from '@/stores/material';
import { useProductStore } from '@/stores/product';
import { useMovingStore } from '@/stores/moving';

const productStore = useProductStore();
const movingStore = useMovingStore();
const materialStore = useMaterialStore();

const emits = defineEmits(['unmount']);
const authStore = useAuthStore();
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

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
  state.showModalUser = true;
  state.keyModalUser = random(1, 999);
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
