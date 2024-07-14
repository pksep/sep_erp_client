<template>
  <div>
    <h3 class="title-base">База изделий, сборок и деталей</h3>
    <div class="filter-buttons">
      <YButton type="secondary">Сортировать по отметке</YButton>
      <YButton type="secondary">Сортировать по дате создания</YButton>
      <YButton type="secondary">Показать мои</YButton>
      <YButton type="secondary">Сбросить</YButton>
    </div>
    <div class="main">
      <div class="main_table_control">
        <div>
          <div class="table-wrapper-yui-kit">
            <TableProductNew
              :width="'517px'"
              @unmount_set_product="setProduct"
              @unmount_db_set_product="infoModalProduct"
            />
          </div>
        </div>
        <div>
          <div class="table-wrapper-yui-kit">
            <TableCbedNew
              :width="'517px'"
              @unmount_set_cbed="setCbed"
              @unmount_db_set_cbed="infoModalCbed"
              :listCbed="state.oneProductListCbed"
            />
          </div>
        </div>
        <div class="table-wrapper-yui-kit">
          <TableDetalNew
            :width="'517px'"
            @unmount_set_detal="setDetals"
            @unmount_db_set_detal="infoDetal"
            :listDetal="state.oneProductListDetal"
          />
        </div>
      </div>
      <div class="control-buttons">
        <YButton type="primary" @click="infoOpenModal" id="createElement"
          ><slot name="left-icon"><YIcon name="plusSmall" /></slot
          >Создать</YButton
        >
        <YButton
          type="primary"
          :disabled="!isButtonDisabled"
          @click="infoOpenModal"
          id="copyElement"
          ><slot name="left-icon"><YIcon name="plusSmall" /></slot>Создать
          копированием</YButton
        >
        <YButton
          type="primary"
          :disabled="!isButtonDisabled"
          @click="infoOpenModal"
          id="editElement"
          ><slot name="left-icon"
            ><YIcon name="editing" viewBox="0 0 16 16" /></slot
          >Редактировать</YButton
        >
        <YButton
          type="primary"
          :disabled="!isButtonDisabled"
          @click="infoOpenModal"
          id="removeElement"
          ><slot name="left-icon"
            ><YIcon name="archive" viewBox="0 0 16 16" /></slot
          >Архив</YButton
        >
      </div>
    </div>

    <!-- <InfoModal :key="state.modalKey" v-if="state.parametrs" /> -->
    <Modal
      v-if="state.modalShow"
      @showModal="
        value => {
          state.modalShow = value;
        }
      "
      ><template v-slot:modal-body>
        <div class="modal-content">
          <ul class="modal modal-list">
            <li class="modal-item">
              <a @click="operationWithProduct" id="product-link">
                <YIcon name="baseDetail" width="40" height="40" /><span
                  >Изделие</span
                >
              </a>
            </li>
            <li class="modal-item">
              <a @click="operationWithProduct" id="cbed-link">
                <YIcon name="baseOfAssemblyUnits" width="40" height="40" /><span
                  >Сборочную единицу</span
                >
              </a>
            </li>
            <li class="modal-item">
              <a @click="operationWithProduct" id="detal-link">
                <YIcon name="baseDetail" width="40" height="40" /><span
                  >Деталь</span
                >
              </a>
            </li>
          </ul>
        </div>
      </template>
    </Modal>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { eSelectSpan } from '@/js/methods';
import Modal from '@/UI/Modal';
import { showMessage } from '@/js/';
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';
import TableCbedNew from '@/components/CbEd/TableCbedNew.vue';
import TableDetalNew from '@/components/BaseDetal/TableDetalNew.vue';
import TableProductNew from '@/components/BaseProduct/TableProductNew';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import { ModuleInclude } from '@/lib/enum';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const authStore = useAuthStore();
const router = useRouter();

const state = reactive({
  selectedCbEd: null,
  selectedProduct: null,
  tr_cb: null,
  tr_product: null,
  selectedDetal: null,
  tr: null,

  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  parametrs_detal: null,
  parametrs_product: null,
  modalShow: false,
  productModalKey: random(1, 999),
  modalKey: reactive(1, 999),
  productOperation: [],
  cbedOperation: [],
  detalOperation: [],
  oneProductListCbed: [],
  oneProductListDetal: [],
  loader: false,

  getAuth: computed(() => authStore.getAuth),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),

  choosenElement: {},
  nameOfOperation: ''
});

