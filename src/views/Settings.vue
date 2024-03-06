<template>
  <div>
    <h3>Настройки</h3>
    <div class="operation-block">
      <router-link to="/employee">
        <div class="type-operation">
          <span>1.</span>
          <span>{{ $t('settings.staff') }}</span>
        </div>
      </router-link>
      <router-link to="/edizm">
        <div class="type-operation">
          <span>2.</span>
          <span>{{ $t('settings.measurement') }}</span>
        </div>
      </router-link>
      <router-link to="/materials/1">
        <div class="type-operation">
          <span>3.</span>
          <span>{{ $t('settings.blanks') }}</span>
        </div>
      </router-link>
      <router-link to="/materials/2">
        <div class="type-operation">
          <span>4.</span>
          <span>{{ $t('settings.purchased') }}</span>
        </div>
      </router-link>
      <router-link to="/materials/3">
        <div class="type-operation">
          <span>5.</span>
          <span>{{ $t('settings.consumables') }}</span>
        </div>
      </router-link>
      <router-link to="/opertechproc">
        <div class="type-operation">
          <span>6.</span>
          <span>{{ $t('settings.processOperations') }}</span>
        </div>
      </router-link>
      <router-link to="/instrosn">
        <div class="type-operation">
          <span>7.</span>
          <span>{{ $t('settings.equipment') }}</span>
        </div>
      </router-link>
      <router-link to="/baseoborud">
        <div class="type-operation">
          <span>8.</span>
          <span>{{ $t('settings.equipmentBase') }}</span>
        </div>
      </router-link>
      <router-link to="/basetech">
        <div class="type-operation">
          <span>9.</span>
          <span>{{ $t('settings.nonProduction') }}</span>
        </div>
      </router-link>
      <router-link to="/diffsklad">
        <div class="type-operation">
          <span>10.</span>
          <span>{{ $t('settings.shortage') }}</span>
        </div>
      </router-link>
      <router-link to="/uthetwtime">
        <div class="type-operation">
          <span>11.</span>
          <span>{{ $t('settings.workingTime') }}</span>
        </div>
      </router-link>
      <router-link to="/rolesuser">
        <div class="type-operation">
          <span>12.</span>
          <span>{{ $t('settings.roles') }}</span>
        </div>
      </router-link>
      <router-link to="/dolznuser">
        <div class="type-operation">
          <span>13.</span>
          <span>{{ $t('settings.positions') }}</span>
        </div>
      </router-link>
      <router-link to="/libbarysetting">
        <div class="type-operation">
          <span>14.</span>
          <span>{{ $t('settings.library') }}</span>
        </div>
      </router-link>
      <router-link to="/pricehors">
        <div class="type-operation">
          <span>15.</span>
          <span>{{ $t('settings.hourlyRate') }}</span>
        </div>
      </router-link>
      <router-link to="/savebasedata">
        <div class="type-operation">
          <span>16.</span>
          <span>{{ $t('settings.settings') }}</span>
        </div>
      </router-link>
      <router-link to="/actions">
        <div class="type-operation">
          <span>17.</span>
          <span>{{ $t('settings.action') }}</span>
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

export default {
  data() {
    return {
      blackTheme: false,
      loader: true,
    };
  },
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
