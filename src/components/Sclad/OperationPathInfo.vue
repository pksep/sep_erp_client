<template>
  <div v-if="operation_list.length">
    <h3>Детали операций</h3>
    <table class="table-end">
      <tr class="fixed_table">
        <th>№</th>
        <th>Операции</th>
        <th>Норма времени на 1 шт.,час</th>
        <th>Норма времени, итого</th>
        <th>Выполнено в н/ч</th>
        <th>Статус</th>
        <th>Сделано, шт.</th>
        <th>Осталось сделать, шт.</th>
        <th>Дата исполнения</th>
        <th>Кол-во сделано, шт.</th>
        <th>Исполнитель</th>
        <th>Примечание</th>
        <th>Обновить отметку</th>
      </tr>
      <tbody
        v-for="(operation, inx) of operation_list"
        :key="operation"
        @click="activeSelectedOperation(operation)"
      >
        <tr
          :class="
            operation?.ban
              ? 'del_background'
              : '' +
                (operation.id === selectedOperationId
                  ? ' active-operation'
                  : ' operation')
          "
        >
          <td :rowspan="operation.marks ? operation.marks.length + 1 : 1">
            {{ inx + 1 }}
          </td>
          <td :rowspan="operation.marks ? operation.marks.length + 1 : 1">
            {{ operation.full_name }}
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
          >
            {{ worksHors(operation) }}
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
          >
            {{ worksHors(operation, izdeles.shipments_kolvo) }}
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
          >
            {{ workingForMarks(operation, operation.marks) }}
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            v-if="returnStatus(operation)"
            class="success_operation"
          >
            Готово
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            v-else
            class="work_operation"
          >
            В процессе
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
          >
            {{ returnKolvoCreateMark(operation, false) }}
          </td>
          <td
            :rowspan="operation.marks ? operation.marks.length + 1 : 1"
            class="center"
          >
            {{ returnKolvoBefore(operation) }}
          </td>
        </tr>

        <tr
          v-for="mark of operation.marks"
          :key="mark"
          @click.stop="activeSelectedMark(mark)"
          :class="
            returnStatusMarks(mark) +
            ' td-row' +
            (mark.id === selectedMarkId ? ' active-mark' : ' mark')
          "
        >
          <td class="center">
            {{ mark.date_build }}
          </td>
          <td class="center">
            {{ mark.kol }}
          </td>
          <td class="center">
            {{ returnUser(mark.user_id) }}
          </td>
          <td class="center">
            <img
              src="@/assets/img/link.jpg"
              @click.stop="openDescription(mark.description)"
              class="link_img"
              atl="Показать"
            />
          </td>
          <td class="center">
            <img
              src="@/assets/img/link.jpg"
              @click="openMark(mark.id)"
              class="link_img"
              atl="Обновить"
            />
          </td>
        </tr>
      </tbody>
    </table>
    <DescriptionModal
      v-if="show_des"
      :key="descriptionKey"
      :parametrs="description"
    />

    <UpdateMark
      v-if="mark_key && mark_id && isUpdate"
      :key="mark_key"
      :update="true"
      :mark_id="mark_id"
      @unmount="unmount_marks_update"
    />
    <CreateMark
      v-if="mark_key && mark_data && !isUpdate"
      :key="mark_key"
      :parametrs="mark_data"
      :type_izd="type_izd"
      @unmount="unmount_marks_create"
    />
  </div>
</template>
<script>
import { random } from 'lodash';
import { mapActions, mapGetters } from 'vuex';
import { returnKolvoCreate } from '@/js/operation';
import UpdateMark from '@/components/Sclad/MarkModal';
import CreateMark from '@/components/Sclad/MarkModal';
import DescriptionModal from '@/UI/DescriptionModal';
import { worksHors, workingForMarks } from '@/js/operation';
import { showMessage } from '../../js';

