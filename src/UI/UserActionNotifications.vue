import { mapGetters } from 'vuex';
<template>
  <div class="main" v-if="getUserActionNotified.length">
    <div v-for="(item, inx) of getUserActionNotified" :key="inx">
      <div class="message-folder-block">
        <div class="header">
          <div class="data">
            <small>
              {{ new Date().toLocaleString('ru-RU') }}
            </small>
          </div>
          <div class="tools">
            <span @click="destroyInformFolder(item)">
              <unicon name="times" fill="black" width="18px" />
            </span>
            <span @click="reloadPage(item)" style="margin-right: 10px">
              <unicon name="sync" fill="green" width="18px" />
            </span>
          </div>
        </div>

        <div class="body">
          <p class="tooltip">
            {{ item.message }}
            <span class="tooltiptext">{{ item.message }}</span>
          </p>
          <small>Инициатор: {{ item?.login }}</small>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters, mapMutations } from 'vuex';

export default {
  computed: mapGetters(['getUserActionNotified']),
  methods: {
    ...mapMutations(['removeUserActionNotified']),
    destroyInformFolder({ id }) {
      this.removeUserActionNotified(id);
    },
    reloadPage() {
      this.$router.go(0);
    },
  },
};
</script>

<style scoped>
.main {
  z-index: 1111111;
  position: fixed;
  bottom: 20px;
  left: 20px;
  width: 18%;
}

.message-folder-block {
  border-radius: 4px;
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: white;
  padding: 5px;
  box-shadow: -1px -1px 5px -3px black;
}

.tools > span {
  cursor: pointer;
}
.tools {
  display: flex;
  flex-direction: row-reverse;
}

.body > p {
  margin: 0px;
  padding: 0px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.body {
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
</style>
