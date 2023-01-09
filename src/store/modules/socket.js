import { ReqWs } from "../../js/req";

export default {
  state: {
    socketOptions: {
      isConnected: false,
      message: "",
      reconnectError: false,
      heartBeatInterval: 50000,
      user_id: null,
    },
    socket: null,
  },
  actions: {
    async connectedWS(ctx, user_id) {
      const socket = await ReqWs({ user_id });

      ctx.commit("socketConnect", { socket, user_id });
    },
    sendWs({ state }, { type, text }) {
      if (!state.socket) return false;

      const data = JSON.stringify({type, text});
      state.socket.send(data);
      

      state.socket.onmessage = function(data) {
        alert(data);
        console.log(data);
      }
    }
  },
  mutations: {
    socketConnect(state, res) {
      console.log(res);
      state.socketOptions.isConnected = true;
      state.socketOptions.user_id = res.user_id;
      state.socket = res.socket;
    }
  }
}
