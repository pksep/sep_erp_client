<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>
          Накладная
          {{ waybill?.name }}
        </h3>
        <div class="block header_block">
          <div>
            <span>Поставщик:</span>
            <p v-if="!sclad">
              <input
                type="text"
                :value="waybill?.provider ? waybill.provider.name : ''"
              />
            </p>
            <p v-else style="font-weight: bold">{{ typeComing }}</p>
          </div>
        </div>

        <!-- Выбранные позиции -->
        <div>
          <h3>Выбранные позиции</h3>
          <div class="table-scroll">
            <table v-if="typeComing === 'Постащики'">
              <tr>
                <th>Артикул</th>
                <th>Тип</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>Стоимость за ед., руб</th>
                <th>Сумма, руб</th>
              </tr>
              <tr v-for="prod of selected_products" :key="prod" class="td-row">
                <td>{{ prod.art }}</td>
                <td>{{ returnTypePosition(prod.type) }}</td>
                <td>{{ prod.name }}</td>
                <td class="center">
                  <span :value="prod.ez" v-text="returnEzName(prod.ez)"></span>
                </td>
                <td class="center">{{ prod.kol }}</td>
                <td class="center">{{ prod.sum }}</td>
                <td class="center">{{ prod.kol * prod.sum }}</td>
              </tr>
            </table>

            <table v-else>
              <tr>
                <th>Артикул</th>
                <th>Наименование</th>
                <th>ЕИ</th>
                <th>Кол-во</th>
                <th>План. дата прихода</th>
              </tr>
              <tr
                v-for="(prod, inx) of scladArrSelected"
                :key="prod"
                class="td-row"
              >
                <td>{{ prod.art }}</td>
                <td>{{ prod.name }}</td>
                <td class="center">шт</td>
                <td class="center">
                  <input
                    type="number"
                    @change="
                      (e) => editKol(inx, e.target.value, scladArrSelected)
                    "
                    min="1"
                    :value="prod.kol"
                  />
                </td>
                <td class="center">{{ prod.date }}</td>
              </tr>
            </table>
          </div>
          <h3>Примечание</h3>
          <textarea
            maxlength="250"
            class="textarea"
            v-model="description"
          ></textarea>
        </div>

        <div class="block" style="padding: 5px">
          <MediaSlider
            :width="'width: 93%;'"
            v-if="waybill?.documents && waybill.documents.length"
            :data="waybill.documents"
            :key="waybill.documents"
          />
        </div>

        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            v-if="
              hasRoleAcess(
                'sclad',
                'changeEverything',
                'receiptsWarehouseForSuppliersAndProduction',
                true,
              )
            "
          >
            <!-- <button class="btn-status-del" @click='delitComing'>Удалить</button> -->
            <button class="btn-status">Печать</button>
            <!-- <button class="btn-status btn-black" @click='updateComing'>Обновить приход</button> -->
          </div>
        </div>
      </div>
    </div>
    <AddFile
      :parametrs="docFiles"
      v-if="isChangeFolderFile"
      @unmount="unmount"
      :typeGetFile="'getfile'"
      :key="keyWhenModalGenerate"
    />
    <ProviderList
      :key="key_provider_modal"
      v-if="allProvider.length"
      :allProvider="allProvider"
      :getProvider="true"
      @unmount="unmount_provider"
    />
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { mapActions, mapGetters } from 'vuex';
import { showMessage } from '@/js/';
import MixModal from '@/mixins/mixmodal';
import { random, toNumber } from 'lodash';
import { returnEzName } from '@/js/edizm';
import { returnTypePosition } from '@/js/methods';
import AddFile from '@/components/FileBase/AddFile';
import MediaSlider from '@/components/FileBase/MediaSlider';
import ProviderList from '@/components/BaseProvider/ProviderModal';

