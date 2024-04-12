<template>
  <div>
    <h3>16. Сохранение баз данных, настроек, истории действий</h3>
    <div class="main_db">
      <div class="db_date_block">
        <span class="span_db"
          >Список резервных копий: {{ getDB.length }} копий.</span
        >
        <div class="scroll-table">
          <table class="">
            <tr class="fixed_table_10">
              <th>№</th>
              <th>Дата и Время</th>
              <th>Полное название</th>
              <th>Размер</th>
            </tr>
            <tr
              v-for="(db, inx) of getDB"
              :key="db"
              class="td-row"
              @click="e => setDB(db, e.target.parentElement)"
            >
              <td class="center">{{ inx + 1 }}</td>
              <td>{{ db.date }}</td>
              <td>{{ db.name }}</td>
              <td class="center">{{ db.size }}</td>
            </tr>
          </table>
        </div>
      </div>

      <div class="block_db">
        <span class="span_db">Действия:</span>
        <div class="block block_db">
          <br />
          <button class="btn blues" @click="pushNewDB">
            Генерировать новую копию сейчас
          </button>

          <div class="card g4" v-if="select_db">
            <div>
              <img
                class="img-to-card"
                src="@/assets/img/db_photo.webp"
                alt="db"
              />
              <span class="date-span-db">
                {{ select_db.date }}
              </span>
            </div>
            <div>
              <div>Запустить</div>
              <div class="delete" @click="dropDB">Уничтожить</div>
            </div>
            <unicon
              class="icons_import"
              name="import"
              fill="black"
              width="25"
              @click="downloadDB()"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="main_db">
      <div class="block timing">
        <span class="span_db">Бездействие пользователя макс.мин: </span>
        <input type="number" min="1" v-model="inaction" />
        <br />
        <button v-if="hasAcess" class="btn blues" @click="saveInaction">
          Сохранить
        </button>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>

<script>
import { showMessage } from '@/js/';
import { eSelectSpan } from '@/js/methods';
import { mapGetters, mapActions } from 'vuex';
import { PATH_TO_FILE_CDN } from '@/js/path.js';

export default {
  data() {
    return {
      select_db: null,
      loader: false,

      inaction: 0,

      tr: null
    };
  },
  computed: {
    ...mapGetters(['getDB', 'hasRoleAcess']),
    hasAcess() {
      return this.hasRoleAcess('settings', 'changeEverything', 'backup', true);
    }
  },
  methods: {
    ...mapActions([
      'fetchDB',
      'fetchAddDB',
      'fetchDropDB',
      'fetchInactionHors',
      'fetchChangeInaction'
    ]),

    downloadDB() {
      if (!this.select_db)
        return showMessage('', 'Резервная копия не выбрана', 's');
      window.open(`${PATH_TO_FILE_CDN}db/${this.select_db.name}`);
    },
    fetchAllDump() {
      this.fetchDB().then(() => (this.loader = false));
    },
    async pushNewDB() {
      this.loader = true;
      const res = await this.fetchAddDB();
      if (res) showMessage('', 'Резервная копия успешно сгенерированна', 's');
      else showMessage('', 'Произошла ошибка на сервере', 'e');

      this.fetchAllDump();
    },
    setDB(db, e) {
      this.select_db = db;
      this.tr = eSelectSpan(this.tr, e);
    },
    async dropDB() {
      if (!this.select_db) return false;

      const res = await this.fetchDropDB(this.select_db.name);
      if (res) showMessage('', 'Резервная копия успешно удалена', 's');
      this.select_db = null;
    },
    async saveInaction() {
      const res = await this.fetchChangeInaction(this.inaction);
      if (res) showMessage('', 'Часы бездействия успешно обновлены', 's');
      else showMessage('', 'Произошла ошибка при обновлении часов', 'e');
    }
  },
  async mounted() {
    this.loader = true;
    const res = await this.fetchInactionHors();
    if (res) this.inaction = res.inaction;
    this.fetchAllDump();
  }
};
</script>

<style scoped>
.delete:hover {
  background: rgba(172, 74, 74, 0.596);
}
.main_db {
  display: flex;
}
input[type='number'] {
  width: 60px;
}
.scroll-table {
  width: fit-content;
  height: 500px;
}
table {
  width: 100%;
}
tr {
  height: 20px;
}

#db_save {
  margin-top: 20px;
  border: 1px solid #d3d3d3;
}
.span_db {
  font-weight: bold;
  font-size: 16px;
  width: 100%;
}
.block,
.block_db {
  width: 400px;
}
.block_db {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: fit-content;
  margin-top: 25px;
}
.block_db > .span_db {
  margin-bottom: 5px;
}

.img-to-card {
  height: 90px;
  width: 70px;
}
.card {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  width: max-content;
  border-radius: 10px;
  padding: 40px;
  margin: 20px;
  cursor: pointer;
  user-select: none;
  box-shadow: 1px 1px 8px 1px #d3d3d3;
  background: linear-gradient(90deg, #00c9ff 0%, #92fe9d 100%);
}
.card > div {
  display: flex;
  flex-direction: column;
  padding: 10px;
}
.card > div div {
  margin: 5px;
  width: 100px;
  border-radius: 39px;
  padding: 10px;
  font-size: 16px;
  font-weight: bold;
}
.date-span-db {
  margin-top: 5px;
  font-size: small;
}
.card > div:first-child {
  display: flex;
  justify-content: center;
  align-items: center;
}
.db_date_block {
  margin-top: 25px;
  padding-right: 25px;
  height: fit-content;
}
.g1 > div div {
  box-shadow: 5px -1px 5px -2px #00c9ff;
}
.g1 > div div:hover {
  box-shadow: 5px -1px 15px -2px #00c9ff;
}
.g4 {
  /* background: linear-gradient(90deg, #efd5ff 0%, #515ada 100%); */
  background: linear-gradient(159deg, #efd5ff -30%, #515ada 66%);
}
.g4 > div div {
  box-shadow: 5px -1px 5px -2px #515ada;
}
.g4 > div div:hover {
  box-shadow: 5px -1px 15px -2px #515ada;
}
.g4 > .unicon {
  padding: 5px;
  margin: 0px;
  height: 20px;
  border-radius: 25px;
}
.g4 > .unicon:hover {
  box-shadow: 5px -1px 15px -2px #2b34ad;
}
.timing {
  margin-top: 20px;
}
</style>
