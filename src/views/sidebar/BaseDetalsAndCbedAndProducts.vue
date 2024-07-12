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
              @unmount_db_set_product="infoOpenModal"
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
        <YButton type="primary" @click="infoOpenModal"
          ><slot name="left-icon"><YIcon name="plusSmall" /></slot
          >Создать</YButton
        >
        <YButton type="primary"
          ><slot name="left-icon"><YIcon name="plusSmall" /></slot>Создать
          копированием</YButton
        >
        <YButton type="primary"
          ><slot name="left-icon"
            ><YIcon name="editing" viewBox="0 0 16 16" /></slot
          >Редактировать</YButton
        >
        <YButton type="primary"
          ><slot name="left-icon"
            ><YIcon name="archive" viewBox="0 0 16 16" /></slot
          >Архив</YButton
        >
      </div>
    </div>
    <!-- <ModalDetal
      :key="state.detalModalKey"
      v-if="state.parametrs_detal"
      :id="state.parametrs_detal"
    />
    <ModalCbed
      :id="state.parametrs_cbed"
      :key="state.cbedModalKey"
      v-if="state.parametrs_cbed"
    />
    <ModalProduct
      :id="state.parametrs_product"
      :key="state.productModalKey"
      v-if="state.parametrs_product"
    /> -->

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
            <li class="modal-item" @click="operationWithProduct">
              <p>
                <YIcon name="baseDetail" width="40" height="40" /><span
                  >Изделие</span
                >
              </p>
            </li>
            <li class="modal-item" @click="createCbed">
              <p>
                <YIcon
                  name="baseOfEquipmentAndInventory"
                  width="40"
                  height="40"
                /><span>Сборочную единицу</span>
              </p>
            </li>
            <li class="modal-item" @click="editDetal">
              <p>
                <YIcon name="baseDetail" width="40" height="40" /><span
                  >Деталь</span
                >
              </p>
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
// import ModalCbed from '@/components/CbEd/ModalCbed';
// import ModalDetal from '@/components/BaseDetal/ModalDetal';
// import ModalProduct from '@/components/BaseProduct/ModalProduct';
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
  selecteProduct: null,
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

  choosenButton: null
});

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const infoOpenModal = () => {
  state.modalShow = true;
};

const operationWithProduct = () => {
  switch (state.choosenButton) {
    case 'createProduct':
      createProduct();
      break;
    case 'createCbed':
      createCbed();
      break;
    case 'createDetal':
      editDetal();
      break;

    default:
      break;
  }
};

// const infoModalProduct = product => {
//   if (!product) return false;
//   state.parametrs_product = product.id;
//   state.productModalKey = random(1, 999);
// };

const setDetals = async ({ detal, e }) => {
  if (state.selectedDetal?.id === detal.id) return;
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  state.selectedDetal = res;
  detalStore.addOneSelectDetal(res);

  state.tr = eSelectSpan(state.tr, e);
};

const infoDetal = () => {
  if (!state.selectedDetal) return false;

  state.detalModalKey = random(1, 999);
  state.parametrs_detal = state.selectedDetal.id;
};

const setCbed = async ({ cbed, e }) => {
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

const setProduct = async ({ product, e }) => {
  if (state.selecteProduct?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    e.classList.remove('td-row-all');
    state.selecteProduct = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selecteProduct = res;
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr_product = eSelectSpan(state.tr_product, e);
};

const editDetal = () => {
  if (!state.selectedDetal)
    return showMessage(
      '',
      'Нужно выбрать изделие/сборочную единицу/деталь',
      'w'
    );
  state.modalShow = false;
  router.push({ path: `/detal/edit/false/${state.selectedDetal.id}` });
};

// const createCopy = () => {
//   if (!state.selectedDetal) return 0;
//   router.push({ path: `/detal/edit/true/${state.selectedDetal.id}` });
// };

const createProduct = () => {
  state.modalShow = false;
  router.push('/createproduct');
};

// const createCopyProduct = () => {
//   return showMessage('', 'Нужно выбрать изделие/сборочную единицу/деталь', 'w');
//   state.modalShow = false;
//   router.push({
//     path: `/product/edit/true/${state.selecteProduct.id}`
//   });
// };

// const editProduct = () => {
//   if (!state.selecteProduct) return 0;

//   router.push({
//     path: `/product/edit/false/${state.selecteProduct.id}`
//   });
// };

const createCbed = () => {
  state.modalShow = false;
  router.push({ path: '/cbed/create' });
};

// const createCopyCbed = () => {
//   if (!state.selectedCbEd?.id) return 0;

//   router.push({ path: `/cbed/edit/true/${state.selectedCbEd?.id}` });
// };

// const editCbEd = () => {
//   if (!state.selectedCbEd) return 0;
//   router.push({ path: `/cbed/edit/false/${state.selectedCbEd?.id}` });
// };

// const deleteDetal = async () => {
//   if (!state.selectedDetal) return 0;
//   await detalStore.deleteDetelyId(state.selectedDetal.id);
// };

// const deleteCbed = async () => {
//   if (!state.selectedCbEd) return 0;
//   await cbedStore.deleteCbedById(state.selectedCbEd.id);
// };

// const deleteProduct = async () => {
//   if (!state.selecteProduct) return 0;
//   await productStore.fetchDeleteProduct(state.selecteProduct.id);
// };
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
  p {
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

    &:not(:first-of-type) {
      color: $GREY-757D8A;
      background-color: $WHITE-F5F5F5;
    }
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
