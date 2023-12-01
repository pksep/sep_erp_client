import { io } from "socket.io-client";
import { wsPathsOn } from '../../js/ws';
import { PATH_TO_SOCKET } from "../../js/path";

export default {
  state: {
    socketOptions: {
      user_id: null,
    },

    socket: null,
  },
  getters: {
    getSocket(state) {
      return state.socket;
    }
  },
  actions: {
    connectedWS(ctx, user_id) {
      // const socket = io(PATH_TO_SOCKET, {
      //   extraHeaders: {
      //     'user_id': `${user_id}`
      //   }
      // });

      // ctx.commit("socketConnect", { socket, user_id });
    },
    stateWatching({ state }, cb) {
      const interval_id = setInterval(() => {
        if (state.socket) {
          clearInterval(interval_id);
          return cb(true);
        }
      }, 1000);
    },
    /**
     * Отправляем сообщение серверу
     * @param {*} param0 
     * @param {*} param1 
     * @returns 
     */
    sendWs({ state, dispatch }, { path, data }) {
      dispatch('stateWatching', (bools) => {
        if (bools) {
          state.socket.emit(path, {
            body: JSON.stringify(data)
          });
        }
      });
    },
    connectedUsersWs({ state, dispatch }, cb) {
      dispatch('stateWatching', (bools) => {
        if (bools) {
          const path = wsPathsOn.CONNECTED_USERS_(state.socketOptions.user_id);
        
          return cb({
              on: state.socket.on,
              path
            }
          )
        }
      });
    },
    onMessageWs({ state, dispatch }, cb) {
      dispatch('stateWatching', (bools) => {
        if (bools) {
          const path = wsPathsOn.ON_MESSAGE_(state.socketOptions.user_id);

          return cb({
            on: state.socket.on,
            path
          });
        }
      });
    }
  },
  mutations: {
    socketConnect(state, { socket, user_id }) {
      if (!socket) return false;

      state.socket = socket;
      state.socketOptions.user_id = user_id;
      // запускаем слушателей
    }
  },
}
