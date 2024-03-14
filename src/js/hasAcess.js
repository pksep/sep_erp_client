import { useStore } from 'vuex';

export default function hasRoleAcess(
  relativeItem,
  acessType,
  childItem,
  isChild = false,
) {
  const store = useStore();
  const roleAccesses = store.getters.getRoleAccesses;

console.log(roleAccesses);
  if (isChild) {
    console.log(roleAccesses.accesses[relativeItem].childrens[childItem][acessType]);
    return roleAccesses.accesses[relativeItem].childrens[childItem][acessType];
  } else {
    return roleAccesses.accesses[relativeItem][acessType];
  }
}
