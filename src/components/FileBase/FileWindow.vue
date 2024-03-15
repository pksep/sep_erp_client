<template>
  <div>
    <div class="type-issue">
      <span @click="(e) => getType('all', e.target)" ref="allFilesLink"
        >Все {{ `(${allFilesCount})` }}</span
      >
      <span @click="(e) => getType('ban', e.target)"
        >Архив {{ `(${bannedFilesCount || ''})` }}</span
      >
      <span @click="(e) => getType('DXF', e.target)">DXF</span>
      <span @click="(e) => getType('noInstans', e.target)">Неприсвоенные</span>
      <span @click="(e) => getType('NonType', e.target)">Без типа</span>
    </div>
    <div class="type-issue">
      <span @click="(e) => getType('МД', e.target)">Медиа (тип МД)</span>
      <span @click="(e) => getType('КД', e.target)"
        >Конструкторская документация (тип КД)</span
      >
      <span @click="(e) => getType('ЧЖ', e.target)">Чертижи (тип ЧЖ)</span>
      <span @click="(e) => getType('СД', e.target)"
        >Сопутствующие документы (тип СД)</span
      >
    </div>

    <div class="scroll-table" style="height: 600px">
      <Tables
        v-if="nowType == 'all'"
        :documents="allFiles"
        search_data=""
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keySearch"
      />
      <Tables
        v-if="nowType == 'ban'"
        :documents="banFiles"
        search_data=""
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keyBanSearch"
      />
      <Tables
        v-if="nowType == 'typesFile'"
        search_data=""
        :documents="filesByParams"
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
      'allFilesCount',
      'bannedFilesCount',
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
    getType(types, e = this.targetLink, id = null) {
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
          this.fetchFiles({
            currentPage: this.currentPage,
            searchString: this.searchData,
          });
          break;
        case 'ban':
          this.nowType = 'ban';
          this.fetchBannedFiles({
            currentPage: this.currentPage,
            searchString: this.searchData,
          });
          break;
        case 'noInstans':
          this.nowType = 'typesFile';
          this.currentParam = 'noInstans';
          this.fetchFilesByParams({
            currentPage: this.currentPage,
            currentParam: this.currentParam,
          });
          break;
        case 'NonType':
          this.nowType = 'typesFile';
          this.currentParam = 'NonType';
          this.fetchFilesByParams({
            currentPage: this.currentPage,
            currentParam: this.currentParam,
          });
          break;
        default:
          this.nowType = 'typesFile';
          this.currentParam = types;
          this.fetchFilesByParams({
            currentPage: this.currentPage,
            currentParam: this.currentParam,
          });
          break;
      }
      this.$emit('changeEnv', { nowType: this.nowType });
    },
    keySearch(str) {
      this.cleaerAllFiles();
      this.searchData = str;
      if (this.nowType == 'all')
        this.searchToFiles({
          searchString: this.searchData,
          currentPage: this.currentPage,
        });
      else {
        this.searchToFilesBuParams({
          searchString: this.searchData,
          currentPage: this.currentPage,
          currentParam: this.currentParam,
        });
      }
    },
    keyBanSearch(str) {
      this.cleaerAllFiles();
      this.searchData = str;
      this.searchToBanFiles({
        searchString: this.searchData,
        currentPage: this.currentPage,
      });
    },
    handleScroll(event) {
      if (this.isScrolling) return;
      this.isScrolling = true;

      const scrollBlock = event.target;
      const scrollBottom =
        scrollBlock.scrollHeight -
        scrollBlock.scrollTop -
        scrollBlock.clientHeight;
      const currentScrollTop = scrollBlock.scrollTop;

      let fetchFunction;
      let comparisonCount;
      let currentArray;

      switch (this.nowType) {
        case 'all':
          fetchFunction = this.fetchFiles;
          comparisonCount = this.allFilesCount;
          currentArray = this.allFiles;
          break;
        case 'ban':
          fetchFunction = this.fetchBannedFiles;
          comparisonCount = this.bannedFilesCount;
          currentArray = this.banFiles;
          break;
        case 'typesFile':
          fetchFunction = this.fetchFilesByParams;
          comparisonCount = this.filesByParamsCount;
          currentArray = this.filesByParams;
          break;
        default:
          this.isScrolling = false;
          return;
      }
      const shoouldFetchFiles =
        scrollBottom < scrollBlock.clientHeight * 0.1 &&
        comparisonCount > currentArray.length;
      shoouldFetchFiles
        ? setTimeout(() => {
            this.currentPage++;
            fetchFunction({
              currentPage: this.currentPage,
              currentParam: this.currentParam,
              searchString: this.searchData,
            }).then(() => {
              this.scrollUp(currentScrollTop);
              this.isScrolling = false;
            });
          }, 200)
        : (this.isScrolling = false);
    },
    scrollUp(savedScrollTop) {
      const scrollBlock = this.$el.querySelector('.scroll-table');
      scrollBlock.scrollTop = savedScrollTop;
    },
  },
  async mounted() {
    this.targetLink = this.$refs.allFilesLink;
    this.loader = true;
    this.getType('all');
    await this.fetchFiles({
      currentPage: this.currentPage,
      searchString: this.searchData,
    });

    this.loader = false;

    const scrollBlock = this.$el.querySelector('.scroll-table');
    scrollBlock.addEventListener('scroll', this.handleScroll);
  },
  beforeDestroy() {
    const scrollBlock = this.$el.querySelector('.scroll-table');
    scrollBlock.removeEventListener('scroll', this.handleScroll);
  },
};
</script>
