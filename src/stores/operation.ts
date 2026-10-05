import useOperation from '@/api/operation';
import type { IOperationTypeStaticParams } from '@/stores/interfaces/operation/interface';
import { isAbortError, showMessage } from '@/utils';
import { isHttpError } from '@pksep/reqi';
import {
  CheckNameUniqueOperationDtoZodType,
  CreateTypeOperationDto,
  ITypeOperationInWork,
  ModelOperation,
  ModelTypeOperation,
  StockOrderType,
  UpdateTypeOperationDto
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const operationApi = useOperation();

/** Сохраняет прежний null-результат старого Req при HTTP-ошибке. */
const requestOperationOrNull = async <T>(
  request: Promise<T>
): Promise<T | null> => {
  try {
    // Успешный ответ передаём действию store без преобразования.
    return await request;
  } catch (error: unknown) {
    // Старый Req возвращал null при неуспешном HTTP-ответе.
    if (isHttpError(error)) return null;

    // Сетевую ошибку сообщаем пользователю так же, как старый Req.
    if (!isAbortError(error)) {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }

    // Прерываем действие после сетевой ошибки или отмены запроса.
    throw error;
  }
};

export const useOperationStore = defineStore('operation', {
  state: () => ({
    _typeOperations: [] as ModelTypeOperation[],
    _operationNewList: []
  }),
  getters: {
    getTypeOperations: state => state._typeOperations,
    allOperationNewList: state => state._operationNewList
  },
  actions: {
    /** Создаёт тип операции и добавляет ответ в список store. */
    async createTypeOperation(data: CreateTypeOperationDto): Promise<void> {
      // Используем существующий метод API для создания типа операции.
      const res = await requestOperationOrNull(
        operationApi.fetchCreateTypeOperation(data)
      );

      // При отсутствии ответа сохраняем прежнее обновление списка с сервера.
      if (!res) {
        this.getAllTypeOperations();
      }

      // Сохраняем прежний порядок обновления локального списка.
      this.addNewTypeOperation(res);
    },
    /** Проверяет существование имени типа операции. */
    async checkNameExisting(
      data: CheckNameUniqueOperationDtoZodType
    ): Promise<number | null> {
      // Вызываем существующий API-метод проверки имени.
      const res = await requestOperationOrNull(
        operationApi.fetchCheckOperationNameExisting(data)
      );

      if (!res) return null;

      // Возвращаем найденный id вызывающему коду.
      return res;
    },
    /** Обновляет тип операции на сервере без локальной мутации. */
    async updateTypeOperation(data: UpdateTypeOperationDto): Promise<void> {
      // Отправляем DTO через существующий API-метод.
      const res = await requestOperationOrNull(
        operationApi.fetchUpdateTypeOperation(data)
      );

      // При отсутствии ответа сохраняем прежнюю перезагрузку списка.
      if (!res) {
        this.getAllTypeOperations();
        return;
      }
    },
    async getAllTypeOperations(light = false): Promise<ModelTypeOperation[]> {
      const res = await useOperation().getAllTypeOperations(light);
      if (!res) return null;

      this.addListTypeOperations(res);
      return res;
    },
    /** Загружает типы операций со статистикой для выбранного вида работ. */
    async getAllTypeOperationsStatic({
      forWorking = StockOrderType.metall
    }: IOperationTypeStaticParams): Promise<ITypeOperationInWork[] | null> {
      // Передаём вид работ существующему API-методу статистики.
      const res = await requestOperationOrNull(
        operationApi.fetchGetAllTypeOperationsStatic(forWorking)
      );

      if (!res) return null;

      // Сохраняем прежнее обновление списка типов в store.
      this.addListTypeOperations(res);
      return res;
    },
    /** Архивирует тип операции и удаляет его из локального списка. */
    async deleteTypeOperation(id: number): Promise<ModelTypeOperation | null> {
      // Архивируем тип через существующий API-метод.
      const res = await requestOperationOrNull(
        operationApi.fetchDeleteTypeOperation(id)
      );

      if (!res) return null;

      // Меняем локальный список только после успешного ответа.
      this.deleteTypeOperationMutation(id);
      return res;
    },
    /** Получает операцию по идентификатору. */
    async fetchOneOperationById(id: number): Promise<ModelOperation | null> {
      // Загружаем операцию через существующий API-метод.
      const res = await requestOperationOrNull(
        operationApi.fetchOneOperationById(id)
      );

      if (!res) return null;

      // Возвращаем ответ без преобразования.
      return res;
    },

    /** Архивирует операцию и удаляет её из локального списка. */
    async banOperation(id: number): Promise<void> {
      // Сервер возвращает id архивированной операции.
      const res = await requestOperationOrNull(
        operationApi.fetchBanOperation(id)
      );

      if (!res) return null;

      // Сохраняем прежнюю условную мутацию после успешного ответа.
      this.banOperationMuttation(id);
    },
    /** Создаёт операцию с документами и добавляет её в локальный список. */
    async createOperation(data: FormData): Promise<ModelOperation | null> {
      // API-метод передаёт FormData без ручной JSON-сериализации.
      const result = await requestOperationOrNull(
        operationApi.createOperation(data)
      );

      if (!result) return null;

      // Сохраняем прежнее добавление операции после успешного ответа.
      this.addNewOperationToList(result);
      return result;
    },
    async updateOperation(data: FormData): Promise<ModelOperation | null> {
      const result = await useOperation().updateOperation(data);

      if (!result) return null;
      this.updateOperationToList(result);

      return result;
    },
    addNewTypeOperation(to) {
      this._typeOperations.push(to);
    },
    addListTypeOperations(operations) {
      this._typeOperations = operations;
    },
    deleteTypeOperationMutation(id) {
      this._typeOperations = this._typeOperations.filter(to => to.id != id);
    },
    addNewOperationToList(operation) {
      this._operationNewList.push(operation);
    },
    banOperationMuttation(id) {
      this._operationNewList = this._operationNewList.filter(op => op.id != id);
    },
    allOperationMutations(data) {
      this._operationNewList = data;
    },
    updateOperationToList(operation) {
      for (let inx = 0; inx < this._operationNewList.length; inx++) {
        if (this._operationNewList[inx].id == operation.id)
          this._operationNewList[inx] = operation;
      }
    },
    removeOperationStorage() {
      this._operationNewList = [];
    }
  }
});
