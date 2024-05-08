<template>
  <div class="scroll-table">
    <QuickFilter
      v-if="props.attention"
      @attention="$emit('unmount_attention')"
      @date_first="$emit('sortToDate')"
      @my_object="$emit('sortToMyObject')"
      :hide_filter_responsibil="props.hide_filter_responsibil"
    />
    <table class="provider_table">
      <tr>
        <th>ИНН</th>
        <th style="width: 440px">Наименование поставщика</th>
      </tr>
      <tr>
        <td colspan="2">
          <Search
            :placeholder="`Поиск по ${props.allProvider.length} наименованиям`"
            @unmount="keySearch"
          />
        </td>
      </tr>
      <tr
        v-for="provider in props.allProvider"
        :key="provider"
        class="td-row"
        @click="e => setProvider(provider, e.target.parentElement)"
      >
        <td>{{ provider.inn }}</td>
        <td>
          {{ provider.name
          }}<span class="exclamation_item" v-if="provider.attention">!</span>
        </td>
      </tr>
      <tr>
        <td>...</td>
        <td>...</td>
      </tr>
    </table>
  </div>
</template>
<script setup>
import { eSelectSpan } from '../../js/methods';
import { useProvidersStore } from '@/stores/providers.ts';
import { reactive } from 'vue';

const emits = defineEmits(['unmount']);
const props = defineProps([
  'allProvider',
  'attention',
  'hide_filter_responsibil'
]);
const providersStore = useProvidersStore();
const state = reactive({
  span_provider: null
});

const setProvider = (provider, e) => {
  state.span_provider = eSelectSpan(state.span_provider, e);

  emits('unmount', provider);
};

const keySearch = key => {
  providersStore.searchProviderMutations(String(key));
};
</script>
