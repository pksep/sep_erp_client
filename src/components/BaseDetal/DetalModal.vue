<template>
  <div class="right-menu-modal informat">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="right_info_block" v-if="!isEmptyF(getOneSelectDetal())">
          <h3>Краткая Информация о детали</h3>
          <div class="block">
            <p class="name_parg">
              <strong class="title_span">Наименование: </strong
              ><span npo-copy npo-copy-content>{{
                getOneSelectDetal().name
              }}</span>
            </p> 
            <p class="name_parg">
              <strong class="title_span">Артикул: </strong
              ><span npo-copy-content npo-copy>{{
                getOneSelectDetal().articl
              }}</span>
            </p>
            <MediaSlider
              :width="'width: 93%;'"
              v-if="
                getOneSelectDetal().documents &&
                getOneSelectDetal().documents.length
              "
              :data="getOneSelectDetal().documents"
              :key="getOneSelectDetal().documents"
            />
            <div class="btn-control">
              <button
                style="width: 98%"
                v-if="getOneSelectDetal()"
                @click="
                  $router.push({
                    path: `/detal/edit/false/${getOneSelectDetal()?.id}`,
                  })
                "
                class="btn bold"
              >
                Полная информация
              </button>
              <unicon
                name="share-alt"
                fill="gray"
                class="link_img"
                style="width: 50px; margin-top: 15px"
                @click="open3dGNodes"
              />
            </div>
            <div>
              <h3>Характеристики</h3>
              <p>
                <span>Масса(кг):</span>
                <span class="bold">{{
                  getOneSelectDetal().characteristic[0].znach
                }}</span>
              </p>
              <p>
                <span>Материал:</span>
                <span class="bold">{{ mat_zag ? mat_zag.name : '' }}</span>
              </p>
              <p>
                <span>Масса заготовки(кг):</span>
                <span class="bold">{{ getCharacteristics.mass }}</span>
              </p>
              <p>
                <span>Характеристики заготовки:</span>
                <TableZag
                  :characteristics="getCharacteristics"
                />
              </p>
              <p>
                <span>Норма времени изготовления общая(н.ч.):</span>
                <span class="bold">{{ generateTime }}</span>
              </p>
            </div>
            <TableDocument
              :title="'Документы'"
              :documents="getOneSelectDetal().documents"
              :key="getOneSelectDetal().id"
            />
            <h3 class="link_h3" @click="showTechProcess" v-if="techProcess">
              Технологический процес
              <span style="font-size: 12px">
                ({{
                  techProcess && techProcess?.operations
                    ? techProcess.operations.length
                    : '0'
                }}
                операции)</span
              >
            </h3>
            <h3 v-else class="link_h3" @click="createTechProcess">
              Добавить технологический процесс
            </h3>
            <div>
              <h3>Описание / Примечание</h3>
              <textarea
                maxlength="250"
                style="width: 90%; height: 120px"
                :value="getOneSelectDetal().description"
              ></textarea>
            </div>
            <h3 class="link_h3" @click="showModalNode">Принадлежность</h3>
            <NodeParent
              v-if="getOneSelectDetal() && show_node_modal"
              :izd="getOneSelectDetal()"
              :key="key_node_modal"
              :no_show_det="'true'"
              :css="'full'"
              :type_izd="'detal'"
              :title="' '"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  <TechProcess
    v-if="techProcessIsShow"
    :key="techProcessKey"
    :type_open="type_open_techprocess"
    :izd="getOneSelectDetal()"
    :izd_type="'detal'"
    :documents="getOneSelectDetal().documents"
    @unmount="unmount_tech_process"
    :techProcessID="techProcess?.id"
  />
  <D3Nodes :key="d3_key" :id_object="id" :type_object="'detal'" v-if="d3_key" />
  <Loader v-if="loader" />
</template>
<script>
import { isEmpty, random } from 'lodash';
import MixModal from '@/mixins/mixmodal';
import D3Nodes from '@/components/D3Nodes';
import TechProcess from './TechProcessModal';
import NodeParent from '@/components/Materials/TableNode';
import { mapGetters, mapMutations, mapActions } from 'vuex';
import TableZag from '@/components/Metalloworking/TableZag';
import MediaSlider from '@/components/FileBase/MediaSlider';
import TableDocument from '@/components/FileBase/TableDocument';

