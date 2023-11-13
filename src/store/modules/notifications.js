
export default {
	state: {
		// { message: string, user_id: number }[]
		user_action_notified: []
	},
	getters: {
		getUserActionNotified(state) {
			return state.user_action_notified;
		},
	},
	mutations: {
		addUserActionNotified(state, action) {
			state.user_action_notified.push({
				...action,
				id: state.user_action_notified.length + 1,
			});
		},
		removeUserActionNotified(state, _id) {
			state.user_action_notified = state.user_action_notified.filter((item) => item.id != _id);
		},
		removeAllUserActionNotified(state) {
			state.user_action_notified = [];
		}
	}
}