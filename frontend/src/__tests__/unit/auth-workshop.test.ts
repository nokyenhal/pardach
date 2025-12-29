import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authApi } from '../../services/api/auth';
import { workshopApi } from '../../services/api/workshop';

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
// Auth API Tests
// =============================================
describe('authApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('login', () => {
        it('should login with credentials', async () => {
            const credentials = { username: 'admin', password: 'password' };
            const mockResponse = {
                data: {
                    access: 'token123',
                    refresh: 'refresh123',
                    user: { id: '1', username: 'admin' },
                },
            };
            (apiClient.post as any).mockResolvedValue(mockResponse);

            const result = await authApi.login(credentials);

            expect(apiClient.post).toHaveBeenCalledWith('/auth/login/', credentials);
            expect(result).toEqual(mockResponse);
        });
    });

    describe('logout', () => {
        it('should call logout endpoint', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await authApi.logout();

            expect(apiClient.post).toHaveBeenCalledWith('/auth/logout/');
        });
    });

    describe('refreshToken', () => {
        it('should refresh token', async () => {
            const mockResponse = { data: { access: 'newtoken' } };
            (apiClient.post as any).mockResolvedValue(mockResponse);

            await authApi.refreshToken('oldrefresh');

            expect(apiClient.post).toHaveBeenCalledWith('/auth/token/refresh/', { refresh: 'oldrefresh' });
        });
    });

    describe('getProfile', () => {
        it('should fetch user profile', async () => {
            const mockResponse = {
                data: { id: '1', username: 'admin', email: 'admin@test.com' },
            };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await authApi.getProfile();

            expect(apiClient.get).toHaveBeenCalledWith('/auth/profile/');
        });
    });

    describe('changePassword', () => {
        it('should change password', async () => {
            const passwordData = { current_password: 'old', new_password: 'new' };
            (apiClient.post as any).mockResolvedValue({});

            await authApi.changePassword(passwordData);

            expect(apiClient.post).toHaveBeenCalledWith('/auth/change-password/', passwordData);
        });
    });

    describe('getRoles', () => {
        it('should fetch all roles', async () => {
            const mockResponse = { data: [{ id: '1', name: 'admin' }] };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await authApi.getRoles();

            expect(apiClient.get).toHaveBeenCalledWith('/auth/roles/');
        });
    });
});

// =============================================
// Workshop API Tests
// =============================================
describe('workshopApi', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getWorkOrders', () => {
        it('should fetch work orders without params', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await workshopApi.getWorkOrders();

            expect(apiClient.get).toHaveBeenCalledWith('/workshop/work-orders/?');
        });

        it('should fetch work orders with status filter', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await workshopApi.getWorkOrders({ status: 'pending' });

            expect(apiClient.get).toHaveBeenCalledWith('/workshop/work-orders/?status=pending');
        });
    });

    describe('getTasks', () => {
        it('should fetch tasks', async () => {
            const mockResponse = { data: { results: [], count: 0 } };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await workshopApi.getTasks();

            expect(apiClient.get).toHaveBeenCalledWith('/workshop/tasks/?');
        });
    });

    describe('markAsPrinted', () => {
        it('should mark order as printed', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await workshopApi.markAsPrinted('1');

            expect(apiClient.post).toHaveBeenCalledWith('/workshop/work-orders/1/mark-as-printed/');
        });
    });

    describe('markAsDelivered', () => {
        it('should mark order as delivered', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await workshopApi.markAsDelivered('1');

            expect(apiClient.post).toHaveBeenCalledWith('/workshop/work-orders/1/mark-as-delivered/');
        });
    });

    describe('startProduction', () => {
        it('should start production', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await workshopApi.startProduction('1');

            expect(apiClient.post).toHaveBeenCalledWith('/workshop/work-orders/1/start-production/');
        });
    });

    describe('assignTask', () => {
        it('should assign task to user', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await workshopApi.assignTask('1', 'user123');

            expect(apiClient.post).toHaveBeenCalledWith('/workshop/tasks/1/assign/', { assigned_to: 'user123' });
        });
    });

    describe('completeTask', () => {
        it('should complete task', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await workshopApi.completeTask('1');

            expect(apiClient.post).toHaveBeenCalledWith('/workshop/tasks/1/complete/', {});
        });

        it('should complete task with actual hours', async () => {
            (apiClient.post as any).mockResolvedValue({});

            await workshopApi.completeTask('1', 5);

            expect(apiClient.post).toHaveBeenCalledWith('/workshop/tasks/1/complete/', { actual_hours: 5 });
        });
    });

    describe('getStats', () => {
        it('should fetch workshop stats', async () => {
            const mockResponse = {
                data: {
                    total_work_orders: 10,
                    pending_work_orders: 3,
                },
            };
            (apiClient.get as any).mockResolvedValue(mockResponse);

            await workshopApi.getStats();

            expect(apiClient.get).toHaveBeenCalledWith('/workshop/stats/');
        });
    });
});
