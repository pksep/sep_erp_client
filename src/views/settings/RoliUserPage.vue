<template>
  <div>
    <h3>12. Роли пользователей</h3>
    <div class="header_block">
      <div>
        <span class="span-role">Роль: </span>

        <select
          name="sel"
          v-model="select_model"
          @change="(e) => select_model_change(e.target.value)"
          class="role-select"
        >
          <option
            v-for="(role, index) in allRoles"
            :key="role"
            :value="role.id"
          >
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
      <div
        class="cont-role-user__item"
        v-for="(item, inx) of Object.keys(selectRole.accesses)"
        :key="inx"
      >
        <h3 class="cont-role-user__item-title">
          {{ selectRole.accesses[item]?.title }}
        </h3>
        <div class="cont-role-user__item-block">
          <div class="cont-role-user__item-subblock">
            <p>Читать</p>

            <CustomCheckBox
              :defaultValue="selectRole.accesses[item]?.read"
              :changeValue="updateAccess"
              accessType="read"
              :item="item"
            />
          </div>
          <div class="cont-role-user__item-subblock">
            <p>Изменять все</p>

            <CustomCheckBox
              :defaultValue="selectRole.accesses[item]?.changeEverything"
              :changeValue="updateAccess"
              accessType="changeEverything"
              :item="item"
            />
          </div>
        </div>

        <div
          class="cont-role-user cont-role-user-child"
          v-if="selectRole.accesses[item]?.childrens"
        >
          <div
            class="cont-role-user__item-children"
            v-for="(childrenItem, inx) of Object.keys(
              selectRole.accesses[item]?.childrens,
            )"
            :key="inx"
          >
            <h3 class="cont-role-user__item-title">
              {{ selectRole.accesses[item].childrens[childrenItem].title }}
            </h3>
            <div class="cont-role-user__item-block">
              <div class="cont-role-user__item-subblock">
                <p>Читать</p>
                <CustomCheckBox
                  :defaultValue="
                    selectRole.accesses[item].childrens[childrenItem]?.read
                  "
                  :changeValue="updateAccess"
                  accessType="read"
                  :item="item"
                  :childrenItem="childrenItem"
                />
              </div>
              <div class="cont-role-user__item-subblock">
                <p>Изменять все</p>
                <CustomCheckBox
                  :defaultValue="
                    selectRole.accesses[item].childrens[childrenItem]
                      .changeEverything
                  "
                  :changeValue="updateAccess"
                  accessType="changeEverything"
                  :item="item"
                  :childrenItem="childrenItem"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <Loader v-if="loader" />
  </div>
</template>
<script>
import { showMessage } from '@/js/';
import { mapActions, mapGetters } from 'vuex';
import CustomCheckBox from '@/UI/Checkbox.vue';

export default {
  data() {
    return {
      select_model: null,
      selectRole: null,
      allChange: true,

      loader: false,
      assetsList: [],

      arrRolesArea: {
        default: {
          title: 'Доступные разделы',
          childrens: [],
        },
        productAssets: {
          title: 'Продукция НПО Автомотив',
          childrens: [],
        },
        cbedAssets: {
          title: 'База Сборочных Едениц',
          childrens: [],
        },
        detalAssets: {
          title: 'База Деталей',
          childrens: [],
        },
        materialAssets: {
          title: 'База Материалов',
          childrens: [],
        },
        equipmentAssets: {
          title: 'База Оборудования',
          childrens: [],
        },
        instrumentAssets: {
          title: 'База Инструмента',
          childrens: [],
        },
        providerAssets: {
          title: 'База Поставщиков',
          childrens: [],
        },
        buyerAssets: {
          title: 'База Покупателей',
          childrens: [],
        },
        basefileAssets: {
          title: 'База Файлов',
          childrens: [],
        },
        userWorkingAssets: {
          title: 'Задачи на отгрузку',
          childrens: [],
        },
        costPriceAssets: {
          title: 'Склад',
          childrens: [],
        },
        usersListAssets: {
          title: 'Сотрудники',
          childrens: [],
        },
        techProcessAssets: {
          title: '',
          childrens: [],
        },
        settingsAssets: {
          title: 'Настройки',
          childrens: [],
        },
      },
    };
  },
  components: {
    CustomCheckBox,
  },
  computed: mapGetters(['allRoles']),
  methods: {
    ...mapActions(['fetchRoles', 'fetchUpdateAccessesRole']),
    updateAccess(accessType, item, newValue, childrenItem = null) {
      if (childrenItem !== null) {
        this.selectRole.accesses[item].childrens[childrenItem][accessType] =
          newValue;
      } else {
        this.selectRole.accesses[item][accessType] = newValue;
      }
    },

    select_model_change(e) {
      for (const role of this.allRoles) {
        if (role.id == e) {
          const assets = role.accesses;
          this.selectRole = { ...role, assets };
          this.allChange = true;
          Object.keys(this.selectRole.accesses).forEach((e) => {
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
          accesses: this.selectRole.accesses,
        }),
      ).then((res) => {
        res
          ? showMessage(
              '',
              'Доступы обновлены, перезагрузите страницу чтобы изменения вступили в силу.',
              's',
            )
          : showMessage('', 'Неудалось обновить доступы для роли.', 'e');
      });
    },
    allRasdel() {
      if (!this.selectRole) return 0;

      Object.keys(this.selectRole.accesses).forEach((e) => {
        if (
          this.selectRole.accesses[e] == true ||
          this.selectRole.accesses[e] == false
        ) {
          this.selectRole.accesses[e] = this.allChange;
        }
      });
    },
  },
  async mounted() {
    this.loader = true;
    await this.fetchRoles();
    this.select_model_change(this.allRoles[0].id);
    this.select_model = this.allRoles[0].id;
    this.loader = false;
  },
};
</script>

<style scoped>
.cont-role-user__item-title {
  width: 300px;
}

.cont-role-user-child {
  margin: 15px 10px;
  border-radius: 4px;
  border: 1px solid #4e4e4e;
}

.cont-role-user__item-block {
  display: flex;
  align-items: flex-end;
  gap: 15px;
}

.cont-role-user__item-subblock {
  position: relative;
}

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

.cont-role-user__item {
  margin: 10px;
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
