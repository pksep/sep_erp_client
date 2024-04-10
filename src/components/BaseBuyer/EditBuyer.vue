<template>
  <div>
    <h3>Редактировать покупателя</h3>
    <div class="block">
      <span>Наименование:</span>
      <input class="input_name" type="text" v-model="obj.name" />
      <span>ИНН:</span>
      <input type="text" v-model="obj.inn" />
      <span>КПП:</span>
      <input type="text" v-model="obj.cpp" />
      <label class="label" style="margin: 3px" for="attention">Выделить</label>
      <input
        style="width: 10px"
        type="checkbox"
        id="attention"
        v-model="attention"
      />
    </div>
    <div class="main_content">
      <div class="left_content">
        <div>
          <h3>Реквизиты</h3>
          <table class="recvizits">
            <tr v-for="(rek, index) in obj.rekvisit" :key="rek">
              <th>{{ rek.name }}</th>
              <td class="td-row">
                <input
                  type="text"
                  class="rek"
                  :value="rek.description"
                  @change="e => changeRek(e.target.value, index)"
                />
              </td>
            </tr>
          </table>
        </div>
        <div>
          <h3>Контакты</h3>
          <table class="recvizits">
            <tr
              class="td-row"
              v-for="(cont, index) in obj.contact"
              :key="cont"
              @click="getContact(cont, index)"
            >
              <th v-text="cont.initial"></th>
              <td v-text="cont.description"></td>
            </tr>
          </table>
          <div
            class="btn-control"
            v-if="hasRoleAcess('baseBuyer', 'changeEverything')"
          >
            <button class="btn-small" @click="delContact" v-if="contact">
              Удалить
            </button>
            <button class="btn-small" @click="editContact" v-if="contact">
              Редактировать
            </button>
            <button class="btn-small btn-add" @click="addContact">
              Добавить
            </button>
          </div>
        </div>
        <div>
          <h3>Описание / Примечание</h3>
          <textarea
            maxlength="250"
            v-model="obj.description"
            cols="30"
            rows="10"
          ></textarea>
        </div>
      </div>

      <div class="right_content">
        <div>
          <div class="slider">
            <h3>Фото и видео</h3>
            <MediaSlider
              v-if="dataMedia"
              :static="true"
              :data="dataMedia"
              :key="dataMedia.length"
              :width="'width: 30%;'"
              :width_main="'width: 97%;'"
            />
          </div>
          <h3>Документы</h3>
          <table style="width: 100%">
            <tr>
              <th>Файл</th>
            </tr>
            <tr
              class="td-row"
              v-for="doc in obj.documents"
              :key="doc"
              @click="clickDoc(doc)"
            >
              <td>{{ doc.name }}</td>
            </tr>
          </table>
          <div style="height: 50px">
            <FileLoader :typeGetFile="'getfile'" @unmount="file_unmount" />
          </div>
          <div class="btn-control" style="margin-top: 50px">
            <button class="btn-small" @click="addFileModal">
              Добавить из базы
            </button>
          </div>
        </div>
      </div>
    </div>
    <div
      class="edit-save-block block"
      v-if="hasRoleAcess('baseBuyer', 'changeEverything')"
    >
      <button class="btn-status" @click="exit">Отменить</button>
      <button class="btn-status btn-black" @click="addbuyer">Сохранить</button>
    </div>
    <AddContact
      :key="keyModal"
      @unmount="unmount"
      v-if="isShow"
      :parametrs="contact"
    />
    <OpensFile
      :parametrs="itemFiles"
      v-if="itemFiles"
      :key="keyWhenModalGenerateFileOpen"
    />
    <BaseFileModal
      v-if="showModalFile"
      :key="fileModalKey"
      :fileArrModal="obj.documents"
      @unmount="unmount_filemodal"
    />
  </div>
</template>
<script scoped>
import { showMessage } from '@/js/';
import { random, isEmpty } from 'lodash';
import OpensFile from '@/components/FileBase/OpenFile';
import { mapActions, mapGetters, mapMutations } from 'vuex';
import AddContact from '@/components/BaseProvider/AddContact';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import MediaSlider from '@/components/FileBase/MediaSlider';
import { PATH_TO_FILE_CDN } from '@/js/path.js';

