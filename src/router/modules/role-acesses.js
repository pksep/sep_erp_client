import accessesFunction from '../../js/assets';
import { showMessage } from '../../js';

let rolesLoaded = false;

const routesAcesses = async (to, from, next, store) => {
  if (!rolesLoaded) {
    await store.dispatch('loadRoleAccesses');
    rolesLoaded = true;
  }

  const roleAccesses = store.getters.getRoleAccesses;

  if (!roleAccesses?.accesses) {
    next(from.path);
  }
  console.log('acesses', roleAccesses);
  const hasAccess = accessesFunction(to.path, roleAccesses.accesses);
  
  if (Boolean(hasAccess)) {
    next();
  } else {
    showMessage(
      'Ограниченный доступ',
      'У вас нет доступа к данной странице',
      'w',
    );
    next(from.path);
  }
};

export default routesAcesses;
