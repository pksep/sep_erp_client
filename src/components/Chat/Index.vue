<template>
  <div class="icon-chat" v-if="!open_chat" @click="open_chat = false">
    <unicon name="comment" width="25px" height="25px" fill="black" />
  </div>

  <div class="main" v-else>
    <div class="body">
      <!-- Header -->

      <div class="header">
        <Search :placeholder="'Поиск по Инициалам'" @unmount="keySearch" />
        <div class="panels">
          <div class="interlocutor">
            <div class="image-block" v-if="select_user">
              <img
                v-if="select_user"
                :src="pathCDN + select_user?.image"
                alt=""
              />
            </div>
            <div v-if="select_user">
              <p>{{ select_user?.initial }}</p>
              <div class="status-block" v-if="isConnected(select_user?.id)">
                <div class="circle-status" style="background: #0f0"></div>
                <span>online</span>
              </div>
              <div class="status-block" v-else>
                <div
                  class="circle-status"
                  style="background: rgb(111 114 123)"
                ></div>
                <span>offline</span>
              </div>
            </div>
          </div>
          <div class="setting">
            <div style="margin-right: 10px">
              <unicon
                name="sliders-v"
                width="25px"
                height="25px"
                fill="black"
              />
            </div>
            <div @click="open_chat = false">
              <unicon name="times" width="25px" height="25px" fill="black" />
            </div>
          </div>
        </div>
      </div>
      <!-- END HEADERS -->

      <div class="content-container">
        <!-- MENU -->

        <div class="menu" v-if="!is_loader">
          <div
            class="menu__item"
            v-for="user of getUsers"
            :key="user?.id"
            @click="e => selectedUser(user, e.target.closest('.menu__item'))"
          >
            <div class="content-block">
              <img :src="pathCDN + user?.image" />
              <div>
                <p class="title">{{ user.login }}</p>
                <p class="last_message">...</p>
              </div>
            </div>
            <div>
              <div
                class="circle-status"
                style="background: #0f0"
                v-if="isConnected(user.id)"
              ></div>
              <div
                class="circle-status"
                style="background: rgb(111 114 123)"
                v-else
              ></div>
            </div>
          </div>
        </div>

        <!-- END MENU -->

        <!-- CHAT -->

        <div class="chat">
          <div class="messanger" v-if="sorting_messages.length">
            <div v-for="item of sorting_messages" :key="item.date">
              <div v-if="item.type == 'incoming'" class="incoming-body">
                <div class="message incoming">{{ item.msg }}</div>
              </div>
              <div v-if="item.type == 'outgoing'" class="outgoing-body">
                <div class="message outgoing">{{ item.msg }}</div>
              </div>
            </div>
          </div>

          <div class="chat-panel">
            <div class="attach">
              <unicon
                name="paperclip"
                width="25px"
                height="25px"
                fill="black"
              />
            </div>
            <div class="input-body">
              <div
                class="textarea"
                contenteditable="true"
                id="textarea"
                @keypress.shift.enter="sendMessage"
              ></div>
            </div>
            <div class="send">
              <unicon
                name="message"
                width="25px"
                height="25px"
                fill="black"
                @click="sendMessage"
              />
            </div>
          </div>
        </div>

        <!-- END CHAT -->
      </div>
    </div>
  </div>
</template>

<script>
import { wsPathsEmit } from '../../js/ws';
import { eSelectSpan } from '@/js/methods';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { mapActions, mapGetters, mapMutations } from 'vuex';