export default {
  props: {
    tp: {},
    izdeles: {},
    setSelectedMark: {
      type: Function,
      default: () => {},
    },
    setSelectedOperation: {
      type: Function,
      default: () => {},
    },
  },
  data() {
    return {
      description: '',
      descriptionKey: random(1, 999),
      show_des: false,
      operation_list: [],

      mark_key: null,
      mark_id: null,
      isUpdate: null,
      mark_data: null,

      type_izd: 'det',
      set_operation: null,
      selectedMarkId: null,
      selectedOperationId: null,
    };
  },
  components: {
    DescriptionModal,
    UpdateMark,
    CreateMark,
  },
  computed: mapGetters(['getUsers']),
  methods: {
    ...mapActions(['getAllUsers', 'fetchBanMarks']),
    activeSelectedMark(mark) {
      this.selectedMarkId = mark.id;
      this.setSelectedMark(mark);
    },
    activeSelectedOperation(operation) {
      this.selectedOperationId = operation.id;
      this.setSelectedOperation(operation);
    },
    unmount_marks_update(res) {
      if (!res || res == 'closed') return false;
      for (const oper of this.operation_list) {
        for (const mark of oper.marks) {
          if (mark.id == res.id) {
            mark.date_build = res.date_build;
            mark.kol = res.kol;
            mark.user_id = res.user_id;
            mark.description = res.description;
          }
        }
      }
    },
    async deleteMark(markId) { 
      if (!markId) return showMessage('', 'Произошла ошибка', 'e');
      const res = await this.fetchBanMarks(markId);

      res
        ? showMessage('', 'Отметка успешно отправлена в архив', 's')
        : showMessage('', 'Не получилось перенести отметку в архив', 'e');
    },
    unmount_marks_create(result) {
      if (!result || result == 'closed') return false;
      if (result) this.set_operation.marks.push(result);
    },
    addMark(operation) {
      this.isUpdate = false;
      this.set_operation = operation;

      const obj = {
        ...operation,
        ...this.izdeles,
        description: operation.description,
        operation_id: operation.id,
        mark: operation.marks,
      };
      this.mark_key = random(1, 999);
      this.mark_data = obj;
    },
    returnStatus(oper) {
      const creater = this.returnKolvoCreateMark(oper, false);
      if (creater >= this.izdeles.kolvo_shipments) return 1;
      else return 0;
    },
    returnStatusMarks(mark) {
      if (mark.brak) return 'delete_operation';
    },
    openMark(mark_id) {
      this.isUpdate = true;
      this.mark_id = mark_id;
      this.mark_key = random(1, 999);
    },
    openDescription(des) {
      this.descriptionKey = random(1, 999);
      this.show_des = true;
      this.description = des;
    },
    worksHors(operation, kolvo_all = 1) {
      return worksHors(operation, kolvo_all);
    },
    workingForMarks(operation, marks) {
      return workingForMarks(operation, marks);
    },
    returnKolvoBefore(oper) {
      const create = this.returnKolvoCreateMark(oper, false);
      return this.izdeles.kolvo_shipments - create < 0
        ? 0
        : this.izdeles.kolvo_shipments - create;
    },
    returnKolvoCreateMark(oper, brak = true) {
      return returnKolvoCreate(oper, brak);
    },
    returnUser(user_id) {
      for (const user of this.getUsers) {
        if (user.id == user_id) return user.login;
      }
    },
  },
  async mounted() {
    if (!this.tp) return 0;

    if (this.izdeles?.cbed_id) this.type_izd = 'cb';
    else this.type_izd = 'det';

    this.operation_list = this.tp.operations;
    await this.getAllUsers({ light: true, checked_caсhе: false });
  },
};
</script>

<style scoped>
.marks_done > span:hover {
  color: #797979;
}
.active-operation,
.active-mark {
  background-color: #b3b3b3;
}
.marks_done > span {
  text-transform: uppercase;
  font-weight: bold;
  cursor: pointer;
}

.operation,
.mark {
  cursor: pointer;
}
.operation:hover,
.mark:hover {
  background-color: #e7e7e7;
}
</style>
