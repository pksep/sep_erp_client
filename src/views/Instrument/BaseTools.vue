<template>
  <h3>База инструмента и оснастки</h3>

  <div class="main_content">
    <div class="body_table">
      <TableInstrumentList />

      <div
        class="btn-control btn-control-tools-w"
        style="margin-top: 10px"
        v-if="state.hasAcess"
      >
        <button
          class="btn-small btn-add"
          @click="$router.push({ path: '/instrument/add/create/' })"
        >
          Создать
        </button>
        <button class="btn-small btn-add" @click="addCopy">
          Создать копированием
        </button>
        <button class="btn-small" @click="edit">Редактировать</button>
      </div>
      <div class="btn-control btn-control-tools-w" v-if="state.hasAcess">
        <button class="btn-small" @click="banned">В архив</button>
      </div>
    </div>
    <Loader v-if="state.loader" />
  </div>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useInstrumentStore } from '@/stores/instrument';
import { useAuthStore } from '@/stores/auth';
import TableInstrumentList from '@/components/Instrument/TableInstrumentList';
const router = useRouter();

const instrumentStore = useInstrumentStore();
const authStore = useAuthStore();
const state = reactive({
  itemFiles: null,
  showFile: false,
  showProviders: false,
  span: null,
  loader: false,

  getOneNameInstrument: computed(() => instrumentStore.getOneNameInstrument),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseTools', 'changeEverything')
  )
});

const edit = () => {
  if (!state.getOneNameInstrument) return 0;
  router.push({
    path: `/instrument/edit/false/${state.getOneNameInstrument.id}`
  });
};

const addCopy = () => {
  if (!state.getOneNameInstrument) return 0;
  router.push({
    path: `/instrument/edit/true/${state.getOneNameInstrument.id}`
  });
};

const banned = async () => {
  if (!state.getOneNameInstrument) return 0;
  await instrumentStore.banNameInstrument(state.getOneNameInstrument.id);
};
</script>

<style scoped>
.title_span {
  font-weight: bold;
  font-size: 13px;
  color: #009fff;
}

.main_content {
  width: 1600px;
  display: flex;
  flex-direction: row;
}

.body_table {
  width: 1150px;
  display: flex;
  flex-direction: column;
}

.right_info_block {
  margin-top: 40px;
  width: 450px;
}

.btn-control-tools-w {
  width: 1100px;
}
</style>
