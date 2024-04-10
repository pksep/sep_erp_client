<template>
  <div>
    <h3>12. Роли пользователей</h3>
    <div class="header_block">
      <div>
        <span class="span-role">Роль: </span>
        <select
          name="sel"
          v-model="select_model"
          @change="e => select_model_change(e.target.value)"
          class="role-select"
        >
          <option value="Выбрать роль" disabled>Выбрать роль</option>
          <option v-for="role in allRoles" :key="role" :value="role.id">
            {{ role.description }}
          </option>
        </select>
      </div>

      <div>
        <button class="btn-add btn" @click="update" v-if="selectRole">
          Обновить
          <unicon name="history" fill="black" width="22" />
        </button>
      </div>
    </div>
    <div class="cont-role-user" v-if="selectRole">
      <div v-for="(item, inx) of Object.keys(arrRolesArea)" :key="inx">
        <h3>{{ arrRolesArea[item]?.title }}</h3>
      </div>
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import { showMessage } from '@/js/';
import { mapActions, mapGetters } from 'vuex';

export default {
  data() {
    return {
      select_model: 'Выбрать роль',
      selectRole: null,
      allChange: true,

      loader: false,
      assetsList: [],

      arrRolesArea: {
        default: {
          title: 'Доступные разделы',
          children: []
        },
        productAssets: {
          title: 'Продукция НПО Автомотив',
          children: []
        },
        cbedAssets: {
          title: 'База Сборочных Едениц',
          children: []
        },
        detalAssets: {
          title: 'База Деталей',
          children: []
        },
        materialAssets: {
          title: 'База Материалов',
          children: []
        },
        equipmentAssets: {
          title: 'База Оборудования',
          children: []
        },
        instrumentAssets: {
          title: 'База Инструмента',
          children: []
        },
        providerAssets: {
          title: 'База Поставщиков',
          children: []
        },
        buyerAssets: {
          title: 'База Покупателей',
          children: []
        },
        basefileAssets: {
          title: 'База Файлов',
          children: []
        },
        userWorkingAssets: {
          title: '',
          children: []
        },
        costPriceAssets: {
          title: '',
          children: []
        },
        usersListAssets: {
          title: 'Сотрудники',
          children: []
        },
        techProcessAssets: {
          title: '',
          children: []
        },
        settingsAssets: {
          title: 'Настройки',
          children: []
        }
      }
    };
  },
  components: {
    // Checkbox
  },
  computed: mapGetters(['allRoles', 'getRoleAccesses']),
  methods: {
    ...mapActions(['fetchRoles', 'fetchUpdateAccessesRole']),
    select_model_change(e) {
      for (const role of this.allRoles) {
        if (role.id == e) {
          const assets = JSON.parse(role.accesses);
          this.selectRole = { ...role, assets };

          console.log(assets);

          this.allChange = true;
          Object.keys(this.selectRole.accesses).forEach(e => {
            if (this.selectRole.accesses[e] == false) this.allChange = false;

            if (typeof assets[e] === 'boolean')
              this.arrRolesArea.default.children.push(assets[e]);
            else if (typeof assets[e] === 'object') {
              if (this.arrRolesArea[e]) {
                this.arrRolesArea[e]?.children.push(assets[e]);
              }
            }
          });
        }
      }
    },
    update() {
      if (!this.selectRole) return 0;

      this.fetchUpdateAccessesRole(
        JSON.stringify({
          id: this.selectRole.id,
          accesses: this.selectRole.accesses
        })
      ).then(res => {
        res
          ? showMessage(
              '',
              'Доступы обновлены, перезагрузите страницу чтобы изменения вступили в силу.',
              's'
            )
          : showMessage('', 'Неудалось обновить доступы для роли.', 'e');
      });
    },
    allRasdel() {
      if (!this.selectRole) return 0;

      Object.keys(this.selectRole.accesses).forEach(e => {
        if (
          this.selectRole.accesses[e] == true ||
          this.selectRole.accesses[e] == false
        ) {
          this.selectRole.accesses[e] = this.allChange;
        }
      });
    }
  },
  async mounted() {
    this.loader = true;
    await this.fetchRoles();
    this.loader = false;
  }
};
</script>

<style scoped>
.span-role {
  font-size: 17px;
  font-weight: bold;
}
.role-select {
  text-align: center;
  padding: 5px;
  width: auto;
  border-radius: 5px;
  border: 1px solid #d3d3d3;
}
.cont-role-user > div {
  margin: 10px;
  width: 300px;
}
.cont-role-user {
  width: 90%;
  display: flex;
  flex-wrap: wrap;
  padding: 20px;
  justify-content: space-between;
}
.btn-add {
  margin-left: 100px;
  display: flex;
  justify-content: center;
  align-content: center;
  align-items: center;
  width: fit-content;
  padding-left: 20px;
  padding-right: 20px;
  margin-top: 0px;
}
.btn-add * {
  margin-left: 10px;
}
.header_block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 700px;
}
</style>
