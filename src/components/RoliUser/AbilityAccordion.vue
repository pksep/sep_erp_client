<template>
  <div class="ability-accordion" :class="accordionClass">
    <div class="ability-accordion__header">
      <AccordionButton
        :is-open
        class="ability-accordion__button"
        @click="toggle"
      />

      <AbilityCell
        class="ability-accordion__cell"
        :is-change-all
        :ability="access"
        @unmount-change="handleChangeParent"
      />
    </div>

    <div v-if="isOpen && isHaveChildrens" class="ability-accordion__accordion">
      <AbilityCell
        class="ability-accordion__cell"
        v-for="(ability, idx) in access.childrens"
        :key="idx"
        :ability
        @unmount-change="access => handleChangeAccess(access, idx)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import AbilityCell from '@/components/RoliUser/AbilityCell.vue';
import {
  IAbilityAccordionEmit,
  IAbilityAccordionProps
} from '@/components/RoliUser/interface/interface';
import { IAccess } from '@/stores/interfaces/roles/interface';
import AccordionButton from '@/UI/AccordionButton.vue';
import { computed, watchEffect } from 'vue';
import { ref } from 'vue';

defineOptions({
  name: 'AbilityAccordion'
});

const props = withDefaults(defineProps<IAbilityAccordionProps>(), {
  firstOpen: false,
  isChangeAll: true
});
const emit = defineEmits<IAbilityAccordionEmit>();
const access = ref<IAccess>(props.access);

const isOpen = ref<boolean>(props.firstOpen);
const isHaveChildrens = computed<boolean>(() =>
  Boolean(Object.keys(access.value.childrens ?? {}).length)
);

const accordionClass = computed(() => [
  {
    'ability-accordion_less': !props.isChangeAll
  }
]);

watchEffect(() => {
  access.value = props.access;
});

const toggle = (): void => {
  isOpen.value = !isOpen.value;
};
const changeAllRead = (value: boolean): void => {
  for (const ability of Object.keys(access.value.childrens)) {
    access.value.childrens[ability].read = value;
  }
};

const changeAllChanges = (value: boolean): void => {
  for (const ability of Object.keys(access.value.childrens)) {
    access.value.childrens[ability].changeEverything = value;
  }
};

const handleChangeParent = (value: IAccess): void => {
  if (access.value.read !== value.read) changeAllRead(value.read);
  if (access.value.changeEverything !== value.changeEverything)
    changeAllChanges(value.changeEverything);

  access.value.read = value.read;
  access.value.changeEverything = value.changeEverything;

  unmountChange();
};

const handleChangeAccess = (value: IAccess, key: string): void => {
  access.value.childrens[key] = value;
  changeGlobalAccess();
  unmountChange();
};

const changeGlobalAccess = (): void => {
  let read = false;
  let changeEverything = false;
  let changeYour = false;

  for (const element of Object.values(access.value.childrens)) {
    read = read || element.read;
    changeEverything = changeEverything || element.changeEverything;
    changeYour = changeYour || element.changeYour;
  }

  access.value.read = read;
  access.value.changeYour = changeYour;
  access.value.changeEverything = changeEverything;
};

const unmountChange = (): void => {
  emit('unmount-change', access.value);
};
</script>

<style scoped>
.ability-accordion {
  padding: 25px 45px;
  background-color: var(--white);

  border-radius: 5px;

  gap: 25px;
}

.ability-accordion__header {
  display: flex;
  align-items: center;
  gap: 50px;
}

.ability-accordion {
  display: flex;
  flex-direction: column;
}
.ability-accordion_less {
  gap: 25px;
}

.ability-accordion_less .ability-accordion__header {
  height: 100px;
}

.ability-accordion__button {
  flex: 0 0 auto;
}

.ability-accordion__accordion {
  margin-left: 110px;

  padding-top: 30px;
  padding-right: 200px;
  display: flex;
  flex-wrap: wrap;
  gap: 40px 55px;
  border-top: 1px solid var(--border-grey);
}

.ability-accordion__accordion > .ability-accordion__cell {
  max-width: calc(25% - 4 / 3 * 55px);
  flex: 1 1 23%;
}
</style>
