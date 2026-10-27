import useInstrument from '@/api/instrument';
import type {
  TCreateNameInstrumentPayload,
  TUpdateNameInstrumentPayload
} from '@/api/interface/instrument.interface';
import {
  CheckNameInstrumentUniqueDtoZodType,
  CreateInstrumentDtoType,
  CreatePTInstrumentDtoType,
  IGetArchiveEntities,
  InstansTypeInstrument,
  InstrumentPaginationDtoType,
  ModelInstrument,
  ModelNameInstrument,
  ModelPInstrument,
  UpdatePTInstrumentDtoType,
  UpdateTInstrumentDtoType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';
import { showMessage } from '@/utils';

const instrumentApi = useInstrument();

export const useInstrumentStore = defineStore('instrument', {
  state: () => ({
    _InstrumentType: [],
    _subtypeIntstrument: [],
    _instrument: [],

    _subtypeInstrumentCount: 0,
    _instrumentCount: 0,
    _InstrumentTypeCount: 0,

    _nameInstrument: null,
    _tmpAttention: [],
    _instansTInstrument: [],
    _instansPTInstrument: [],
    _linkId: 0,
    _searchTypeInst: [],
    _searchPTypeInst: [],
    _searchNameInst: []
  }),
  getters: {
    allTypeInstrumentCount: state => state._InstrumentTypeCount,
    allSubtypeInstrumentCount: state => state._subtypeInstrumentCount,
    allInstrumentCount: state => state._instrumentCount,
    allTypeInstrument: state => state._InstrumentType,
    allSubtypeInstrument: state => state._subtypeIntstrument,
    allInstruments: state => state._instrument,
    getOneNameInstrument: state => state._nameInstrument,
    getLinkIdInstrument: state => state._linkId
  },
  actions: {
    /** Загружает все типы инструмента и оснастки. */
    async fetchAllInstrumentsType(): Promise<void> {
      // Обновляем справочник только после успешного ответа.
      const res = await instrumentApi.fetchAllInstrumentTypes();
      if (!res) return null;

      this.addAllTInstrument(res);
    },

    /** Проверяет имя карточки инструмента. */
    async checkNameUniq(name: string): Promise<number> {
      // API сохраняет прежнее удаление пробелов по краям.
      const res = await instrumentApi.fetchCheckNameInstrument(name);
      if (!res) return 0;

      return res;
    },

    /** Проверяет уникальность имени типа или подтипа. */
    async checkNameExisting(
      data: CheckNameInstrumentUniqueDtoZodType
    ): Promise<number> {
      // Переиспользуем существующую каноническую проверку.
      const res = await instrumentApi.fetchCheckInstrumentNameExisting(data);
      if (!res) return null;

      return res;
    },
    /** Создаёт тип инструмента и обновляет локальный список. */
    async addNewTInstrument(data: CreateInstrumentDtoType): Promise<void> {
      // Отправляем исходный DTO через готовый API-метод.
      const res = await instrumentApi.fetchCreateInstrumentType(data);

      if (!res) return null;

      this.fetchAllInstrumentsType();
      this.addOneTInstrument(res);
      showMessage('', 'Тип успешно создан', 's');
    },
    /** Обновляет тип инструмента и перезагружает справочник. */
    async updateTInstrument(data: UpdateTInstrumentDtoType): Promise<void> {
      // Сохраняем тип на сервере до обновления списка.
      const res = await instrumentApi.fetchUpdateInstrumentType(data);

      if (!res) return null;

      this.fetchAllInstrumentsType();
      showMessage('', 'Тип успешно обновлен', 's');
    },
    /** Загружает страницу типов инструмента. */
    async fetchAllTypeInstrumentPagination(
      data: InstrumentPaginationDtoType & { instans: InstansTypeInstrument }
    ): Promise<void> {
      // Сохраняем прежнюю нормализацию объекта фильтров store.
      data.instance_type = data.instans || 0;
      delete data.instans;

      const res = await instrumentApi.fetchTypeInstrumentPagination(data);
      if (data.page === 0) {
        this.setAllTypeInstrumentPagination(res);
      } else {
        if (res.rows.length === 0) {
          this._InstrumentTypeCount = this._InstrumentType?.length || 0;
        } else {
          this.pushAllTypeInstrumentPagination(res);
        }
      }
    },
    /**
     * Загружает страницу подтипов инструмента и корректирует count,
     * если API вернул пустую страницу при завышенном общем количестве.
     * @param data Параметры пагинации и фильтрации подтипов инструмента.
     */
    async fetchAllSubtypeInstrumentPagination(
      data: InstrumentPaginationDtoType & { instans: InstansTypeInstrument }
    ): Promise<void> {
      // Приводим значение instance к полю, которое ожидает API.
      data.instance_type = data.instans || 0;
      // Удаляем UI-поле, чтобы не отправлять его на backend.
      delete data.instans;
      const res = await instrumentApi.fetchSubtypeInstrumentPagination(data);
      if (data.page === 0) {
        // Первая страница полностью заменяет текущий список.
        this.setAllSubtypeInstrumentPagination(res);
      } else {
        if (res.rows.length === 0) {
          // Если следующая страница пустая, ограничиваем count фактической длиной.
          this._subtypeInstrumentCount = this._subtypeIntstrument?.length || 0;
        } else {
          // Непустые страницы добавляем к уже загруженным данным.
          this.pushAllSubtypeInstrumentPagination(res);
        }
      }
    },
    /**
     * Загружает страницу инструментов и корректирует count,
     * если API вернул пустую страницу при завышенном общем количестве.
     * @param data Параметры пагинации и фильтрации инструментов.
     */
    async fetchAllInstrumentPagination(
      data: InstrumentPaginationDtoType & { instans: InstansTypeInstrument }
    ): Promise<void> {
      // Приводим значение instance к полю, которое ожидает API.
      data.instance_type = data.instans || 0;
      // Удаляем UI-поле, чтобы не отправлять его на backend.
      delete data.instans;
      const res = await instrumentApi.fetchInstrumentPagination(data);

      if (data.page === 0) {
        // Первая страница полностью заменяет текущий список.
        this.setAllInstrumentPagination(res);
        // Сбрасываем выбранный инструмент после обновления основной страницы.
        this.addOneNameInstrument(null);
      } else {
        if (res.rows.length === 0) {
          // Если следующая страница пустая, ограничиваем count фактической длиной.
          this._instrumentCount = this._instrument?.length || 0;
        } else {
          // Непустые страницы добавляем к уже загруженным данным.
          this.pushAllInstrumentPagination(res);
        }
      }
    },
    /** Создаёт подтип инструмента и добавляет его в список. */
    async addNewPTInstrument(data: CreatePTInstrumentDtoType): Promise<void> {
      // Передаём тот же DTO серверному методу создания подтипа.
      const res = await instrumentApi.fetchCreateInstrumentSubtype(data);

      if (!res) return null;

      this.addOnePTInstrument(res);
      showMessage('', 'Подтип успешно создан', 's');
    },

    /** Обновляет подтип инструмента и его локальную запись. */
    async updatePTInstryment(data: UpdatePTInstrumentDtoType): Promise<void> {
      // Сохраняем прежний порядок обновления store и справочника.
      const res = await instrumentApi.fetchUpdateInstrumentSubtype(data);

      if (!res) return null;

      this.updatePTInstrument(res);
      this.fetchAllInstrumentsType();
      showMessage('', 'Подтип успешно обновлен', 's');
    },
    /** Загружает наименования выбранного подтипа. */
    async getAllPTInstances(id: number): Promise<void> {
      // Получаем подтип со связанными наименованиями.
      const res = await instrumentApi.fetchOneInstrumentSubtype(id);
      if (!res) return null;

      this.getAllName(res);
    },

    /** Загружает все активные подтипы инструмента. */
    async fetchAllInstrumentsSubtype(): Promise<void> {
      // Обновляем список после ответа сервера.
      const res = await instrumentApi.fetchAllInstrumentSubtypes();
      if (!res) return null;

      this.pushPTInstrumentList(res);
    },
    /** Создаёт карточку инструмента с возможными вложениями. */
    async addNameInstrument(
      data: TCreateNameInstrumentPayload
    ): Promise<ModelNameInstrument> {
      // FormData передаётся без преобразования, как в старом Req.
      const res = await instrumentApi.fetchCreateNameInstrument(data);

      if (!res) return null;

      this.fetchAllInstrumentsType();
      this.fetchAllInstruments();
      return res;
    },
    /** Загружает карточку инструмента по идентификатору. */
    async fetchOneNameInstrument(id: number): Promise<ModelNameInstrument> {
      // Локально сохраняем тот же объект карточки.
      const result = await instrumentApi.fetchNameInstrumentById(id);
      this.addOneNameInstrument(result);
      return result;
    },

    /** Возвращает выбранный тип инструмента. */
    async getOneInstrumentType(_id: number): Promise<ModelInstrument> {
      // Используем готовый метод чтения типа.
      const res = await instrumentApi.fetchOneInstrumentType(_id);
      if (!res) return null;

      return res;
    },
    /** Возвращает выбранный подтип инструмента. */
    async getOneInstrumentSubType(_id: number): Promise<ModelPInstrument> {
      // Используем готовый метод чтения подтипа.
      const res = await instrumentApi.fetchOneInstrumentSubtype(_id);
      if (!res) return null;

      return res;
    },
    /** Обновляет карточку инструмента с вложениями. */
    async updateNameInstrument(
      data: TUpdateNameInstrumentPayload
    ): Promise<ModelNameInstrument> {
      // Передаём исходное тело запроса серверному interceptor.
      const res = await instrumentApi.fetchUpdateNameInstrument(data);

      if (!res) return null;
      return res;
    },
    /** Архивирует карточку инструмента и скрывает её в списке. */
    async banNameInstrument(id: number): Promise<void> {
      // Уведомление и локальную мутацию выполняем после ответа сервера.
      const res = await instrumentApi.fetchArchiveNameInstrument(id);
      if (!res) return null;

      // Не меняем состояние клиента при неуспешном ответе.
      if (!res) return;

      // Сохраняем прежние уведомление и очистку store после успеха.
      showMessage('Успешно', 'Инструмент успешно перенесён в архив', 's');
      this._nameInstrument = null;
      this.hideNameInstrument(id);

      // Родитель использует результат для сброса локального выбора.
      return;
    },
    /** Загружает все активные карточки инструмента. */
    async fetchAllInstruments(): Promise<void> {
      // Заменяем локальный список ответом сервера.
      const res = await instrumentApi.fetchAllNameInstruments();

      if (!res) return null;

      this.pushAllNameInstrument(res);
    },
    /** Загружает архивные карточки инструмента по строке поиска. */
    async getAllNameInstrumentArchive(
      data: IGetArchiveEntities
    ): Promise<void> {
      // Ответ архива сохраняет короткий формат записей.
      const res = await instrumentApi.fetchArchivedNameInstruments(data);

      if (!res) return null;

      this.pushAllNameInstrument(res);
    },

    /** Архивирует тип инструмента и удаляет его из локального списка. */
    async banTInstrumen(id: number): Promise<ModelInstrument> {
      // Локальную мутацию оставляем после успешного ответа.
      const res = await instrumentApi.fetchDeleteInstrumentType(id);
      if (!res) return null;

      this.removeTInstrument(id);

      return res;
    },

    /** Архивирует подтип инструмента и удаляет его из локального списка. */
    async banPTInstrumen(id: number): Promise<ModelPInstrument> {
      // Локальную мутацию оставляем после успешного ответа.
      const res = await instrumentApi.fetchDeleteInstrumentSubtype(id);
      if (!res) return null;

      this.removePTInstrument(id);

      return res;
    },
    pushAllNameInstrument(data) {
      this._instrument = data;
    },
    pushPTInstrumentList(data) {
      this._subtypeIntstrument = data;
    },
    pushAllInstrumentPagination(data) {
      this._instrument = this._instrument.concat(data.rows);
      this._instrumentCount = data.count;
    },
    pushAllTypeInstrumentPagination(data) {
      this._InstrumentType = this._InstrumentType.concat(data.rows);
    },
    pushAllSubtypeInstrumentPagination(data) {
      this._subtypeIntstrument = this._subtypeIntstrument.concat(data.rows);
    },
    setAllInstrumentPagination(data) {
      this._instrument = data.rows;
      this._instrumentCount = data.count;
    },
    setAllTypeInstrumentPagination(data) {
      this._InstrumentType = data.rows;
      this._InstrumentTypeCount = data.count;
    },
    setAllSubtypeInstrumentPagination(data) {
      this._subtypeIntstrument = data.rows;
      this._subtypeInstrumentCount = data.count;
    },
    clearTypeInstrument() {
      this._InstrumentType = [];
      this._InstrumentTypeCount = 0;
    },
    clearSubtypeInstrument() {
      this._subtypeIntstrument = [];
      this._subtypeInstrumentCount = 0;
    },
    clearInstrument() {
      this._instrument = [];
      this._InstrumentTypeCount = 0;
    },
    hideNameInstrument(id) {
      this._instrument = this._instrument.filter(inst => inst.id != id);
      // Найти родителя и удалиться из него
      this._InstrumentType.map(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this._instansTInstrument.map(el => {
        el.nameInstruments = el.nameInstruments.filter(e => e.id != id);
      });
      this._subtypeIntstrument.map(el => {
        el.nameInstrument = el.nameInstrument.filter(e => e.id != id);
      });
    },
    addOneNameInstrument(nameInstrument) {
      this._nameInstrument = nameInstrument;
    },
    getAllName(data) {
      this._instrument = data.nameInstrument.filter(
        nameInstrument => !nameInstrument.ban
      );
    },
    addAllTInstrument(instruments) {
      this._InstrumentType = instruments;
    },
    addOneTInstrument(instrument) {
      this._InstrumentType.push(instrument);
    },
    removeTInstrument(id) {
      this._InstrumentType = this._InstrumentType.filter(
        instr => instr.id != id
      );
    },
    addOnePTInstrument(PTInstrument) {
      if (!this._subtypeIntstrument) this._subtypeIntstrument = [];
      this._subtypeIntstrument.push(PTInstrument);
    },
    filterAllpInstrument(instrument) {
      if (!instrument.pInstruments) {
        this._subtypeIntstrument = [];
      } else {
        this._subtypeIntstrument = instrument.pInstruments;
      }
      if (!instrument.nameInstruments) {
        this._instrument = [];
      } else {
        this._instrument = instrument.nameInstruments.filter(el => !el.ban);
      }
    },
    removePTInstrument(id) {
      this._subtypeIntstrument = this._subtypeIntstrument.filter(
        pI => pI.id != id
      );
    },
    updatePTInstrument(result) {
      this._subtypeIntstrument = this._subtypeIntstrument.map(pt =>
        pt.id == result.id ? result : pt
      );
    },
    getInstansTools(instance_type) {
      this._searchTypeInst = [];
      this._searchPTypeInst = [];
      this._searchNameInst = [];

      if (instance_type == 0) {
        this._InstrumentType = this._instansTInstrument;
        this._subtypeIntstrument = this._instansPTInstrument;
        this._instrument = [];
        this._subtypeIntstrument.forEach(el => {
          el.nameInstrument.forEach(name => {
            if (!name.ban) this._instrument.push(name);
          });
        });
        this._linkId = 0;
        return 0;
      }
      if (this._instansTInstrument.length == 0)
        this._instansTInstrument = this._InstrumentType;
      if (this._instansPTInstrument.length == 0)
        this._instansPTInstrument = this._subtypeIntstrument;

      this._linkId = instance_type;

      this._InstrumentType = this._instansTInstrument.filter(
        inst => inst.instance_type == instance_type
      );
      if (
        this._instansPTInstrument.length &&
        this._instansPTInstrument[0].instruments.length
      ) {
        this._subtypeIntstrument = this._instansPTInstrument.filter(
          inst => inst.instruments[0].instance_type == instance_type
        );
      }

      this._instrument = [];
      this._subtypeIntstrument.forEach(el => {
        el.nameInstrument.forEach(name => {
          if (!name.ban) this._instrument.push(name);
        });
      });
    },
    searchTypeInst(inst) {
      if (!this._searchTypeInst.length)
        this._searchTypeInst = this._InstrumentType;

      this._InstrumentType = this._searchTypeInst;
      if (!inst) return;

      this._InstrumentType = this._InstrumentType.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchPTInst(inst) {
      if (!this._searchPTypeInst.length)
        this._searchPTypeInst = this._subtypeIntstrument;

      this._subtypeIntstrument = this._searchPTypeInst;
      if (!inst) return;

      this._subtypeIntstrument = this._subtypeIntstrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    searchNameInst(inst) {
      if (!this._searchNameInst.length) this._searchNameInst = this._instrument;

      this._instrument = this._searchNameInst;
      if (!inst) return;

      this._instrument = this._instrument.filter(
        t => t.name.slice(0, inst.length).toLowerCase() == inst.toLowerCase()
      );
    },
    clearCascheInstrument() {
      this._instrument = [];
      this._InstrumentType = [];
      this._subtypeIntstrument = [];
    }
  }
});