export default {
  props: {
    id: Number,
  },
  data() {
    return {
      inputs: '',
      itemFiles: null,
      showProviders: false,
      keyProvidersModal: random(1, 999),
      keyWhenModalGenerateFileOpen: random(1, 999),
      mat_zag: null,
      generateTime: null,

      show_node_modal: false,
      key_node_modal: random(1, 999),

      techProcessIsShow: false,
      techProcessKey: random(10, 999),
      techProcess: null,
      type_open_techprocess: 'edit',
      loader: false,

      materialList: [],
      listPokDet: [],
      listDetal: [],
      listCbed: [],

      d3_key: null,
    };
  },
  computed: {
    ...mapGetters(['getOneSelectDetal']),
    getCharacteristics() {
      return this.getOneSelectDetal().workpiece_characterization;
    },
  },
  mixins: [MixModal],
  components: {
    TableDocument,
    MediaSlider,
    TechProcess,
    NodeParent,
    TableZag,
    D3Nodes,
  },
  methods: {
    ...mapActions(['getOneDetal', 'getOneDetalTechProcess']),
    ...mapMutations(['addOneSelectDetal']),
    createTechProcess() {
      this.techProcessIsShow = true;
      this.techProcessKey = random(1, 999);
      this.type_open_techprocess = 'create';
    },
    showModalNode() {
      this.show_node_modal = !this.show_node_modal;
      this.key_node_modal = random(1, 999);
    },
    setDocs(dc) {
      this.itemFiles = dc;
      this.keyWhenModalGenerateFileOpen = random(10, 999);
    },
    isEmptyF(obj) {
      return isEmpty(obj);
    },
    open3dGNodes() {
      this.d3_key = random(1, 999);
    },
    async unmount_tech_process(tp) {
      if (!tp?.id) return false;
      await this.setDetal(this.$props.id);
      this.type_open_techprocess = null;
      if (tp && tp.id) {
        this.techProcessID = tp.id;
        this.techProcess = tp;
        this.techProcess.operations = tp.opers;
      }

      if (!tp.id || !tp.opers.length) return false;
      tp.opers.forEach((op) => {
        this.generateTime =
          Number(op.preTime) + Number(op.helperTime) + Number(op.mainTime);
      });
    },
    showTechProcess() {
      this.techProcessIsShow = true;
      this.techProcessKey = random(1, 999);
    },
    async setDetal(_id) {
      const getDetal = await this.getOneDetal(_id);
      if (isEmpty(getDetal)) return this.destroyModalF(); 
      this.addOneSelectDetal(getDetal);

      this.loader = false;
    }
  },
  async mounted() {
    if (!this.id) return this.destroyModalF();
    await this.setDetal(this.id);

    this.getOneSelectDetal().materials.forEach((element) => {
      if (element.id == this.getOneSelectDetal().mat_zag)
        this.mat_zag = element;
    });
    const prs = JSON.parse(this.getOneSelectDetal().parametrs);
    this.generateTime =
      Number(prs.preTime.znach) +
      Number(prs.helperTime.znach) +
      Number(prs.mainTime.znach);

    this.loader = true;

    const { techProcesses } = await this.getOneDetalTechProcess(this.$props.id);
    if (techProcesses) this.techProcess = techProcesses;

    this.loader = false;
  },
};
</script>

<style scoped>
.informat {
  z-index: 10;
}
.right-menu-p > input {
  width: 70%;
}
.input_znach {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  flex-direction: column;
}
.input_znach p {
  display: flex;
  justify-content: space-between;
  margin-right: 5px;
  margin-left: 5px;
  margin: 0;
  width: 100%;
}
.select-small {
  font-size: 14px;
  padding: 5px;
  font-weight: bolder;
}
.block p * {
  margin-left: 10px;
}
.block p {
  display: flex;
  justify-content: flex-start;
}
.block p input {
  width: 76%;
}
.select-small {
  width: 100%;
  height: 100%;
  margin: 0;
  border: none;
}
.p-types {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.p-types span:first-child {
  font-weight: bold;
}
table {
  user-select: none;
}
</style>
