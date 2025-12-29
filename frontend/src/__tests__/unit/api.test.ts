import { describe, it, expect, vi, beforeEach } from 'vitest';
import { designsApi } from '../../services/api/designs';
import { ordersApi } from '../../services/api/orders';
import { customersApi } from '../../services/api/customers';
import { communicationApi } from '../../services/api/communication';
import { catalogMetaApi } from '../../services/api/catalog-meta';

// Mock apiClient
vi.mock('../../services/api/client', () => ({
    apiClient: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
        delete: vi.fn(),
    },
}));

import { apiClient } from '../../services/api/client';

// =============================================
// Designs API Tests
// =============================================
describe('designsApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getDesigns', () => {
        it('should fetch designs with filters', async () => {
            const mockResponse = {
                data: {
                    results: [{ id: '1', title: 'Test Design' }],
                    count: 1,
                },
            };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            const result = await designsApi.getDesigns({ search: 'test' });

            expect(apiClient.get).toHaveBeenCalledWith('/designs/?search=test');
            expect(result).toEqual(mockResponse);
        });

        it('should fetch designs without filters', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await designsApi.getDesigns();

            expect(apiClient.get).toHaveBeenCalledWith('/designs/?');
        });
    });

    describe('getFeatured', () => {
        it('should fetch featured designs', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await designsApi.getFeatured(1, 10);

            expect(apiClient.get).toHaveBeenCalledWith('/designs/featured/?page=1&page_size=10');
        });
    });

    describe('getArchived', () => {
        it('should fetch archived designs', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await designsApi.getArchived(1, 20);

            expect(apiClient.get).toHaveBeenCalledWith('/designs/archived/?page=1&page_size=20');
        });
    });

    describe('createDesign', () => {
        it('should create design with FormData', async () => {
            const formData = new FormData();
            formData.append('title', 'New Design');
            const mockResponse = { data: { id: '1', title: 'New Design' } };
            (apiClient.post as any).mockResolvedValue(mockResponse);

            await designsApi.createDesign(formData);

            expect(apiClient.post).toHaveBeenCalledWith('/designs/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
        });
    });

    describe('bulkUpload', () => {
        it('should upload multiple designs', async () => {
            const formData = new FormData();
            const mockResponse = { data: { success: 5, failed: 0, errors: [] } };
            (apiClient.post as any).mockResolvedValue(mockResponse);

            await designsApi.bulkUpload(formData);

            expect(apiClient.post).toHaveBeenCalledWith('/designs/bulk-upload/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
        });
    });
});

// =============================================
// Orders API Tests
// =============================================
describe('ordersApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getOrders', () => {
        it('should fetch orders list', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await ordersApi.getOrders();

            expect(apiClient.get).toHaveBeenCalled();
        });
    });

    describe('createOrder', () => {
        it('should create new order', async () => {
            const orderData = { title: 'Test Order' };
            const mockResponse = { data: { id: '1', ...orderData } };
            (apiClient.post as any).mockResolvedValue(mockResponse);

            await ordersApi.createOrder(orderData as any);

            expect(apiClient.post).toHaveBeenCalled();
        });
    });
});

// =============================================
// Customers API Tests
// =============================================
describe('customersApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getCustomers', () => {
        it('should fetch customers list', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await customersApi.getAll();

            expect(apiClient.get).toHaveBeenCalled();
        });
    });

    describe('searchCustomers', () => {
        it('should search customers by query', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await customersApi.search({ search: 'test' });

            expect(apiClient.get).toHaveBeenCalled();
        });
    });
});

// =============================================
// Communication API Tests
// =============================================
describe('communicationApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getCommunications', () => {
        it('should fetch communications', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await communicationApi.getCommunications();

            expect(apiClient.get).toHaveBeenCalledWith('/communication/communications/', { params: undefined });
        });
    });

    describe('getMessages', () => {
        it('should fetch messages', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await communicationApi.getMessages();

            expect(apiClient.get).toHaveBeenCalledWith('/communication/messages/', { params: undefined });
        });
    });

    describe('createMessage', () => {
        it('should create new message', async () => {
            const messageData = { content: 'Test message' };
            const mockResponse = { data: { id: '1', ...messageData } };
            (apiClient.post as any).mockResolvedValue(mockResponse);

            await communicationApi.createMessage(messageData as any);

            expect(apiClient.post).toHaveBeenCalledWith('/communication/messages/', messageData);
        });
    });
});

// =============================================
// Catalog Meta API Tests
// =============================================
describe('catalogMetaApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getCategories', () => {
        it('should fetch categories', async () => {
            const mockResponse = { data: [] };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await catalogMetaApi.getCategories();

            expect(apiClient.get).toHaveBeenCalled();
        });
    });

    describe('getTags', () => {
        it('should fetch tags', async () => {
            const mockResponse = { data: [] };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await catalogMetaApi.getTags();

            expect(apiClient.get).toHaveBeenCalled();
        });
    });

    describe('getFamilies', () => {
        it('should fetch families', async () => {
            const mockResponse = { data: [] };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await catalogMetaApi.getFamilies();

            expect(apiClient.get).toHaveBeenCalled();
        });
    });
});