export default {
  data() {
    return {
      open_chat: false,

      select_user: null,
      select_element: null,
      connected_ids: [],
      is_loader: true,

      outgoing_msg: [
        { date: new Date('2022-02-01'), msg: 'Hi there!' },
        { date: new Date('2022-02-02'), msg: 'How can I help you?' },
        { date: new Date('2022-02-03'), msg: 'Sure, I can do that.' },
        { date: new Date('2022-02-04'), msg: 'Give me a moment, please.' },
        { date: new Date('2022-02-05'), msg: 'Here is what you requested.' },
        { date: new Date('2022-02-06'), msg: 'Is there anything else?' },
        { date: new Date('2022-02-07'), msg: 'Understood.' },
        { date: new Date('2022-02-08'), msg: 'Okay, will do.' },
        { date: new Date('2022-02-09'), msg: 'Thank you for understanding.' },
        { date: new Date('2022-02-10'), msg: 'Goodbye!' }
      ],
      incoming_msg: [
        { date: new Date('2022-02-01'), msg: 'Hello!' },
        { date: new Date('2022-02-02'), msg: 'I need some help.' },
        { date: new Date('2022-02-03'), msg: 'Can you perform this task?' },
        { date: new Date('2022-02-04'), msg: 'Sure, take your time.' },
        {
          date: new Date('2022-02-05'),
          msg: 'This is exactly what I need, thanks.'
        },
        { date: new Date('2022-02-06'), msg: 'Nothing for now.' },
        { date: new Date('2022-02-07'), msg: 'I have another request.' },
        { date: new Date('2022-02-08'), msg: 'Take your time again.' },
        { date: new Date('2022-02-09'), msg: 'Thanks for your help.' },
        { date: new Date('2022-02-10'), msg: 'Bye!' }
      ],

      sorting_messages: []
    };
  },
  computed: {
    ...mapGetters(['getUsers', 'getSocket', 'getAuth']),
    pathCDN() {
      return PATH_TO_FILE_CDN;
    }
  },
  methods: {
    ...mapActions(['getAllUsers', 'sendWs', 'connectedUsersWs', 'onMessageWs']),
    ...mapMutations(['searchUser']),
    keySearch(str) {
      this.searchUser(str);
    },
    sortingMessages() {
      for (const item of this.outgoing_msg) {
        item.type = 'outgoing';
        this.sorting_messages.push(item);
      }

      for (const item of this.incoming_msg) {
        item.type = 'incoming';
        this.sorting_messages.push(item);
      }

      this.sorting_messages = this.sorting_messages.sort(
        (a, b) => a.date.getTime() - b.date.getTime()
      );

      this.$nextTick(() => {
        this.scrollToBotton();
      });
    },
    selectedUser(user, element) {
      this.select_user = user;

      this.select_element = eSelectSpan(
        this.select_element,
        element,
        'select_selement'
      );
    },
    isConnected(user_id) {
      if (!user_id) return false;

      for (const item of this.connected_ids) {
        if (item == user_id) return true;
        return false;
      }
    },
    watchUserConnected() {
      try {
        this.connectedUsersWs(({ on, path }) => {
          this.getSocket.on(path, ({ content }) => {
            if (!content) return false;

            const connected_users = JSON.parse(content);
            if (!connected_users) return false;
            this.connected_ids = [];

            for (const user of connected_users) {
              this.connected_ids.push(user[0]);
            }

            this.is_loader = false;
          });
        });
      } catch (err) {
        console.error(err);
      }

      this.sendWs({
        path: wsPathsEmit.connected_users,
        data: ''
      });
    },
    sendMessage() {
      const textarea = document.getElementById('textarea');

      const { innerText } = textarea;

      const msg = innerText.trim();
      if (!msg || !this.select_user) return;

      this.sorting_messages.push({
        date: new Date(),
        msg: msg,
        type: 'outgoing'
      });

      textarea.innerText = '';

      this.$nextTick(() => {
        this.scrollToBotton();
      });

      // create message
      this.sendWs({
        path: wsPathsEmit.new_message,
        data: {
          recipient_id: this.select_user?.id,
          message: msg
        }
      });
    },
    scrollToBotton() {
      const messanger = document.querySelector('.messanger');
      if (!messanger) return;

      messanger.scrollTo(0, messanger.scrollHeight);
    }
  },
  async mounted() {
    await this.getAllUsers({ light: true, checked_caсhе: true });

    if (!this.getAuth?.id) return false;

    this.$nextTick(() => {
      this.watchUserConnected();

      this.onMessageWs(({ on, path }) => {
        this.getSocket.on(path, ({ message, sendler_id }) => {
          if (message && sendler_id) {
            this.sorting_messages.push({
              date: new Date(),
              msg: message,
              type: 'incoming'
            });

            this.$nextTick(() => {
              this.scrollToBotton();
            });
          }
        });
      });
    });

    this.sortingMessages();
  }
};
</script>

