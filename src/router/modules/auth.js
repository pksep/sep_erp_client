import { showMessage } from '../../js';

export function isAuth(to, from, next, { commit }) {
  try {
    const auth = JSON.parse(localStorage.getItem('auth')) || false;

    if (!auth) {
      commit('unAuth');
      
      if ((to.path !== from.path)) {
        showMessage('', 'Пользователь не авторизирован', 'e');
        next('/');
      }
    }

    next();
  } catch(err) {
    console.error(err);
  }
}