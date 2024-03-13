<template>
  <div>
    <div class="type-issue">
      <span @click="(e) => getType('all', e.target)" ref="allFilesLink"
        >Все {{ `(${allFilesCount})` }}</span
      >
      <span @click="(e) => getType('ban', e.target)"
        >Архив {{ `(${bannedFilesCount || ''})` }}</span
      >
      <span @click="(e) => getType('dxf', e.target)">DXF</span>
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
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keySearch"
      />
      <Tables
        v-if="nowType == 'ban'"
        :documents="banFiles"
        @pushFile="getFilesToClick"
        @dbPushFile="dbPushFile"
        @keySearch="keyBanSearch"
      />
      <Tables
        v-if="nowType == 'typesFile'"
        :documents="arrFileGet"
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
      targetLink: null,
      nowType: 'all',
      arrFileGet: [],
      searchToArr: [],
      nowFileType: '',
      searchFileType: '',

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
    ]),
  },
  components: {
    Tables,
  },
  methods: {
    ...mapActions(['fetchFiles', 'fetchBannedFiles']),
    ...mapMutations(['searchToFiles', 'searchToBanFiles', 'cleaerAllFiles']),
    getFilesToClick(file) {
      this.$emit('getFilesToClick', file);
    },
    dbPushFile(file) {
      this.$emit('dbPushFile', file);
    },
    getType(types, e = this.targetLink, id = null) {
      this.cleaerAllFiles();
      if (this.targetLink) this.targetLink.style.color = 'black';

      this.targetLink = e;
      if (this.nowType == 'typesFile') this.nowFileType = types;
      this.targetLink.style.color = '#0c40dd';
      this.currentPage = 1;
      switch (types) {
        case 'all':
          this.nowType = 'all';
          this.fetchFiles(this.currentPage);
          break;
        case 'ban':
          this.nowType = 'ban';

          this.fetchBannedFiles(this.currentPage);
          break;
        case 'МД':
          this.nowType = 'typesFile';
          if (id)
            return (this.arrFileGet = this.arrFileGet.filter(
              (f) => f.id != id,
            ));
          this.arrFileGet = this.allFiles.filter((f) => f.type == 'МД');
          break;
        case 'КД':
          this.nowType = 'typesFile';
          if (id)
            return (this.arrFileGet = this.arrFileGet.filter(
              (f) => f.id != id,
            ));
          this.arrFileGet = this.allFiles.filter((f) => f.type == 'КД');
          break;
        case 'ЧЖ':
          this.nowType = 'typesFile';
          if (id)
            return (this.arrFileGet = this.arrFileGet.filter(
              (f) => f.id != id,
            ));
          this.arrFileGet = this.allFiles.filter((f) => f.type == 'ЧЖ');
          break;
        case 'СД':
          this.nowType = 'typesFile';
          if (id)
            return (this.arrFileGet = this.arrFileGet.filter(
              (f) => f.id != id,
            ));
          this.arrFileGet = this.allFiles.filter((f) => f.type == 'СД');
          break;
        case 'noInstans':
          this.nowType = 'typesFile';
          this.arrFileGet = this.allFiles.filter((f) => f.nameInstans == '');
          break;
        case 'dxf':
          this.nowType = 'typesFile';
          for (const f of this.allFiles) {
            if (
              f.name.split('.')[f.name.split('.').length - 1].toLowerCase() ==
                'dxf' ||
              f.type == 'DXF'
            )
              this.arrFileGet.push(f);
          }
          break;
        case 'NonType':
          this.nowType = 'typesFile';
          if (id) this.arrFileGet = this.arrFileGet.filter((f) => f.id != id);
          else this.arrFileGet = this.allFiles.filter((f) => f.type == '');
          break;
      }
      this.$emit('changeEnv', { nowType: this.nowType });
    },
    keySearch(str) {
      if (this.nowType == 'all') this.searchToFiles(String(str));
      if (!this.searchToArr.length) {
        this.searchToArr = this.arrFileGet;
        this.searchFileType = this.nowFileType;
      }

      this.arrFileGet = this.searchToArr;
      this.arrFileGet = this.arrFileGet.filter(
        (file) =>
          file.name.slice(0, str.length).toLowerCase() == str.toLowerCase(),
      );
    },
    keyBanSearch(str) {
      this.searchToBanFiles(str);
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

      switch (this.nowType) {
        case 'all':
          fetchFunction = this.fetchFiles;
          comparisonCount = this.allFilesCount;
          break;
        case 'ban':
          fetchFunction = this.fetchBannedFiles;
          comparisonCount = this.bannedFilesCount;
          break;
        default:
          this.isScrolling = false;
          return;
      }

      if (
        scrollBottom < scrollBlock.clientHeight * 0.1 &&
        comparisonCount > this.allFiles.length
      ) {
        setTimeout(() => {
          this.currentPage++;
          fetchFunction(this.currentPage).then(() => {
            this.scrollUp(currentScrollTop);
            this.isScrolling = false;
          });
        }, 200);
      } else {
        this.isScrolling = false;
      }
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
    await this.fetchFiles(this.currentPage);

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