<style scoped>
.icon-chat {
  position: fixed;
  bottom: 30px;
  right: 30px;
  padding: 15px;
  border-radius: 100%;
  background: white;
  cursor: pointer;
}
.icon-chat:hover {
  box-shadow: 0px 0px 4px 1px #8080802b;
}

.main {
  position: absolute;
  backdrop-filter: blur(10px);
  width: 100vw;
  height: 100vh;
  top: 0px;
  left: 0px;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.body {
  width: 80%;
  height: 90%;
  background: white;
  border-radius: 5px;
}

/* HEADER */

.header {
  border-bottom: 1px solid #8080802b;
  width: 100%;
  height: 10%;
  display: flex;
  align-items: center;
}

#cover {
  width: 18% !important;
  margin-left: 10px;
}

.panels {
  width: 80%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 20px;
  padding-left: 20px;
}

.status-block {
  display: flex;
  align-items: center;
}

.status-block span {
  margin-left: 5px;
}

.interlocutor {
  display: flex;
  align-items: center;
}

.interlocutor .image-block img {
  width: 30px;
  height: 30px;
  border-radius: 100%;
  margin-right: 10px;
}

.interlocutor p {
  margin: 0px;
  font-weight: bold;
}

.interlocutor > span {
  font-weight: small;
  margin: 0px;
}

.setting {
  display: flex;
}

.setting > div {
  cursor: pointer;
}

/* CONTENT CONTAINER */
.content-container {
  width: 100%;
  height: 90%;
  display: flex;
  justify-content: space-between;
}

/* MENU */

.menu {
  height: 100%;
  width: 20%;
  border-right: 1px solid #8080802b;
  overflow: auto;
}

.menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  padding-top: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #8080802b;
  cursor: pointer;
}

.menu__item:hover {
  border-bottom: 1px solid #80808096;
}

.menu__item img {
  height: 50px;
  width: 50px;
  border-radius: 10px;
}

.menu__item p,
.menu__item span {
  margin: 0px;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.menu__item .content-block {
  width: 85%;
  display: flex;
  align-items: center;
}

.menu__item .content-block > div {
  margin-left: 10px;
  width: 85%;
}

.circle-status {
  width: 10px;
  height: 10px;
  border-radius: 100%;
}

.select_selement {
  background: #8080802b;
}

/* CHAT */

.chat {
  width: 80%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

.chat .messanger {
  width: 100%;
  margin-bottom: 10px;
  overflow: auto;
}

.chat .chat-panel {
  min-height: 45px;
  width: 50%;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.chat-panel .input-body {
  border: 1px solid #8080802b;
  border-radius: 8px;
  width: 80%;
  height: fit-content;
  margin-left: 8px;
  margin-right: 8px;
  display: flex;
  align-items: center;
  content: attr(data-placeholder);
  background: #ffffff;
}

.unicon:hover {
  cursor: pointer;
}

.input-body .textarea {
  padding: 10px;
  width: 100%;
  height: fit-content;
  border: none;
  resize: inherit;
  border-radius: 8px;
}

.incoming-body,
.outgoing-body {
  width: 100%;
  height: fit-content;
  display: flex;
}

.incoming-body {
  justify-content: flex-start;
}

.outgoing-body {
  justify-content: flex-end;
}

.message {
  max-width: 300px;
  margin: 5px;
  margin-left: 10px;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #ddd;
}

.incoming {
  border-color: rgba(0, 255, 0, 0.349);
  background-color: rgba(238, 255, 255, 0.445);
}

.outgoing {
  border-color: rgba(0, 0, 255, 0.288);
  background-color: rgba(238, 238, 255, 0.425);
}
</style>
