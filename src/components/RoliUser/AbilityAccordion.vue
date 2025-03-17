<template>
  <div class="ability-accordion">
    <AccordionButton
      :is-open
      class="ability-accordion__button"
      @click="toggle"
    />

    <div class="ability-accordion__content" :class="contentClass">
      <div class="ability-accordion__cell">
        <div class="ability-accordion__cell-title">{{ access.title }}</div>

        <div v-if="isChangeAll" class="ability-accordion__cell-abilities">
          <div class="ability-accordion__cell-ability">
            <div class="ability-accordion__text">Читать</div>
            <YToggle
              size="large"
              class="ability-accordion__toggle"
              v-model="access.read"
              @change="changeAllRead"
            />
          </div>

          <div class="ability-accordion__cell-ability">
            <div class="ability-accordion__text">Изменять</div>
            <YToggle
              size="large"
              class="ability-accordion__toggle"
              v-model="access.changeEverything"
              @change="changeAllChanges"
            />
          </div>
        </div>
      </div>

      <div
        v-if="isOpen && isHaveChildrens"
        class="ability-accordion__accordion"
      >
        <div
          class="ability-accordion__cell"
          v-for="(ability, idx) in access.childrens"
          :key="idx"
        >
          <div class="ability-accordion__cell-title">{{ ability.title }}</div>

          <div class="ability-accordion__cell-abilities">
            <div class="ability-accordion__cell-ability">
              <div class="ability-accordion__text">Читать</div>
              <YToggle
                size="large"
                class="ability-accordion__toggle"
                v-model="access.childrens[idx].read"
              />
            </div>

            <div class="ability-accordion__cell-ability">
              <div class="ability-accordion__text">Изменять</div>
              <YToggle
                size="large"
                class="ability-accordion__toggle"
                v-model="access.childrens[idx].changeEverything"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IAbilityAccordionProps } from '@/components/RoliUser/interface/interface';
import { IGroupAccess } from '@/stores/interfaces/roles/interface';
import AccordionButton from '@/UI/AccordionButton.vue';
import { computed } from 'vue';
import { ref } from 'vue';

defineOptions({
  name: 'AbilityAccordion'
});

const props = withDefaults(defineProps<IAbilityAccordionProps>(), {
  firstOpen: false,
  isChangeAll: true
});
const access = defineModel<IGroupAccess>();

const isOpen = ref<boolean>(props.firstOpen);
const isHaveChildrens = computed<boolean>(() =>
  Boolean(Object.keys(access.value.childrens ?? {}).length)
);

const contentClass = computed(() => [
  {
    'ability-accordion__content_less': !props.isChangeAll
  }
]);
const toggle = () => {
  isOpen.value = !isOpen.value;
};
const changeAllRead = (value: boolean) => {
  for (const ability of Object.keys(access.value.childrens)) {
    access.value.childrens[ability].read = value;
  }
};

const changeAllChanges = (value: boolean) => {
  for (const ability of Object.keys(access.value.childrens)) {
    access.value.childrens[ability].changeEverything = value;
  }
};
</script>

<style scoped>
.ability-accordion {
  padding: 45px;
  background-color: var(--white);

  border-radius: 5px;

  display: flex;
  gap: 50px;
}

.ability-accordion__cell,
.ability-accordion__content,
.ability-accordion__cell-ability {
  display: flex;
  flex-direction: column;
}

.ability-accordion__button {
  flex: 0 0 auto;
}

.ability-accordion__content {
  gap: 30px;

  justify-content: center;
}

.ability-accordion__content_less {
  /* gap: 106px; */
}

.ability-accordion__content_less .ability-accordion__cell-title {
  height: 60px;
  display: flex;
  align-items: center;
}

.ability-accordion__title {
}

.ability-accordion__main-toggle {
}

.ability-accordion__accordion {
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

.ability-accordion__cell {
  justify-content: center;
  gap: 15px;
}

.ability-accordion__cell-abilities {
  display: flex;
  gap: 25px;
}
.ability-accordion__cell-title {
  color: #181818;

  font-size: 20px;
  font-weight: 700;
}

.ability-accordion__cell-ability {
  gap: 9px;
}

.ability-accordion__text {
}

.ability-accordion__toggle {
}
</style>
