<template>
  <div>
    <h3>Настройки</h3>
    <div class="operation-block">
      <router-link
        to="/employee"
        v-if="
          getRoleAccesses.accesses.settings.childrens.employees
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.employees.changeYour
        "
      >
        <div class="type-operation">
          <span>1.</span>
          <span>{{ $tt('settings.staff') }}</span>
        </div>
      </router-link>
      <router-link to="/edizm">
        <div class="type-operation">
          <span>2.</span>
          <span>{{ $tt('settings.measurement') }}</span>
        </div>
      </router-link>
      <router-link
        to="/materials/1"
        v-if="
          getRoleAccesses.accesses.settings.childrens.material
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.material.changeYour
        "
      >
        <div class="type-operation">
          <span>3.</span>
          <span>{{ $tt('settings.blanks') }}</span>
        </div>
      </router-link>
      <router-link
        v-if="
          getRoleAccesses.accesses.settings.childrens.material
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.material.changeYour
        "
        to="/materials/2"
      >
        <div class="type-operation">
          <span>4.</span>
          <span>{{ $tt('settings.purchased') }}</span>
        </div>
      </router-link>
      <router-link
        to="/materials/3"
        v-if="
          getRoleAccesses.accesses.settings.childrens.material
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.material.changeYour
        "
      >
        <div class="type-operation">
          <span>5.</span>
          <span>{{ $tt('settings.consumables') }}</span>
        </div>
      </router-link>
      <router-link
        to="/opertechproc"
        v-if="
          getRoleAccesses.accesses.settings.childrens.operations
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.operations.changeYour
        "
      >
        <div class="type-operation">
          <span>6.</span>
          <span>{{ $tt('settings.processOperations') }}</span>
        </div>
      </router-link>
      <router-link
        v-if="
          getRoleAccesses.accesses.settings.childrens.toolsAndAccessories
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.toolsAndAccessories
            .changeYour
        "
        to="/instrosn"
      >
        <div class="type-operation">
          <span>7.</span>
          <span>{{ $tt('settings.equipment') }}</span>
        </div>
      </router-link>
      <router-link
        v-if="
          getRoleAccesses.accesses.settings.childrens.equipment
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.equipment.changeYour
        "
        to="/baseoborud"
      >
        <div class="type-operation">
          <span>8.</span>
          <span>{{ $tt('settings.equipmentBase') }}</span>
        </div>
      </router-link>
      <router-link
        to="/basetech"
        v-if="
          getRoleAccesses.accesses.settings.childrens
            .nonProductionEquipmentAndInventory.changeEverything ||
          getRoleAccesses.accesses.settings.childrens
            .nonProductionEquipmentAndInventory.changeYour
        "
      >
        <div class="type-operation">
          <span>9.</span>
          <span>{{ $tt('settings.nonProduction') }}</span>
        </div>
      </router-link>
      <router-link
        to="/diffsklad"
        v-if="
          getRoleAccesses.accesses.settings.childrens.deficit
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.deficit.changeYour
        "
      >
        <div class="type-operation">
          <span>10.</span>
          <span>{{ $tt('settings.shortage') }}</span>
        </div>
      </router-link>
      <router-link
        to="/uthetwtime"
        v-if="
          getRoleAccesses.accesses.settings.childrens.timeTracking
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.timeTracking.changeYour
        "
      >
        <div class="type-operation">
          <span>11.</span>
          <span>{{ $tt('settings.workingTime') }}</span>
        </div>
      </router-link>
      <router-link
        to="/rolesuser"
        v-if="
          getRoleAccesses.accesses.settings.childrens.roles.changeEverything ||
          getRoleAccesses.accesses.settings.childrens.roles.changeYour
        "
      >
        <div class="type-operation">
          <span>12.</span>
          <span>{{ $tt('settings.roles') }}</span>
        </div>
      </router-link>
      <router-link
        to="/dolznuser"
        v-if="
          getRoleAccesses.accesses.settings.childrens.positionEmployees
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.positionEmployees
            .changeYour
        "
      >
        <div class="type-operation">
          <span>13.</span>
          <span>{{ $tt('settings.positions') }}</span>
        </div>
      </router-link>
      <router-link
        to="/libbarysetting"
        v-if="
          getRoleAccesses.accesses.settings.childrens.libraryChapter
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.libraryChapter.changeYour
        "
      >
        <div class="type-operation">
          <span>14.</span>
          <span>{{ $tt('settings.library') }}</span>
        </div>
      </router-link>
      <router-link
        to="/pricehors"
        v-if="
          getRoleAccesses.accesses.settings.childrens.normHours
            .changeEverything ||
          getRoleAccesses.accesses.settings.childrens.normHours.changeYour
        "
      >
        <div class="type-operation">
          <span>15.</span>
          <span>{{ $tt('settings.hourlyRate') }}</span>
        </div>
      </router-link>
      <router-link to="/savebasedata">
        <div class="type-operation">
          <span>16.</span>
          <span>{{ $tt('settings.settings') }}</span>
        </div>
      </router-link>
      <router-link to="/actions">
        <div class="type-operation">
          <span>17.</span>
          <span>{{ $tt('settings.action') }}</span>
        </div>
      </router-link>
    </div>
    <h3>Отображение</h3>
    <div v-if="!loader">
      <div>
        <h4>Темная тема</h4>
        <div>
          <Checkbox :default="blackTheme" @unmount="unmount_theme" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Checkbox from '@/UI/Checkbox.vue';
import { mapGetters } from 'vuex';

export default {
  data() {
    return {
      blackTheme: false,
      loader: true,
    };
  },
  computed: mapGetters(['getRoleAccesses']),
  components: { Checkbox },
  methods: {
    unmount_theme(event) {
      this.blackTheme = event;

      if (event) {
        localStorage.setItem('dark-mode', true);
      } else {
        localStorage.removeItem('dark-mode');
      }

      this.$nextTick(() => this.$router.go());
    },
  },
  mounted() {
    if (localStorage.getItem('dark-mode')) {
      this.blackTheme = true;
    }

    this.loader = false;
  },
};
</script>

<style scoped></style>
