<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount', 'closed')"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Отметка о выполнении</h3>
        <div class="head_block" v-if="!update">
          <div class="first_b">
            <p>
              <span>{{ type_izd == 'cb' ? 'СБ:' : 'Д' }} </span>
              <span style="font-weight: bold; margin-left: 10px">{{
                obj_name
              }}</span>
            </p>
            <p class="flex_p">
              <span>Дата отметки: </span>
              <span>{{
                new Date().toLocaleString('ru-RU').split(',')[0]
              }}</span>
            </p>
          </div>
          <p>
            <span>Операция: </span>
            <span class="small_hide">{{ obj_before }} ></span>
            <span style="font-weight: bold">{{ obj_curent }} ></span>
            <span class="small_hide">{{ obj_after }}</span>
          </p>
          <p>
            <span>Выполнено: </span>
            <span style="font-weight: bold"
              >{{ obj_kolvo_create_in_operation }} из {{ obj_kolvo_all }}</span
            >
          </p>
        </div>

        <h3>Поля для заполнения</h3>
        <div>
          <p class="flex_p">
            <span style="font-weight: bold">Дата исполнения:</span>
            <DatePicterCustom
              :ket="date"
              @unmount="change_date_picter"
              :dateStart="date"
              :classs="'select_big'"
            />
          </p>
          <p>
            <span style="font-weight: bold">Исполнитель:</span>
            <select class="sle" v-model="user_id">
              <option
                v-for="user in user_optaions"
                :class="user?.used ? 'select_user' : ''"
                :key="user"
                :value="user.id"
              >
                {{ user.login }}
              </option>
            </select>
          </p>
          <p>
            <span style="font-weight: bold"
              >Количество выполненных
              {{ type_izd == 'det' ? 'деталей' : 'сборочных едениц' }}:</span
            >
            <input
              type="number"
              :min="min_det"
              :max="obj_max_det"
              v-model="kol"
            />
          </p>
          <p>
            <span style="font-weight: bold">Брак: </span>
            <span style="font-weight: bold">
              <input type="checkbox" v-model="brak" />
            </span>
          </p>
        </div>

        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="description"></textarea>

        <div class="container__out-btn-control">
          <div class="btn-control out-btn-control">
            <button class="btn-status" @click="historyActions" v-if="update">
              История изменений
            </button>
            <button class="btn-status btn-black" @click="save" v-if="!update">
              Сохранить Отметку
            </button>
            <button class="btn-status btn-black" @click="fethUpdate" v-else>
              Обновить Отметку
            </button>
            <button class="btn-status btn-black" @click="deleteMark">
              В архив
            </button>
          </div>
        </div>
      </div>
    </div>
    <Loader v-if="loader" />
    <HistoryActions
      v-if="action_modal_key"
      :key="action_modal_key"
      :type="'mark'"
      :object_id="mark_id"
      :name="`Отпетка об выполнении от ${date}`"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import { showMessage } from '@/js';
import MixModal from '@/mixins/mixmodal';
import { mapActions, mapGetters } from 'vuex';
import DatePicterCustom from '@/UI/DatePicter';
import HistoryActions from '@/components/HistoryAction';
import { afterAndBeforeOperation, returnKolvoCreate } from '@/js/operation';

