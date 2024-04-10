<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="returmFileSelectList"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div class="nav-base-file-page">
          <div class="left-div-bfp">
            <h3>База файлов</h3>

            <FileWindow
              @getFilesToClick="getFilesToClick"
              @dbPushFile="dbPushFile"
            />

            <div
              class="btn-control wh_100p"
              v-if="hasRoleAcess('baseFile', 'changeEverything')"
            >
              <button class="btn-small btn-add" @click="addFile">
                Выбрать
              </button>
            </div>

            <!-- File List -->
            <div class="table_select" v-if="modalArrFiles.length > 0">
              <table>
                <tr>
                  <th>Выбранное</th>
                  <th>Действие</th>
                </tr>
                <tr v-for="file of modalArrFiles" :key="file">
                  <td>{{ file.name }}</td>
                  <td class="delete_span" @click="delFile(file.id)">удалить</td>
                </tr>
              </table>
            </div>
            <div class="container__out-btn-control">
              <div
                class="btn-control out-btn-control"
                v-if="hasRoleAcess('baseFile', 'changeEverything')"
              >
                <button
                  class="btn-status btn-black"
                  style="height: 0px"
                  @click="returmFileSelectList"
                  v-if="modalArrFiles"
                >
                  Добавить выбранное
                </button>
              </div>
            </div>
          </div>
        </div>
        <OpensFile
          :parametrs="itemFiles"
          v-if="WhenModalGenerateFileOpenShow"
          @unmount="unmount"
          :key="keyWhenModalGenerateFileOpen"
        />
      </div>
    </div>
  </div>
</template>

<script>
import { random } from 'lodash';
import { mapActions, mapGetters } from 'vuex';
import MixModal from '@/mixins/mixmodal';
import OpensFile from '@/components/FileBase/OpenFile';
import FileWindow from '@/components/FileBase/FileWindow';

export default {
  props: ['fileArrModal', 'search'],
  data() {
    return {
      itemFiles: null,

      keyWhenModalGenerate: random(10, 99),
      keyWhenModalGenerateFileOpen: random(10, 99),
      WhenModalGenerateFileOpenShow: false,

      modalArrFiles: []
    };
  },
  computed: mapGetters(['hasRoleAcess']),
  mixins: [MixModal],
  components: { OpensFile, FileWindow },
  methods: {
    ...mapActions(['fetchFileById']),
    getFilesToClick(file) {
      this.itemFiles = file;
    },
    addFile() {
      if (!this.itemFiles) return false;

      let change = true;
      for (const file of this.modalArrFiles) {
        if (file.id == this.itemFiles.id) change = false;
      }
      if (change) this.modalArrFiles.push(this.itemFiles);
    },
    delFile(id) {
      this.modalArrFiles = this.modalArrFiles.filter(file => file.id != id);
    },
    dbPushFile(file) {
      if (this.itemFiles) {
        this.keyWhenModalGenerateFileOpen = random(5, 99);
        this.WhenModalGenerateFileOpenShow = true;
      } else {
        this.fetchFileById(file.id).then(res => {
          this.itemFiles = res;
          this.keyWhenModalGenerateFileOpen = random(5, 99);
          this.WhenModalGenerateFileOpenShow = true;
        });
      }
    },
    returmFileSelectList() {
      console.log(this.modalArrFiles, 'array');
      this.$emit('unmount', this.modalArrFiles);
      this.destroyModalF();
    }
  },
  async mounted() {
    if (this.$props.fileArrModal) this.modalArrFiles = this.$props.fileArrModal;
  }
};
</script>

<style scoped>
.delete_span {
  padding-top: 2px;
}

.table_select {
  margin-bottom: 100px;
}
table {
  max-width: 97%;
}

.out-btn-control {
  width: 48%;
  margin-top: 20px;
}

.table-base-detal {
  float: left;
  width: 400px;
}

.table-base-detal tr {
  height: 65px;
}

.scroll-table {
  height: 600px;
}

.tb-title {
  height: 50px;
  text-align: center;
}

.btn-control {
  margin-top: 20px;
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
}

.content-modal-right-menu-hidden {
  animation: width-replace 1s 1 ease;
}

.content-modal-right-menu-hidden > div {
  animation: hidden-content-replace 1s 1 ease;
}

.content-modal-right-menu {
  animation: width 1s 1 ease;
  height: 100vh;
  width: 50%;
}

.left-block-modal {
  width: 50%;
  height: 10000px;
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
    width: 1%;
  }

  to {
    width: 50%;
  }
}

@keyframes width-right {
  from {
    width: 0%;
  }

  to {
    width: 50%;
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
    width: 30vw;
  }

  to {
    width: 00vw;
  }
}

@keyframes width-right-replace {
  from {
    width: 70vw;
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
