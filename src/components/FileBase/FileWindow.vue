<template>
  <div>
    <div class="type-issue">
      <span @click="(e) => getType('all', e.target)" ref="allFilesLink"
        >Все
      </span>
      <span @click="(e) => getType('ban', e.target)">Архив </span>
      <span @click="(e) => getType('DXF', e.target)">DXF</span>
      <span @click="(e) => getType('noInstans', e.target)">Неприсвоенные</span>
      <span @click="(e) => getType('NonType', e.target)">Без типа</span>
    </div>
    <div class="type-issue">
      <span @click="(e) => getType('МД', e.target)">Медиа (тип МД)</span>
      <span @click="(e) => getType('КД', e.target)"
        >Конструкторская документация (тип КД)</span
      >
      <span @click="(e) => getType('ЧЖ', e.target)">Чертежи (тип ЧЖ)</span>
      <span @click="(e) => getType('СД', e.target)"
        >Сопутствующие документы (тип СД)</span
      >
    </div>

    <div class="scroll-table" style="height: 600px">
      <Tables
        :documents="filesByParams"
        search_data=""
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keySearch"
      />
    </div>
    <Loader v-if="loader" />
  </div>
</template>
<script>
import Tables from '@/components/FileBase/Tables';
import { handleScroll } from '@/js/pagination';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  data() {
    return {
      searchData: '',
      targetLink: null,
      nowType: 'all',
      arrFileGet: [],
      searchToArr: [],
      nowFileType: '',
      searchFileType: '',
      currentParam: '',
      loader: false,
      isScrolling: false,
      currentPage: 1,
    };
  },
  computed: {
    ...mapGetters([
      'allFiles',
      'banFiles',
      'filesByParamsCount',
      'filesByParams',
    ]),
  },
  components: {
    Tables,
  },
  methods: {
    ...mapActions([
      'fetchFiles',
      'fetchBannedFiles',
      'fetchFilesByParams',
      'searchToFilesBuParams',
      'searchToFiles',
      'searchToBanFiles',
    ]),
    ...mapMutations([, 'cleaerAllFiles']),
    getFilesToClick(file) {
      this.$emit('getFilesToClick', file);
    },
    dbPushFile(file) {
      this.$emit('dbPushFile', file);
    },
    getType(types, e = this.targetLink) {
      this.loader = true;
      this.cleaerAllFiles();
      this.searchData = '';
      if (this.targetLink) this.targetLink.style.color = 'black';

      this.targetLink = e;
      if (this.nowType == 'typesFile') this.nowFileType = types;
      this.targetLink.style.color = '#0c40dd';
      this.currentPage = 1;
      switch (types) {
        case 'all':
          this.nowType = 'all';
          this.currentParam = 'all';
          break;
        case 'ban':
          this.nowType = 'ban';
          this.currentParam = 'ban';
          break;
        case 'noInstans':
          this.nowType = 'typesFile';
          this.currentParam = 'noInstans';
          break;
        case 'NonType':
          this.nowType = 'typesFile';
          this.currentParam = 'NonType';

          break;
        default:
          this.nowType = 'typesFile';
          this.currentParam = types;
          break;
      }
      this.fetchFilesByParams({
        ban: this.nowType === 'ban' ? true : false,
        currentPage: this.currentPage,
        currentParam: this.currentParam,
        searchString: this.searchData,
      }).then(() => {
        this.loader = false;
      });
      this.$emit('changeEnv', { nowType: this.nowType });
    },
    keySearch(str) {
      this.cleaerAllFiles();
      this.searchData = str;

      this.fetchFilesByParams({
        ban: this.nowType === 'ban' ? true : false,
        searchString: this.searchData,
        currentPage: this.currentPage,
        currentParam: this.currentParam,
      });
    },
    paginationFetch() {
      this.currentPage++;
      return this.fetchFilesByParams({
        ban: this.nowType === 'ban' ? true : false,
        currentPage: this.currentPage,
        currentParam: this.currentParam,
        searchString: this.searchData,
      });
    },
    changeScroll(parametr) {
      this.isScrolling = parametr;
    },
    callPagination(event) {
      handleScroll(
        event,
        this.paginationFetch,
        this.filesByParamsCount,
        this.filesByParams.length,
        this.changeScroll,
        this.isScrolling,
        '.scroll-table',
        this.$el,
      );
    },
  },
  async mounted() {
    this.targetLink = this.$refs.allFilesLink;
    this.loader = true;
    this.getType('all');
    this.fetchFilesByParams({
      ban: this.nowType === 'ban' ? true : false,
      currentPage: this.currentPage,
      currentParam: this.currentParam,
      searchString: this.searchData,
    });

    this.loader = false;

    const scrollBlock = this.$el.querySelector('.scroll-table');
    scrollBlock.addEventListener('scroll', this.callPagination);
  },
  beforeDestroy() {
    const scrollBlock = this.$el.querySelector('.scroll-table');
    scrollBlock.removeEventListener('scroll', this.callPagination);
  },
};
</script>