export default {
  props: [
    'parametrs',
    'type_izd',
    'mark_id',
    'update',
    'kolvoToCreate',
    'kolvoCreated',
  ],
  data() {
    return {
      loader: false,

      obj_name: null,
      obj_max_det: 1,
      obj_before: '',
      obj_curent: '',
      obj_after: '',
      obj_kolvo_create_in_operation: 0,
      obj_kolvo_all: 0,
      min_det: 1,
      assemble_id: null,
      metaloworking_id: null,

      description: '',
      user_id: 1,
      kol: 1,
      brak: false,
      date: new Date().toLocaleDateString('ru-RU'),
      operation_id: null,
      user_optaions: [],

      action_modal_key: null,
    };
  },
  computed: mapGetters(['getUsers', 'getTypeOperations']),
  components: { DatePicterCustom, HistoryActions },
  mixins: [MixModal],
  methods: {
    ...mapActions([
      'getAllUsers',
      'getAllTypeOperations',
      'fetchCreateMarks',
      'fetchOneMark',
      'fetchUpdateMarks',
      'fetchBanMarks',
    ]),
    change_date_picter(date) {
      this.date = date;
    },
    historyActions() {
      this.action_modal_key = random(1, 999);
    },
    async save() {
      if (!this.min_det) return showMessage('', 'Вы выполнили все', 'w');
      if (this.obj_max_det < this.kol)
        return showMessage(
          '',
          `Вы указали слишком большое кол-во выполненных\n 
						Максимальное кол-во выполненных не может быть более: ${this.obj_max_det}`,
          'w',
        );

      const data = {
        kol: this.kol,
        brak: this.brak,
        date_build: this.date,
        user_id: this.user_id,
        oper_id: this.operation_id,
        assemble_id: this.assemble_id,
        description: this.description,
        metaloworking_id: this.metaloworking_id,
      };

      const res = await this.fetchCreateMarks(data);
      this.$emit('unmount', res);
      this.destroyModalF();
    },
    async deleteMark() {
      if (!this.$props.mark_id) return showMessage('', 'Произошла ошибка', 'e');
      this.loader = true;
      await this.fetchBanMarks(this.$props.mark_id);
      this.loader = false;
      if (!res)
        return showMessage('', 'Не получилось перенести отметку в архив', 'e');
      showMessage('', 'Отметка успешно отправлена в архив', 's');
      this.$emit('unmount', res);
      return this.destroyModalF();
    },
    async fethUpdate() {
      if (!this.$props.mark_id) return showMessage('', 'Произошла ошибка', 'e');

      this.loader = true;
      const res = await this.fetchUpdateMarks({
        id: this.$props.mark_id,
        kol: this.kol,
        date_build: this.date,
        description: this.description,
        user_id: this.user_id,
        brak: this.brak,
      });
      this.loader = false;
      if (!res) return showMessage('', 'Не получилось обновить отметку', 'e');
      showMessage('', 'Отметка успешно обновлена', 's');
      this.$emit('unmount', res);
      return this.destroyModalF();
    },
    showOperationStep(obj) {
      this.obj_curent = `${obj.name}. ${obj.full_name}`;
      const res = afterAndBeforeOperation(obj.tech_process, obj.operation_id);
      if (res) {
        if (res.before)
          if (res.before.id != obj.name)
            this.obj_before = `${res.before.name}. ${res.before.full_name}`;
        if (res.after)
          if (res.after.id != obj.operation_id)
            this.obj_after = `${res.after.name}. ${res.after.full_name}`;
      }
    },
    updateVarilables(mark) {
      this.date = mark.date_build;
      this.kol = mark.kol;
      this.description = mark.description;
      this.user_id = mark.user_id;
      this.obj_max_det = 999999999;
      this.brak = mark.brak;

      this.user_optaions = this.getUsers;
    },
  },
  async mounted() {
    this.loader = true;
    await this.getAllUsers({ light: true, checked_caсhе: false });

    if (this.$props.update) {
      if (!this.$props.mark_id) return this.destroyModalF();
      const mark = await this.fetchOneMark(this.$props.mark_id);
      this.loader = false;
      return this.updateVarilables(mark);
    }

    await this.getAllTypeOperations();

    if (this.$props.parametrs) {
      const izd = this.$props.parametrs;

      // Сортируем пользователей по отношению к операции
      for (const item of this.getTypeOperations) {
        if (item.id == izd.tOperationId) {
          const responsibleUsers = [];
          const otherUsers = [];
          for (const user of item.users) {
            responsibleUsers.push({ used: true, ...user });
          }

          for (const user of this.getUsers) {
            let find = false;
            for (const userRes of responsibleUsers) {
              if (userRes.id == user.id) find = true;
            }
            if (!find) otherUsers.push(user);
          }

          this.user_optaions = responsibleUsers.concat(otherUsers);
          break;
        }
      }

      this.kolvo_create = izd.kolvo_create;
      this.kolvo_shipments = izd.kolvo_shipments;

      if (this.$props.type_izd == 'cb') {
        this.obj_name = izd.cbed.name;
        this.assemble_id = izd.id;
      } else {
        this.obj_name = izd.detal.name;
        this.metaloworking_id = izd.id;
      }

      //   if (izd.kolvo_create > returnKolvoCreate(izd)) {
      //     this.obj_max_det = izd.kolvo_shipments - izd.kolvo_create;
      //     this.obj_kolvo_create_in_operation = izd.kolvo_create;
      //   } else {
      //     this.obj_max_det = izd.kolvo_shipments - returnKolvoCreate(izd);
      //     this.obj_kolvo_create_in_operation = returnKolvoCreate(izd);
      //   }

      this.obj_max_det = this.$props.kolvoToCreate || 0;
      this.obj_kolvo_create_in_operation = this.$props.kolvoCreated || 0;

      this.obj_kolvo_all = izd.kolvo_shipments;
      this.operation_id = izd.operation_id;
      this.showOperationStep(izd);

      if (this.obj_max_det <= 0) this.min_det = 0;
    }
    this.loader = false;
  },
};
</script>

<style scoped>
textarea {
  height: 130px;
  width: 99%;
}

.head_block {
  display: flex;
  background: #c1c1c1c0;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
  border-radius: 3px;
}
.first_b {
  display: flex;
  justify-content: space-around;
}
.first_b > p {
  width: 50%;
}
.out-btn-control {
  position: fixed;
  bottom: 10px;
  width: 28%;
}
input[type='number'] {
  width: 30px;
}
input[type='text'] {
  width: 100px;
}
input {
  margin-left: 10px;
}
select {
  width: 148px;
}
.flex_p {
  display: flex;
  align-items: center;
}
input {
  font-size: 23px;
}
.picter {
  margin-left: 10px;
}
.small_hide {
  opacity: 0.6;
  font-weight: small;
  font-size: 13px;
}
input[type='number'] {
  width: 100px;
}
</style>
