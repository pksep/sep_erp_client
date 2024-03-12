<template>
  <div class="main-dive">
    <h3>6. Операции технологического процесса</h3>
    <div class="cont">
      <div class="cont scroll-table scrolls-type-490">
        <table class="type-table" v-if="!loader">
          <tr>
            <th rowspan="2" scope="rowgroup">№</th>
            <th rowspan="2" scope="rowgroup">Наименование операции</th>
            <th colspan="3" scope="colgroup">
              Учет выработки сотрудником в нормо-часах
            </th>
            <th colspan="4" scope="colgroup">Прочие параметры</th>
          </tr>
          <tr>
            <th>Подготовительное</th>
            <th>Вспомогательное</th>
            <th>Основное</th>
            <th>С ЧПУ</th>
            <th>Резка круга / профиля</th>
            <th>Листовая резка</th>
            <th width="400px">Ответственные лица</th>
          </tr>
          <tr
            class="td-row"
            v-for="(operation, inx) in operations"
            :key="operation"
            @click="(e) => selectedF(operation, e.target.parentElement)"
          >
            <td>{{ inx + 1 }}</td>
            <td>
              <input
                type="text"
                class="name_input"
                :value="operation.name"
                style="font-size: 16px"
                @change="(e) => (operations[inx].name = e.target.value)"
              />
            </td>
            <td class="checkeds">
              <input
                type="checkbox"
                :value="operation.preTime"
                :checked="operation.preTime"
                @change="operations[inx].preTime = !operations[inx].preTime"
              />
            </td>
            <td class="checkeds">
              <input
                type="checkbox"
                :value="operation.helperTime"
                :checked="operation.helperTime"
                @change="
                  operations[inx].helperTime = !operations[inx].helperTime
                "
              />
            </td>
            <td class="checkeds">
              <input
                type="checkbox"
                :value="operation.mainTime"
                :checked="operation.mainTime"
                @change="operations[inx].mainTime = !operations[inx].mainTime"
              />
            </td>
            <td class="checkeds">
              <input
                type="checkbox"
                :value="operation.cpu"
                :checked="operation.cpu"
                @change="operations[inx].cpu = !operations[inx].cpu"
              />
            </td>
            <td class="checkeds">
              <input
                type="radio"
                name="square"
                :value="operation.square"
                :checked="operation.square"
                @change="operations[inx].square = !operations[inx].square"
              />
            </td>
            <td class="checkeds">
              <input
                type="radio"
                name="list"
                :value="operation.list"
                :checked="operation.list"
                @change="operations[inx].list = !operations[inx].list"
              />
            </td>
            <td class="tooltip">
              <multiselect
                :key="operation.id"
                v-model="operation.users"
                :options="optionsUsers"
                mode="multiple"
                :close-on-select="false"
              ></multiselect>
              <p class="tooltiptext">
                {{ returnUsersLogin(operation.users) }}
              </p>
            </td>
          </tr>
        </table>
      </div>
      <div class="btn-control">
        <button
          class="btn-small btn-add"
          @click="addOperation"
          v-if="
            (getRoleAccesses.accesses.settings.childrens.operations
              .changeEverything ||
              getRoleAccesses.accesses.settings.childrens.operations
                .changeYour) &&
            !isCreate
          "
        >
          Добавить
        </button>
        <button
          class="btn-small btn-add"
          @click="saveOperation"
          v-if="
            (getRoleAccesses.accesses.settings.childrens.operations
              .changeEverything ||
              getRoleAccesses.accesses.settings.childrens.operations
                .changeYour) &&
            isCreate
          "
        >
          Создать
        </button>
        <button
          class="btn-small"
          ref="edit"
          @click="editTO"
          v-if="
            getRoleAccesses.accesses.settings.childrens.operations
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.operations.changeYour
          "
        >
          Редактировать
        </button>
        <button
          class="btn-small"
          @click="deleteTO"
          v-if="
            getRoleAccesses.accesses.settings.childrens.operations
              .changeEverything ||
            getRoleAccesses.accesses.settings.childrens.operations.changeYour
          "
        >
          Удалить
        </button>
      </div>
    </div>
  </div>
  <Loader v-if="loader" />
</template>
<script>
import { eSelectSpan } from '@/js/methods';
import { mapActions, mapGetters } from 'vuex';

export default {
  data() {
    return {
      operations: [],
      isCreate: false,

      selected: null,
      span: null,
      loader: false,

      optionsUsers: [],
    };
  },
  computed: mapGetters(['getTypeOperations', 'getRoleAccesses', 'getUsers']),
  watch: {
    value(newVal) {
      console.log(newVal);
    },
  },
  methods: {
    ...mapActions([
      'createTypeOperation',
      'getAllTypeOperations',
      'deleteTypeOperation',
      'updateTypeOperation',
      'getAllUsers',
    ]),
    addOperation() {
      this.operations.push({
        name: '',
        preTime: false,
        helperTime: false,
        mainTime: false,
        cpu: false,
        square: false,
        list: false,
      });
      this.isCreate = true;
    },
    saveOperation() {
      if (this.operations[this.operations.length - 1].name.length < 2) return 0;
      this.createTypeOperation(this.operations[this.operations.length - 1]);
      this.operations.splice(this.operations.length - 1, 1);
      this.isCreate = false;
    },
    selectedF(to, e) {
      this.selected = to;

      this.span = eSelectSpan(this.span, e);
      if (this.selected.id) {
        this.$refs.edit.classList.add('btn-add');
        this.$refs.edit.innerText =
          ' Редактировать операцию ' + this.selected.name;
      }
    },
    returnUsersLogin(users) {
      let str = '\n';
      if (!users?.length) return str;
      users.forEach((el) => {
        for (const item of this.optionsUsers) {
          if (el == item.value) str += `\n\t${item.label}, `;
        }
      });
      return str;
    },
    deleteTO() {
      if (!this.selected) return 0;

      this.deleteTypeOperation(this.selected.id);
      this.operations = this.operations.filter(
        (op) => op.id != this.selected.id,
      );
    },
    editTO() {
      if (!this.selected && !this.selected.id) return 0;

      this.updateTypeOperation(this.selected);
      this.$refs.edit.classList.remove('btn-add');
      this.$refs.edit.innerText = ' Редактировать';
    },
  },
  async mounted() {
    this.loader = true;
    await this.getAllTypeOperations();
    await this.getAllUsers({ light: true, checked_caсhе: false });
    if (this.getTypeOperations) this.operations = this.getTypeOperations;

    for (const el of this.operations) {
      el.users = el.users.map((user) => user.id);
    }

    this.getUsers.forEach((element) => {
      this.optionsUsers.push({
        value: element.id,
        label: `${element.tabel + ' ' + element.login + ' ' + element.role.description}`,
      });
    });

    this.loader = false;
  },
};
</script>

<style scoped>
input {
  width: 22px;
  height: 22px;
}
.checkeds {
  text-align: center;
}
.name_input {
  width: 96%;
}

.tooltiptext {
  top: 60px;
}
</style>
