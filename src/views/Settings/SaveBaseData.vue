<template>
  <div data-testid="SaveBaseData-main-container">
    <h3 data-testid="SaveBaseData-title">
      16. Сохранение баз данных, настроек, истории действий
    </h3>
    <div class="main_db">
      <div class="db_date_block">
        <span class="span_db" data-testid="SaveBaseData-db-count">
          Список резервных копий: {{ state.getDB.length }} копий.
        </span>
        <div class="scroll-table">
          <table class="" data-testid="SaveBaseData-db-table">
            <thead>
              <tr class="fixed_table_10">
                <th>№</th>
                <th>Дата и Время</th>
                <th>Полное название</th>
                <th>Размер</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(db, inx) of state.getDB"
                :key="db"
                class="td-row"
                data-testid="SaveBaseData-db-row"
                @click="e => setDB(db, (e.target as HTMLElement).parentElement)"
              >
                <td class="center">{{ inx + 1 }}</td>
                <td>{{ dateToFormat(db.date) }}</td>
                <td>{{ db.name }}</td>
                <td class="center">{{ (db.size / 1000000).toFixed(2) }}МБ</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="block_db">
        <span class="span_db">Действия:</span>
        <div class="block block_db">
          <br />
          <button
            class="btn blues"
            data-testid="SaveBaseData-generate-db-button"
            @click="pushNewDB"
          >
            Генерировать новую копию сейчас
          </button>

          <div
            class="card g4"
            data-testid="SaveBaseData-selected-db-details"
            v-if="state.select_db"
          >
            <div>
              <img
                class="img-to-card"
                data-testid="SaveBaseData-db-photo"
                src="@/assets/img/db_photo.webp"
                alt="db"
              />
              <span class="date-span-db" data-testid="SaveBaseData-db-date">
                {{ new Date(state.select_db.date).toLocaleString('ru-RU') }}
              </span>
            </div>

            <div>
              <label
                for="is_update_db"
                data-testid="SaveBaseData-update-db-label"
                class="is_update_db_span"
              >
                <span>Актуализировать базы</span>
                <input
                  data-testid="SaveBaseData-update-db-checkbox"
                  v-model="state.isUpdateDb"
                  id="is_update_db"
                  type="checkbox"
                />
              </label>
              <div data-testid="SaveBaseData-load-db-button" @click="loadDb">
                Запустить
              </div>
              <div
                class="delete"
                data-testid="SaveBaseData-delete-db-button"
                @click="dropDB"
              >
                Уничтожить
              </div>
            </div>
            <unicon
              class="icons_import"
              data-testid="SaveBaseData-import-db-button"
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
        <input
          type="number"
          data-testid="SaveBaseData-inaction-input"
          min="1"
          v-model="state.inaction"
        />
        <br />
        <button
          v-if="state.hasAcess"
          class="btn blues"
          data-testid="SaveBaseData-save-inaction-button"
          @click="saveInaction"
        >
          Сохранить
        </button>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="SaveBaseData-loader" />
  </div>
</template>

<script setup lang="ts">
import { showMessage } from '@/utils/';
import { eSelectSpan, dateToFormat } from '@sep-erp-server/zod-shared';
import PATH_TO_SERVER from '@/utils/path';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';

const settingsStore = useSettingsStore();
const authStore = useAuthStore();
const state = reactive({
  select_db: null,
  loader: false,
  inaction: 0,
  isUpdateDb: true,

  tr: null,

  getDB: computed(() => settingsStore.getDB),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'backup', true)
  )
});

const downloadDB = async () => {
  if (!state.select_db)
    return showMessage('', 'Резервная копия не выбрана', 's');
  window.open(
    `${PATH_TO_SERVER}api/settings/db/download/${state.select_db.name}`
  );
};

const fetchAllDump = async () => {
  state.loader = true;
  await settingsStore.fetchDB();
  state.loader = false;
};

const pushNewDB = async () => {
  state.loader = true;
  const res = await settingsStore.fetchAddDB();
  if (res) showMessage('', 'Резервная копия успешно сгенерированна', 's');
  else showMessage('', 'Произошла ошибка на сервере', 'e');

  await fetchAllDump();
  state.loader = false;
};

const setDB = (db, e) => {
  state.select_db = db;
  state.tr = eSelectSpan(state.tr, e);
};

const loadDb = async () => {
  if (!state.select_db) return false;
  state.loader = true;
  await settingsStore.fetchLoadDb(state.select_db.name, state.isUpdateDb);
  state.loader = false;

  showMessage('', 'Резервная копия успешно загружена', 's');
};

const dropDB = async () => {
  if (!state.select_db) return false;

  state.loader = true;
  const res = await settingsStore.fetchDropDB(state.select_db.name);
  state.loader = false;

  if (res) showMessage('', 'Резервная копия успешно удалена', 's');
  state.select_db = null;
};

const saveInaction = async () => {
  const res = await settingsStore.fetchChangeInaction(state.inaction);
  if (res) showMessage('', 'Часы бездействия успешно обновлены', 's');
  else showMessage('', 'Произошла ошибка при обновлении часов', 'e');
};

onMounted(async () => {
  state.loader = true;
  const res = await settingsStore.fetchInactionHors();
  if (res) state.inaction = res.inaction;
  await fetchAllDump();
  state.loader = false;
});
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

.is_update_db_span {
  display: flex;
  color: black;
  align-items: center;
  font-size: 15px;
}
</style>
