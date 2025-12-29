import { workshopApi } from '../workshop';
import { apiClient } from '../client';

// Mock the API client
jest.mock('../client', () => ({
    apiClient: {
        get: jest.fn(),
        post: jest.fn(),
        patch: jest.fn(),
        delete: jest.fn(),
    },
}));

describe('workshopApi', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getWorkOrders', () => {
        it('should fetch work orders with correct params', async () => {
            const mockResponse = {
                data: {
                    results: [{ id: '1', title: 'Test Order' }],
                    count: 1,
                },
            };
            (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

            const params = { status: 'pending', page: 1 };
            const result = await workshopApi.getWorkOrders(params);

            expect(apiClient.get).toHaveBeenCalledWith(
                expect.stringContaining('/workshop/work-orders/')
            );
            expect(apiClient.get).toHaveBeenCalledWith(
                expect.stringContaining('status=pending')
            );
            expect(result).toEqual(mockResponse);
        });
    });

    describe('updateWorkOrder', () => {
        it('should update work order status', async () => {
            const mockResponse = {
                data: { id: '1', status: 'in_progress' },
            };
            (apiClient.patch as jest.Mock).mockResolvedValue(mockResponse);

            const id = '1';
            const data = { status: 'in_progress' as const };
            const result = await workshopApi.updateWorkOrder(id, data);

            expect(apiClient.patch).toHaveBeenCalledWith(
                `/workshop/work-orders/${id}/`,
                data
            );
            expect(result).toEqual(mockResponse);
        });
    });
});
