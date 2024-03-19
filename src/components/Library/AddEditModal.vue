<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>{{ type == 'create' ? 'Создать' : 'Редактировать' }} раздел</h3>
        <div class="block">
          <p class="p_modal_name">
            <span>Наименование: </span>
            <input type="text" v-model.trim="name" />
          </p>
        </div>
        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            v-if="hasRoleAcess('issueShipments', 'changeEverything')"
          >
            <button
              class="btn-status btn-black"
              v-if="type == 'create'"
              @click="create"
            >
              Создать
            </button>
            <button class="btn-status btn-black" v-else @click="update">
              Обновить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';
import MixModal from '../../mixins/mixmodal';

export default {
  props: ['chapter', 'type'],
  mixins: [MixModal],
  computed: mapGetters(['hasRoleAcess']),
  methods: {
    ...mapActions(['createChapter', 'updateChapter']),
    create() {
      if (this.name.length < 2) return 0;
      this.createChapter(this.name);
      this.destroyModalF();
    },
    update() {
      if (this.name.length < 2 || !this.$props.chapter) return 0;

      const data = {
        id: this.chapter.id,
        name: this.name,
      };
      this.updateChapter(data);
      this.destroyModalF();
    },
  },
  mounted() {
    if (this.$props.type != 'create' && !this.$props.chapter)
      this.destroyModalF();
    if (this.$props.type != 'create') this.name = this.$props.chapter.name;
  },
};
</script>

<style scoped>
.out-btn-control {
  width: 96%;
}
</style>
