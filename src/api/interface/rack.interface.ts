import type {
  CreateRackDto,
  GetAllRacksDto,
  IPaginationReturnData,
  ModelRack,
  UpdateCellDto,
  UpdateRackDto
} from '@pksep/zod-shared';

/** Контракт запросов к существующим маршрутам стеллажей. */
export interface IRackApi {
  createRack(data: CreateRackDto): Promise<ModelRack>;
  updateRack(data: UpdateRackDto): Promise<ModelRack>;
  deleteDataByIds(data: UpdateCellDto): Promise<ModelRack>;
  addDataToCell(data: UpdateCellDto): Promise<ModelRack>;
  updateCell(data: UpdateRackDto): Promise<ModelRack>;
  getAllRacks(data: GetAllRacksDto): Promise<IPaginationReturnData<ModelRack>>;
  getOneRack(id: number): Promise<ModelRack | null>;
  banRack(id: number): Promise<ModelRack>;
}
