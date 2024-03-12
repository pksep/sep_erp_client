<template>
  <div class="main" v-if="messages.length">
    <div v-for="(message, inx) of messages" :key="inx">
      <div class="message-folder-block" :class="getMessageType(message.type)">
        <div>
          <span class="message-block-title">{{ message.title }}</span>
          <div @click="destroyInformFolder(message.id)">
            <unicon name="times" fill="black" width="25px" />
          </div>
        </div>
        <p v-html="message.message"></p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      messages: [],
    };
  },
  watch: {
    userActionNotified: {
      immediate: true,
      handler(newVal) {
        this.messages = newVal;
        newVal.forEach((message) => {
          this.removeMessageAfterDelay(message.id);
        });
      },
    },
  },
  computed: {
    userActionNotified() {
      return this.$store.getters.getUserActionNotified;
    },
  },
  methods: {
    destroyInformFolder(id) {
      this.$store.commit('removeUserActionNotified', id);
    },
    getMessageType(type) {
      switch (type) {
        case 'w':
          return 'warning-message';
        case 'e':
          return 'error-message';
        case 's':
          return 'success-message';
        default:
          return 'inform-message';
      }
    },
    removeMessageAfterDelay(id) {
      setTimeout(() => {
        this.$store.commit('removeUserActionNotified', id);
      }, 7000);
    },
  },


};
</script>

<style scoped>
.main {
  z-index: 1111111;
  position: fixed;
  top: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.message-folder-block {
  border-radius: 6px 6px 0px 0px;
  padding-left: 10px;
  margin-top: 10px;
  opacity: 0.8;
  display: flex;
  flex-direction: column;
  width: max-content;
  max-width: 450px;
  word-wrap: break-word;
}

.message-folder-block>div {
  display: flex;
  justify-content: space-between;
}

.message-folder-block>div>div {
  cursor: pointer;
  margin-right: 3px;
}

.message-folder-block span,
.message-folder-block p {
  margin-right: 20px;
}

.inform-message {
  border-bottom: 4px solid #0074d9;
  background: #d7dfe6;
}

.error-message {
  border-bottom: 4px solid #ee0000;
  background: #ffc2c2;
}

.warning-message {
  border-bottom: 4px solid #ffa700;
  background: #ffee63;
}

.success-message {
  border-bottom: 4px solid #2c9b00;
  background: #bdffa9;
}

.message-block-title {
  font-size: 20px;
  font-weight: bold;
  margin: 5px;
  margin-top: 13px;
}

.message-folder-block>span:last-child {
  margin-left: 5px;
}
</style>
