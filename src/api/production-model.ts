import serverApi from '@/utils/api/server-api';
import {
  ProductionModelSnapshotSchema,
  type ProductionModelSnapshot,
  type SaveProductionModel
} from '@pksep/zod-shared/dist/production-model';

/** Читает общую планировку и проверяет версию контракта перед отображением. */
export const fetchProductionModel =
  async (): Promise<ProductionModelSnapshot> => {
    const response: unknown = await serverApi.get('/production-model/layout', {
      parsed: true
    });

    return ProductionModelSnapshotSchema.parse(response);
  };

/** Передаёт ревизию для защиты от перезаписи изменений другого пользователя. */
export const saveProductionModel = async (
  payload: SaveProductionModel
): Promise<ProductionModelSnapshot> => {
  const response: unknown = await serverApi.put(
    '/production-model/layout',
    payload,
    { parsed: true }
  );

  return ProductionModelSnapshotSchema.parse(response);
};
