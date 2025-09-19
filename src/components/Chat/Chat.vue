<template>
  <div
    class="icon-chat"
    v-if="!state.open_chat"
    @click="state.open_chat = true"
    data-testid="Chat-IconChat-OpenChatButton"
  >
    <unicon name="comment" width="25px" height="25px" fill="black" />
  </div>
  <div class="main" v-else data-testid="Chat-MainContainer">
    <div class="body" data-testid="Chat-Body">
      <!-- Header -->
      <div class="header" data-testid="Chat-Header">
        <Search
          :placeholder="'Поиск по Инициалам'"
          @unmount="keySearch"
          data-testid="Chat-Header-SearchInput"
        />
        <div class="panels" data-testid="Chat-Header-Panels">
          <div class="interlocutor" data-testid="Chat-Header-Interlocutor">
            <div
              class="image-block"
              v-if="state.select_user"
              data-testid="Chat-Header-ImageBlock"
            >
              <BaseImage
                v-if="state.select_user"
                class=""
                :src="state.select_user?.image"
                :alt="state.select_user?.initial"
                data-testid="Chat-Header-InterlocutorImage"
              />
            </div>
            <div
              v-if="state.select_user"
              data-testid="Chat-Header-InterlocutorDetails"
            >
              <p data-testid="Chat-Header-InterlocutorInitial">
                {{ state.select_user?.initial }}
              </p>
              <div
                class="circle-status"
                style="background: #0f0"
                v-if="isConnected(state.select_user?.id)"
                data-testid="Chat-Header-InterlocutorStatusOnline"
              >
                <span>online</span>
              </div>
              <div
                class="status-block"
                v-else
                data-testid="Chat-Header-InterlocutorStatusOffline"
              >
                <div
                  class="circle-status"
                  style="background: rgb(111 114 123)"
                  data-testid="Chat-Header-InterlocutorStatusOfflineCircle"
                >
                  <span>offline</span>
                </div>
              </div>
              <div class="setting" data-testid="Chat-Header-Settings">
                <div
                  style="margin-right: 10px"
                  data-testid="Chat-Header-SettingsButtonContainer"
                >
                  <unicon
                    name="sliders-v"
                    width="25px"
                    height="25px"
                    fill="black"
                    data-testid="Chat-Header-SettingsButton"
                  />
                </div>
                <div
                  @click="state.open_chat = false"
                  data-testid="Chat-Header-CloseButtonContainer"
                >
                  <unicon
                    name="times"
                    width="25px"
                    height="25px"
                    fill="black"
                    data-testid="Chat-Header-CloseButton"
                  />
                </div>
              </div>
            </div>
          </div>
          <!-- END HEADERS -->
        </div>
      </div>
      <div class="content-container" data-testid="Chat-ContentContainer">
        <!-- MENU -->
        <div class="menu" v-if="!state.is_loader" data-testid="Chat-Menu">
          <div
            class="menu__item"
            v-for="user of state.getUsers"
            :key="user?.id"
            @click="
              e =>
                selectedUser(
                  user,
                  (e.target as HTMLElement).closest('.menu__item')
                )
            "
            data-testid="Chat-Menu-MenuItem"
          >
            <div
              class="content-block"
              data-testid="Chat-Menu-MenuItemContentBlock"
            >
              <BaseImage
                class=""
                :src="user?.image"
                :alt="user?.initial"
                data-testid="Chat-Menu-MenuItemImage"
              />

              <div data-testid="Chat-Menu-MenuItemDetails">
                <p class="title" data-testid="Chat-Menu-MenuItemTitle">
                  {{ user.login }}
                </p>
                <p
                  class="last_message"
                  data-testid="Chat-Menu-MenuItemLastMessage"
                >
                  ...
                </p>
              </div>
            </div>
            <div data-testid="Chat-Menu-MenuItemStatusContainer">
              <div
                class="circle-status"
                style="background: #0f0"
                v-if="isConnected(user.id)"
                data-testid="Chat-Menu-MenuItemStatusOnline"
              ></div>
              <div
                class="circle-status"
                style="background: rgb(111 114 123)"
                v-else
                data-testid="Chat-Menu-MenuItemStatusOffline"
              ></div>
            </div>
          </div>
        </div>
        <!-- END MENU -->
        <!-- CHAT -->
        <div class="chat" data-testid="Chat-ChatContainer">
          <div
            class="messanger"
            v-if="state.sorting_messages.length"
            data-testid="Chat-Chat-Messanger"
          >
            <div
              v-for="item of state.sorting_messages"
              :key="item.date"
              data-testid="Chat-Chat-MessageItem"
            >
              <div
                v-if="item.type == 'clearing'"
                class="incoming-body"
                data-testid="Chat-Chat-IncomingBody"
              >
                <div
                  class="message incoming"
                  data-testid="Chat-Chat-IncomingMessage"
                >
                  {{ item.msg }}
                </div>
              </div>
              <div
                v-if="item.type == 'outgoing'"
                class="outgoing-body"
                data-testid="Chat-Chat-OutgoingBody"
              >
                <div
                  class="message outgoing"
                  data-testid="Chat-Chat-OutgoingMessage"
                >
                  {{ item.msg }}
                </div>
              </div>
            </div>
          </div>
          <div class="chat-panel" data-testid="Chat-ChatPanel">
            <div class="attach" data-testid="Chat-Chat-AttachButtonContainer">
              <unicon
                name="paperclip"
                width="25px"
                height="25px"
                fill="black"
                data-testid="Chat-Chat-AttachButton"
              />
            </div>
            <div class="input-body" data-testid="Chat-Chat-InputBody">
              <div
                class="textarea"
                contenteditable="true"
                id="textarea"
                @keypress.shift.enter="sendMessage"
                data-testid="Chat-Chat-Textarea"
              ></div>
            </div>
            <div class="send" data-testid="Chat-Chat-SendButtonContainer">
              <unicon
                name="message"
                width="25px"
                height="25px"
                fill="black"
                @click="sendMessage"
                data-testid="Chat-Chat-SendButton"
              />
            </div>
          </div>
        </div>
        <!-- END CHAT -->
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, reactive, nextTick } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useSocketStore } from '@/stores/socket';
import { useUsersStore } from '@/stores/users';
import { wsPathsEmit } from '@sep-erp-server/zod-shared';
import BaseImage from '@/UI/Files/BaseImage.vue';

