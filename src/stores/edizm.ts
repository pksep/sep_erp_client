import useMesaruments from '@/api/measurments';
import Req from '@/utils/req';
import { ModelEdizm, ModelTypeEdizm } from '@pksep/zod-shared';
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

    async removeEdizm(id: number) {
      const res = await Req(`api/settings/edizm/${id}`, {
        method: 'delete'
      });

      if (!res) return null;

      this.getAllEdizm();

      return res;
    },
    updateTypeEdizm(edizm) {
      this._typeEdizm = edizm;
    },
    updateEdizm(edizm) {
      this._edizm = edizm;
    },
    addEdizm(edizm) {
      this._edizm.push(edizm);
    },
    updateEdizmOne(ez) {
      this._edizm.map(ediz => {
        if (ediz.id == ez.id) {
          ediz.name = ez.name;
          ediz.short_name = ez.short_name;
        }
      });
    }
  }
});