// проверяет должна ли быть кнопка выключена
const isButtonDisabled = computed(
  () =>
    state.selectedCbEd != null ||
    state.selectedProduct != null ||
    state.selectedDetal != null
);

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const infoOpenModal = (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  if (target.id) {
    state.nameOfOperation = target.id;
  } else {
    console.log('Элемент не имеет атрибута id');
  }
  state.modalShow = true;
};

// Проверяет из какой таблицы был выбран элемент, затем проверяет какая операция должна произойти и выполняет соответсвующую функцию
const operationWithProduct = (e: MouseEvent) => {
  const targetElement = e.target as HTMLElement;

  if (state.choosenElement.type == 'type-product') {
    if (state.nameOfOperation === 'createElement') createProduct();
    if (state.choosenElement.element) {
      state.selectedProduct = state.choosenElement.element;

      if (targetElement.id == 'product-link') {
        switch (state.nameOfOperation) {
          case 'copyElement':
            createCopyProduct(state.selectedProduct);
            break;
          case 'editElement':
            editProduct(state.selectedProduct);
            break;
          case 'removeElement':
            deleteProduct(state.selectedProduct);
            break;
          default:
            break;
        }
      } else {
        return showMessage('', 'Выбрано изделие', 'w');
      }
    }
  }
  if (state.choosenElement.type == 'type-cbed') {
    if (state.nameOfOperation === 'createElement') createCbed();
    if (state.choosenElement.element) {
      state.selectedCbEd = state.choosenElement.element;

      if (targetElement.id == 'cbed-link') {
        switch (state.nameOfOperation) {
          case 'copyElement':
            createCopyCbed(state.selectedCbEd);
            break;
          case 'editElement':
            editCbed(state.selectedCbed);
            break;
          case 'removeElement':
            deleteCbed(state.selectedCbed);
            break;
          default:
            break;
        }
      } else {
        return showMessage('', 'Выбрана сборочная единица', 'w');
      }

      state.selectedCbEd = null;
    }
  }
  if (state.choosenElement.type == 'type-detal') {
    if (state.nameOfOperation === 'createElement') createDetal();
    if (state.choosenElement.element) {
      state.selectedDetal = state.choosenElement.element;

      if (targetElement.id == 'detal-link') {
        switch (state.nameOfOperation) {
          case 'copyElement':
            createCopyDetal(state.selectedDetal);
            break;
          case 'editElement':
            editDetal(state.selectedDetal);
            break;
          case 'removeElement':
            deleteDetal(state.selectedDetal);
            break;
          default:
            break;
        }
      } else {
        return showMessage('', 'Выбрана деталь', 'w');
      }
      state.selectedDetal = null;
    }
  }

  state.choosenElement = {};
};

// const infoModalProduct = product => {
//   if (!product) return false;
//   state.parametrs_product = product.id;
//   state.productModalKey = random(1, 999);
// };

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

// ВЫБОР ЭЛЕМЕНТА ИЗ ТАБЛИЦЫ

