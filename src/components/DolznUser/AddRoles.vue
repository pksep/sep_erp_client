<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>{{ titleapp }} должности</h3>
        <p class="right-menu-p">
          <span>Наименование: </span
          ><input
            type="text"
            v-model.trim="inputs"
            placeholder="Пример: Слесарь"
          />
        </p>
        <p class="right-menu-p">
          <span>Сокращение (EN): </span
          ><input
            type="text"
            v-model.trim="inputs_short"
            placeholder="Пример: (SLESAR)"
          />
        </p>
        <div
          class="container__out-btn-control"
          v-if="
            hasRoleAcess(
              'settings',
              'changeEverything',
              'positionEmployees',
              true,
            )
          "
        >
          <div class="btn-control out-btn-control">
            <button class="btn-status btn-black" @click="addEditRole">
              Сохранить
            </button>
            <button class="btn-status" @click="destroyModalF">Отменить</button>
          </div>
        </div>
      </div>
    </div>

    {{ parametrs.userId }}
  </div>
</template>
<script>
import { mapGetters } from 'vuex';
import MixModal from '../../mixins/mixmodal';

export default {
  props: ['parametrs'],
  data() {
    return {
      inputs: '',
      inputs_short: '',
      titleapp: 'Добавление',
    };
  },
  computed: mapGetters(['hasRoleAcess']),
  mixins: [MixModal],
  methods: {
    addEditRole() {
      if (this.inputs.length > 3 && this.inputs_short.length > 1) {
        if (this.parametrs.type == 'create') {
          this.$emit('unmount', {
            type: 'create',
            dolzn: this.inputs,
            short_dolzn: this.inputs_short.toUpperCase(),
            userId: this.parametrs.userId,
          });
        } else if (this.parametrs.type == 'edit') {
          this.$emit('unmount', {
            type: 'edit',
            id: this.parametrs.id,
            dolzn: this.inputs,
            short_dolzn: this.inputs_short.toUpperCase(),
            userId: this.parametrs.userId,
          });
        }
        this.destroyModalF();
      } else {
        this.$emit('unmount', {
          type: 'error',
          message: 'Слишком короткое наименование',
        });
      }
    },
  },
  mounted() {
    if (this.parametrs.type == 'create') return 0;

    this.titleapp = 'Редактирование';
    this.inputs = this.parametrs.description;
    this.inputs_short = this.parametrs.value;
  },
};
</script>

<style scoped>
.right-menu-p > input {
  width: 70%;
}
</style>
