import { beforeEach, describe, expect, it, vi } from 'vitest';
import useShipments from '@/api/shipments';
import serverApi from '@/utils/api/server-api';
import { statusShipment } from '@pksep/zod-shared';

vi.mock('@/utils/api/server-api', () => ({
  default: { put: vi.fn(), get: vi.fn() }
}));

describe('Shipment ready-to-ship quantity API', () => {
  beforeEach((): void => {
    vi.resetAllMocks();
  });

  it('returns the actual status instead of assuming readiness was accepted', async (): Promise<void> => {
    const response = {
      id: 17,
      status: statusShipment.overbue,
      ready_to_ship_quantity: 0,
      available_ready_to_ship_quantity: 0
    };
    vi.mocked(serverApi.put).mockResolvedValue(response);
    await expect(
      useShipments().fetchUpdateReadyToShipStatus(17, true)
    ).resolves.toEqual(response);
    expect(serverApi.put).toHaveBeenCalledWith(
      '/shipments/status/ready-to-ship/17',
      { readyToShip: true },
      { parsed: true }
    );
  });

  it('sends a separate PUT and returns the parsed server value', async (): Promise<void> => {
    vi.mocked(serverApi.put).mockResolvedValue({
      id: 17,
      ready_to_ship_quantity: 3
    });
    const result = await useShipments().fetchSetReadyToShipQuantity(17, 3);
    expect(serverApi.put).toHaveBeenCalledWith(
      '/shipments/ready-to-ship-quantity/17',
      { readyToShipQuantity: 3 },
      { parsed: true }
    );
    expect(result).toEqual({ id: 17, ready_to_ship_quantity: 3 });
  });

  it.each([
    undefined,
    'OK',
    { id: 17 },
    { id: 99, ready_to_ship_quantity: 3 },
    { id: 17, ready_to_ship_quantity: -1 }
  ])('rejects an unexpected response %p', async (response): Promise<void> => {
    vi.mocked(serverApi.put).mockResolvedValue(response);
    await expect(
      useShipments().fetchSetReadyToShipQuantity(17, 3)
    ).rejects.toThrow('Некорректный ответ');
  });

  it('propagates failed requests for the form to handle', async (): Promise<void> => {
    const error = new Error('Request failed');
    vi.mocked(serverApi.put).mockRejectedValue(error);
    await expect(
      useShipments().fetchSetReadyToShipQuantity(17, 3)
    ).rejects.toBe(error);
  });

  it('loads availability from the server rather than the visible table', async (): Promise<void> => {
    const current = {
      id: 17,
      kol: 2,
      status: statusShipment.readyToShip,
      ready_to_ship_quantity: 1,
      freeQuantity: 1,
      availableQuantity: 1
    };
    vi.mocked(serverApi.get).mockResolvedValue(current);
    await expect(
      useShipments().fetchReadyToShipQuantityAvailability(17)
    ).resolves.toEqual(current);
    expect(serverApi.get).toHaveBeenCalledWith(
      '/shipments/ready-to-ship-quantity/17',
      { parsed: true }
    );
  });

  it.each([
    undefined,
    'OK',
    { id: 17 },
    {
      id: 17,
      kol: 2,
      status: statusShipment.readyToShip,
      ready_to_ship_quantity: 0,
      freeQuantity: 3,
      availableQuantity: 3
    },
    {
      id: 17,
      kol: 2,
      status: statusShipment.readyToShip,
      ready_to_ship_quantity: 0,
      freeQuantity: 0,
      availableQuantity: -1
    }
  ])('rejects invalid availability %p', async (response): Promise<void> => {
    vi.mocked(serverApi.get).mockResolvedValue(response);
    await expect(
      useShipments().fetchReadyToShipQuantityAvailability(17)
    ).rejects.toThrow('Некорректный ответ');
  });

  it('returns free stock above demand separately from selectable quantity', async (): Promise<void> => {
    vi.mocked(serverApi.get).mockResolvedValue({
      id: 17,
      kol: 2,
      status: statusShipment.readyToShip,
      ready_to_ship_quantity: 1,
      freeQuantity: 9,
      availableQuantity: 2
    });
    expect(
      await useShipments().fetchReadyToShipQuantityAvailability(17)
    ).toMatchObject({
      freeQuantity: 9,
      availableQuantity: 2
    });
  });

  it.each([undefined, -1, 1.5, '2', 1])(
    'rejects missing, invalid or inconsistent free stock %p',
    async (freeQuantity): Promise<void> => {
      vi.mocked(serverApi.get).mockResolvedValue({
        id: 17,
        kol: 2,
        status: statusShipment.readyToShip,
        ready_to_ship_quantity: 1,
        freeQuantity,
        availableQuantity: 2
      });
      await expect(
        useShipments().fetchReadyToShipQuantityAvailability(17)
      ).rejects.toThrow('Некорректный ответ');
    }
  );
});
