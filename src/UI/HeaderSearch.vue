<template>
  <div class="header__search" data-testid="Header-Search">
    <YSearch
      placeholder="Поиск"
      data-testid="Header-Search-Input"
      global
      :global-results-function="state.results"
      @input="search"
      @choose-result="chooseResult"
    />
  </div>
</template>
<script setup lang="ts">
import { reactive } from 'vue';
import { client, IGlobalSearchSchema } from '@/services/typesense-client';
import Schemas from '@/services/schemas';
import { SearchParams } from 'typesense/lib/Typesense/Documents';
import { ResultSearchType } from '@/UI/types/header-search';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

const state = reactive({
  query: '',
  results: []
});

const chooseResult = async (value: ResultSearchType) => {
  console.log(value);
};

const search = async (value: string) => {
  state.query = value;

  if (!state.query) {
    state.results = [];
    return;
  }

  const findSearchFields = Schemas.find(
    el => el.schema.name === 'global_index'
  );

  const searchParameters: SearchParams = {
    q: state.query.replace(/[-+&|!(){}[\]^"~*?:]/g, '\\$&'),
    query_by: findSearchFields.searchFields.join(','),
    per_page: 10,
    page: 1,
    num_typos: 0,
    drop_tokens_threshold: 2,
    infix: 'always',
    query_by_weights: '1,1,1',
    sort_by: '_text_match:desc',
    prioritize_exact_match: true,
    prioritize_token_position: true
  };

  try {
    const res = await client
      .collections('global_index')
      .documents()
      .search(searchParameters);

    const correctedResponce = {
      count: res.found,
      rows: res.hits.map(hit => {
        return {
          ...(hit.document as IGlobalSearchSchema),
          searchInfo: {
            snippets: hit.highlights.map(highlight => highlight.snippet)
          }
        };
      })
    };
    console.log(correctedResponce);
    state.results = correctedResponce.rows.map(row => {
      let nameArea = '';
      if (row.articl) {
        nameArea += 'Остатки / ';
      }
      if (row.ban) {
        nameArea += 'Архив / ';
      }

      if (row.type === ActionEntityTypes.material) {
        nameArea += 'База материалов';
      } else {
        if (row.type === ActionEntityTypes.product) {
          nameArea += 'База изделий';
        }
        if (row.type === ActionEntityTypes.cbed) {
          nameArea += 'База сборок';
        }
        if (row.type === ActionEntityTypes.detal) {
          nameArea += 'База деталей';
        }
      }
      return {
        nameArea,
        searchResult: row.name
      };
    });
  } catch (err) {
    console.error(err);
  }
};
</script>

<style scoped>
.header__search {
  width: 533px;
  & div.search-yui-kit {
    height: 40px !important;
  }
}
</style>