const usersStore = useUsersStore();
const socketStore = useSocketStore();
const authStore = useAuthStore();
const state = reactive({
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
    { date: new Date('2022-02-03'), msg: 'Can you perform state task?' },
    { date: new Date('2022-02-04'), msg: 'Sure, take your time.' },
    {
      date: new Date('2022-02-05'),
      msg: 'state is exactly what I need, thanks.'
    },
    { date: new Date('2022-02-06'), msg: 'Nothing for now.' },
    { date: new Date('2022-02-07'), msg: 'I have another request.' },
    { date: new Date('2022-02-08'), msg: 'Take your time again.' },
    { date: new Date('2022-02-09'), msg: 'Thanks for your help.' },
    { date: new Date('2022-02-10'), msg: 'Bye!' }
  ],

  sorting_messages: [],
  getUsers: computed(() => usersStore.getUsers),
  getSocket: computed(() => socketStore.getSocket),
  getAuth: computed(() => authStore.getAuth)
});

const keySearch = str => {
  usersStore.searchUser(str);
};

const sortingMessages = () => {
  for (const item of state.outgoing_msg) {
    item.type = 'outgoing';
    state.sorting_messages.push(item);
  }

  for (const item of state.incoming_msg) {
    item.type = 'incoming';
    state.sorting_messages.push(item);
  }

  state.sorting_messages = state.sorting_messages.sort(
    (a, b) => a.date.getTime() - b.date.getTime()
  );

  nextTick(() => {
    scrollToBotton();
  });
};

const selectedUser = (user, element) => {
  state.select_user = user;

  state.select_element = eSelectSpan(
    state.select_element,
    element,
    'select_selement'
  );
};

const isConnected = user_id => {
  if (!user_id) return false;

  for (const item of state.connected_ids) {
    if (item == user_id) return true;
    return false;
  }
};

const watchUserConnected = async () => {
  try {
    await socketStore.connectedUsersWs(({ path }) => {
      state.getSocket.on(path, ({ content }) => {
        if (!content) return false;

        const connected_users = JSON.parse(content);
        if (!connected_users) return false;
        state.connected_ids = [];

        for (const user of connected_users) {
          state.connected_ids.push(user[0]);
        }

        state.is_loader = false;
      });
    });
  } catch (err) {
    console.error(err);
  }

  await socketStore.sendWs({
    path: wsPathsEmit.connected_users,
    data: ''
  });
};

const sendMessage = async () => {
  const textarea = document.getElementById('textarea');

  const { innerText } = textarea;

  const msg = innerText.trim();
  if (!msg || !state.select_user) return;

  state.sorting_messages.push({
    date: new Date(),
    msg: msg,
    type: 'outgoing'
  });

  textarea.innerText = '';

  nextTick(() => {
    scrollToBotton();
  });

  // create message
  await socketStore.sendWs({
    path: wsPathsEmit.new_message,
    data: {
      recipient_id: state.select_user?.id,
      message: msg
    }
  });
};

const scrollToBotton = () => {
  const messanger = document.querySelector('.messanger');
  if (!messanger) return;

  messanger.scrollTo(0, messanger.scrollHeight);
};

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checkedCache: true });

  if (!state.getAuth?.id) return false;

  nextTick(() => {
    watchUserConnected();

    socketStore.onMessageWs(({ path }) => {
      state.getSocket.on(path, ({ message, sendler_id }) => {
        if (message && sendler_id) {
          state.sorting_messages.push({
            date: new Date(),
            msg: message,
            type: 'incoming'
          });

          nextTick(() => {
            scrollToBotton();
          });
        }
      });
    });
  });

  sortingMessages();
});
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