// Устанавливает изделие при выборе из таблицы
const setProduct = async ({ product, e }) => {
  state.choosenElement.type = e.parentElement.id;
  state.choosenElement.element = product;

  if (state.selectedProduct?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    e.classList.remove('td-row-all');
    state.selectedProduct = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selectedProduct = res;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr_product = eSelectSpan(state.tr_product, e);
};

// Устанавливает выбранную сборочную единицу
const setCbed = async ({ cbed, e }) => {
  state.choosenElement.type = e.parentElement.id;
  state.choosenElement.element = cbed;

  if (state.selectedCbEd && state.selectedCbEd.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('td-row-all');
    state.oneProductListDetal = [];
    return (state.selectedCbEd = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;

  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  state.selectedCbEd = res;
  cbedStore.setOneCbed(res);

  state.tr_cb = eSelectSpan(state.tr_cb, e);
};

// Устанавливает выбранную из таблицы деталь
const setDetals = async ({ detal, e }) => {
  if (state.selectedDetal?.id === detal.id) return;
  state.choosenElement = { type: e.parentElement.id, element: detal };
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  state.selectedDetal = res;
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e);
};

// СОЗДАТЬ ЭЛЕМЕНТ ( изделие, сборочную единицу, деталь)

// Перенаправляет на страницу "Создать Изделие"
const createProduct = () => {
  state.modalShow = false;
  router.push('/createproduct');
};

// Перенаправляет на страницу "Создать сборочную единицу"
const createCbed = () => {
  state.modalShow = false;
  router.push({ path: '/cbed/create' });
};

// Перенаправляет на страницу "Создать деталь"
const createDetal = () => {
  state.modalShow = false;
  router.push('/detal/add');
};

// СОЗДАТЬ С КОПИРОВАНИЕМ

// Перенаправляет на страницу, с редактированием скопированным изделием
const createCopyProduct = () => {
  if (!state.selectedProduct?.id)
    return showMessage('', 'Нужно выбрать изделие', 'w');
  state.modalShow = false;
  router.push({
    path: `/product/edit/true/${state.selectedProduct.id}`
  });
};

// Перенаправляет на страницу, с редактированием скопированной сборочной единицей
const createCopyCbed = () => {
  if (!state.selectedCbEd?.id)
    return showMessage('', 'Нужно выбрать сборочную единицу', 'w');

  router.push({ path: `/cbed/edit/true/${state.selectedCbEd?.id}` });
};

// Перенаправляет на страницу, с редактированием скопированной деталью
const createCopyDetal = () => {
  if (!state.selectedDetal) return showMessage('', 'Нужно выбрать деталь', 'w');
  state.modalShow = false;
  router.push({ path: `/detal/edit/true/${state.selectedDetal.id}` });
};

// РЕДАКТИРОВАНИЕ

// Перенаправляет на страницу "Редактировать изделие"
const editProduct = () => {
  if (!state.selectedProduct) return 0;

  router.push({
    path: `/product/edit/false/${state.selectedProduct.id}`
  });
};

// Перенаправляет на страницу "Редактировать сборочную единицу"
const editCbed = () => {
  if (!state.selectedCbEd) return 0;
  router.push({ path: `/cbed/edit/false/${state.selectedCbEd?.id}` });
};

// Перенаправляет на страницу "Редактировать деталь"
const editDetal = () => {
  if (!state.selectedDetal) return 0;
  state.modalShow = false;
  router.push({ path: `/detal/edit/false/${state.selectedDetal.id}` });
};

// ПЕРЕНОС В АРХИВ ( УДАЛЕНИЕ )

// Устанавливает бан для выбранного изделия
const deleteProduct = async () => {
  if (!state.selectedProduct)
    return showMessage('', 'Нужно выбрать изделие', 'w');
  state.modalShow = false;
  await productStore.fetchDeleteProduct(state.selectedProduct.id);
};

// Устанавливает бан для выбранной сборочной единицы
const deleteCbed = async () => {
  if (!state.selectedCbEd)
    return showMessage('', 'Нужно выбрать сборочную единицу', 'w');
  state.modalShow = false;
  await cbedStore.deleteCbedById(state.selectedCbEd.id);
};

// Устанавливает бан для выбранной детали
const deleteDetal = async () => {
  if (!state.selectedDetal) return showMessage('', 'Нужно выбрать деталь', 'w');
  state.modalShow = false;
  await detalStore.deleteDetelyId(state.selectedDetal.id);
};
</script>

<style lang="scss" scoped>
.modal-content {
  padding: 64px 41px;
  background-color: $BLUE-F2F7FF;
  border-radius: 15px;
}

.modal-list {
  display: flex;
  list-style: none;
  margin: 0;
  gap: 20px;
  color: $BLUE-77A6FF;

  span {
    color: $GREY-282828;
  }
}

.modal-item {
  a {
    display: flex;
    align-items: center;
    gap: 9px;
    background-color: $WHITE;
    padding: 10px;
    cursor: pointer;
    box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
    border: 1px solid $TRANSPARENT;
    border-radius: 15px;
    width: 162px;
    min-height: 135px;
    text-align: center;
    justify-content: center;
    color: $BLUE-77A6FF;

    &:hover,
    &:active,
    &:focus {
      border: 1px solid $BLUE-9CBEFF;
    }

    svg {
      flex-shrink: 0;
    }
  }
}

.control-buttons {
  display: flex;
  gap: 20px;
  padding: 10px;
  justify-content: flex-end;
  align-items: center;

  button {
    padding: 10px;
    height: 40px;
    font-size: 14px;
  }
}

.title-base {
  margin-bottom: 15px;
  margin-top: 4px;
}

.filter-buttons {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;

  button {
    background-color: $WHITE;
    min-height: 40px;
    padding: 5px 13px;
    border-radius: 10px;
    font-size: 14px;
    line-height: 17px;
    font-family: $PRIMARY-FONT;

    &:last-of-type {
      background-color: $GREY-E6E6E6;
      color: $GREY-757D8A;
    }
  }
}

.main {
  width: fit-content;
}

td {
  height: 10px;
}

.scroll-table {
  height: 700px;
}

.btn-control {
  flex-direction: column;
  align-items: flex-end;
}

.btn-control button {
  margin: 2px;
}

table {
  font-size: 14px;
}

.main_table_control {
  display: flex;
  gap: 10px;
}
</style>
