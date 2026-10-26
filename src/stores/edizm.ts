import useMesaruments from '@/api/measurments';
import {
  CreateEdizmDtoZodType,
  ModelEdizm,
  ModelTypeEdizm,
  UpdateEdizmDtoZodType
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

export const useEdizmStore = defineStore('edizm', {
  state: () => ({
    _typeEdizm: [],
    _edizm: []
  }),
  getters: {
    allEdizm: state => state._edizm,
    allTypeEdizm: state => state._typeEdizm
  },
  actions: {
    async getAllEdizm(): Promise<ModelEdizm[]> {
      const edizm = await useMesaruments().getAllMesaruments();

      this.updateEdizm(edizm);

      return edizm;
    },

    /**
     * Загружает и сохраняет типы единиц измерения.
     * @returns Список типов единиц измерения.
     */
    async getAllTypeEdizm(): Promise<ModelTypeEdizm[]> {
      // Получаем типы единиц измерения через API-слой приложения.
      const eType = await useMesaruments().getAllTypeMesaruments();

      // Обновляем состояние store успешно загруженными данными.
      this.updateTypeEdizm(eType);
      return eType;
    },

    /** Создаёт единицу измерения и добавляет ответ сервера в список. */
    async createEdizm(edizm: CreateEdizmDtoZodType): Promise<void | null> {
      // API отправляет прежние поля серверному DTO.
      const res = await useMesaruments().createEdizm(edizm);
      if (!res) return null;

      // Успешно созданная единица добавляется без перезагрузки списка.
      this.addEdizm(res);
    },

    /** Вызывает прежний путь удаления и обновляет список при успехе. */
    async removeEdizm(id: number): Promise<Response | null> {
      // Сохраняем запрос к тому же пути и прежнюю проверку результата.
      const res = await useMesaruments().removeEdizm(id);

      if (!res) return null;

      // Перезагрузка списка остаётся фоновой, как в исходном действии.
      this.getAllEdizm();

      return res;
    },

    /** Обновляет единицу измерения в сервере и локальном списке. */
    async fetchUpdateEdizm(ez: UpdateEdizmDtoZodType): Promise<void | null> {
      // API передаёт прежние id, name и short_name.
      const res = await useMesaruments().updateEdizm(ez);
      if (!res) return null;

      // Локально меняем только отображаемые название и сокращение.
      this.updateEdizmOne(res);
    },

    /** Заменяет список типов единиц измерения. */
    updateTypeEdizm(edizm: ModelTypeEdizm[]): void {
      // Данные типов доступны всем потребителям store.
      this._typeEdizm = edizm;
    },

    /** Заменяет список единиц измерения. */
    updateEdizm(edizm: ModelEdizm[]): void {
      // Успешный ответ сервера становится текущим списком.
      this._edizm = edizm;
    },

    /** Добавляет созданную единицу в конец списка. */
    addEdizm(edizm: ModelEdizm): void {
      // Сохраняем прежний порядок элементов.
      this._edizm.push(edizm);
    },

    /** Меняет название и сокращение существующей единицы. */
    updateEdizmOne(ez: ModelEdizm): void {
      // Сохраняем исходный обход списка и изменение найденного объекта.
      this._edizm.map(ediz => {
        if (ediz.id == ez.id) {
          ediz.name = ez.name;
          ediz.short_name = ez.short_name;
        }
      });
    }
  }
});