export default {
  data() {
    return {
      obj: {
        id: null,
        name: '',
        inn: '',
        cpp: '',
        description: '',
        contact: [],
        rekvisit: [
          { name: 'Юр. адрес', description: '' },
          { name: 'Телефон', description: '' },
          { name: 'Сайт', description: '' },
          { name: 'Эл.почта', description: '' }
        ],
        documents: []
      },
      keyModal: random(1, 2213),
      isShow: false,
      contact: null,
      formData: null,

      itemFiles: null,
      keyWhenModalGenerateFileOpen: random(10, 999),

      attention: false,
      showModalFile: false,
      fileModalKey: random(1, 999),
      id: null,
      dataMedia: []
    };
  },
  computed: mapGetters(['getSetBuyer', 'hasRoleAcess']),
  components: { AddContact, OpensFile, BaseFileModal, MediaSlider },
  methods: {
    ...mapActions(['updateOneBuyer']),
    ...mapMutations(['delitPathNavigate']),
    unmount(data) {
      if (!data) return 0;
      if (this.contact)
        return (this.obj.contact[this.contact.index] = { ...data });
      this.obj.contact.push({ ...data });
    },
    addContact() {
      this.contact = null;
      this.keyModal = random(1, 999);
      this.isShow = true;
    },
    getContact(cont, index) {
      this.contact = { cont, index };
    },
    delContact() {
      if (!this.contact) return 0;
      this.obj.contact = this.obj.contact.filter(
        (a, index) => index != this.contact.index
      );
    },
    editContact() {
      if (!this.contact) return 0;
      this.keyModal = random(1, 999);
      this.isShow = true;
    },
    changeRek(e, inx) {
      this.obj.rekvisit.forEach((rek, index) => {
        if (index == inx) this.obj.rekvisit[index].description = e.trim();
      });
    },
    addbuyer() {
      if (this.obj.name.length < 5) return 0;

      if (!this.formData) this.formData = new FormData();

      this.formData.append('name', this.obj.name);
      const rekvisit = JSON.stringify(this.obj.rekvisit);
      this.formData.append('rekvisit', rekvisit);
      const contact = JSON.stringify(this.obj.contact);
      this.formData.append('contacts', contact);
      this.formData.append('inn', this.obj.inn);
      this.formData.append('cpp', this.obj.cpp);
      this.formData.append('description', this.obj.description);
      this.formData.append('attention', this.attention);

      this.formData.append('id', this.id);

      const files = this.obj.documents.map(file => file.id);
      this.formData.append('file_base', JSON.stringify(files));

      this.updateOneBuyer(this.formData).then(() =>
        showMessage(
          '',
          'Покупатель успешно обновлен. Перенаправление на главную страницу...',
          's'
        )
      );
      setTimeout(() => {
        this.$router.push('/basebuyer');
        this.delitPathNavigate(this.$route.path);
      }, 3000);
    },
    file_unmount(e) {
      if (!e) return 0;
      if (
        e.formData.getAll('document') &&
        e.formData.getAll('document').length
      ) {
        for (const file of e.formData.getAll('document')) {
          this.obj.documents.push(file);
          const sliderData = {
            path: file.url,
            type: file.typefile,
            name: file.name
          };
          this.dataMedia.push(sliderData);
        }
      }
      this.formData = e.formData;
    },
    clickDoc(files) {
      if (files) {
        this.itemFiles = files;
        this.keyWhenModalGenerateFileOpen = random(10, 999);
      }
    },
    setBuyer(buyer) {
      this.buyer = buyer;
      this.obj.name = buyer.name;
      this.obj.inn = buyer.inn;
      this.obj.cpp = buyer.cpp;
      this.obj.description = buyer.description;
      this.attention = buyer.attention;
      this.id = buyer.id;
      if (buyer.contacts) this.obj.contact = JSON.parse(buyer.contacts);

      if (buyer.rekvisit) this.obj.rekvisit = JSON.parse(buyer.rekvisit);

      if (buyer.documents) this.obj.documents = buyer.documents;
      this.obj.documents.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    },
    exit() {
      this.$router.push('/basebuyer');
      this.delitPathNavigate(this.$route.path);
    },
    unmount_filemodal(res) {
      if (res) this.obj.documents = res;
      this.obj.documents.forEach(file =>
        this.dataMedia.push({ ...file, path: PATH_TO_FILE_CDN + file.path })
      );
    },
    addFileModal() {
      this.fileModalKey = random(1, 999);
      this.showModalFile = true;
    }
  },
  async mounted() {
    if (isEmpty(this.getSetBuyer)) return this.$router.push('/basebuyer');

    this.setBuyer(this.getSetBuyer);
  }
};
</script>
<style scoped>
.pointer-files-to-add {
  margin: 10px;
  height: 120px;
  display: flex;
}
.pointer-files-to-add label {
  display: flex;
  align-items: center;
}
.rek {
  border: none;
  width: 95%;
}
.block {
  width: 1050px;
}
.block * {
  margin: 5px;
}
.input_name {
  width: 310px;
}
.recvizits td {
  width: 400px;
}
.recvizits th {
  width: 169px;
}
textarea {
  width: 100%;
}
.left_content {
  width: 600px;
}
.right_content {
  width: 600px;
  margin-left: 40px;
}
.main_content {
  display: flex;
  margin-bottom: 50px;
}
.material_post_table th,
td {
  width: 33%;
}
.material_post_table {
  width: 100%;
}
</style>