export default {
  props: {
    order: {},
    waybill_id: Number,
  },
  data() {
    return {
      docFiles: [],
      keyWhenModalGenerate: random(1, 999),
      isChangeFolderFile: false,
      document: '',
      fd: null,

      waybill: null,

      key_provider_modal: random(1, 999),
      allProvider: [],
      provider: null,
      sclad: false,

      product: [],
      selected_products: [],

      scladArr: [],
      scladArrSelected: [],
      description: '',

      loader: false,
      typeComing: 'Постащики',
    };
  },
  mixins: [MixModal],
  computed: mapGetters(['hasRoleAcess']),
  components: {
    AddFile,
    ProviderList,
    MediaSlider,
  },
  methods: {
    ...mapActions([
      'fetchPushWaybillUpdate',
      'deleteComingById',
      'fetchWaybillById',
    ]),
    unmount(e) {
      if (!e) return 0;
      this.fd = e.formData;
      if (this.fd.get('document')) this.document = this.fd.get('document').name;
    },
    unmount_provider(provider) {
      if (provider && provider.product) {
        this.provider = provider;
        this.product = provider.product;
      }
    },
    returnEzName(ez) {
      return returnEzName(ez);
    },
    editVariable() {
      this.typeComing = this.waybill.type_сoming;
      this.sclad = this.typeComing == 'Постащики' ? false : true;
      this.description = this.waybill.description;
      try {
        const pars = JSON.parse(this.waybill.product);
        if (this.sclad) this.scladArrSelected = pars;
      } catch (err) {
        return this.destroyModalF();
      }
    },
    returnTypePosition(type) {
      return returnTypePosition(type)[0];
    },
    async updateComing() {
      if (!this.selected_products.length && !this.scladArrSelected.length)
        return showMessage('', 'Нельзя сохранить без выбранных позиций', 'w');
      if (!this.waybill.id)
        return showMessage(
          '',
          'Произошла ошибка - перезагрузите страницу',
          'w',
        );
      this.loader = true;

      const fd = {
        order_id: this.waybill.id,
        description: this.description,
        product_list: this.sclad
          ? this.scladArrSelected
          : this.selected_products,
        type_сoming: this.typeComing,
      };

      await this.fetchPushWaybillUpdate(fd);
      this.loader = false;
      this.$emit('unmount', null);
      this.destroyModalF();
    },
    async delitComing() {
      if (!this.waybill.id)
        return showMessage('', 'Произошла ошибка при удалении Отгрузки', 'e');
      this.loader = true;
      const res = await this.deleteComingById(this.waybill.id);
      this.loader = false;

      if (!res)
        return showMessage('', 'Произошла ошибка при удалении Отгрузки', 'e');

      showMessage('', 'Приход удален', 's');
      this.$emit('unmount', { action_type: 'del', id: this.waybill.id });
      return this.destroyModalF();
    },
    editKol(inx, val, arr) {
      const check = toNumber(val);
      if (!check) return (arr[inx].kol = 1);

      arr[inx].kol = toNumber(val);
    },
  },
  async mounted() {
    this.loader = true;
    if (!this.order && !this.waybill_id) {
      this.loader = false;
      return this.destroyModalF();
    }

    if (this.order) this.waybill = this.order;
    else if (this.waybill_id) {
      const waybill = await this.fetchWaybillById(this.waybill_id);
      this.loader = false;

      if (!waybill) this.destroyModalF();
      console.log('waybill: ', waybill);
      this.waybill = waybill;
    }
    this.loader = false;

    showMessage(
      '',
      'Обновление кол-ва при обновлении или удалении Накладной работает только с деталями.',
    );
    this.editVariable();
  },
};
</script>

<style scoped>
.table-scroll {
  height: 450px;
  overflow: auto;
}
input[type='number'] {
  width: 50px;
}
.textarea {
  margin: 10px;
  width: 48%;
  height: 120px;
}
.header_block * {
  margin-left: 5px;
}
label {
  margin: 0px;
  padding: 0px;
  user-select: none;
}
.header_block input[type='checkbox'] {
  width: max-content;
}
.btn-file {
  color: black;
  background: #d3d3d3;
  padding: 6px;
  font-weight: normal;
  font-size: 16px;
  cursor: pointer;
}
.header_block > div > p > input {
  width: 80%;
}
.header_block > div > p {
  width: 74%;
}
.header_block > div {
  display: flex;
  width: 74%;
  align-items: center;
  margin: 0px;
}
.block {
  margin-bottom: 10px;
}
table {
  width: 100%;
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
.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}
.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}
.content-modal-right-menu {
  animation: width 1s 1 ease;
  width: 50vw;
}
.left-block-modal {
  width: 50vw;
  animation: width-right 1s 1 ease;
}
.left-block-modal-hidden {
  animation: width-right-replace 1s 1 ease;
}
.content-modal-right-menu > div {
  animation: hidden-content 1s 1 ease;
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
