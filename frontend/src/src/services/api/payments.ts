import { apiClient } from './client';

export interface Payment {
  id: string;
  order: string;
  payer: string;
  amount: number;
  method: 'online' | 'cash' | 'bank_transfer' | 'check';
  status: 'pending' | 'success' | 'failed' | 'cancelled' | 'refunded';
  gateway: 'zarinpal' | 'nextpay' | 'idpay' | 'mellat' | null;
  authority: string | null;
  ref_id: string | null;
  transaction_id: string | null;
  paid_at: string | null;
  description: string;
  gateway_response: Record<string, any>;
  created_at: string;
  updated_at: string;
  payer_name: string;
  payer_username: string;
  order_title: string;
  order_customer: string;
  method_display: string;
  status_display: string;
  gateway_display: string;
}

export interface PaymentRefund {
  id: string;
  payment: string;
  amount: number;
  reason: string;
  status: 'pending' | 'success' | 'failed' | 'cancelled' | 'refunded';
  processed_by: string;
  processed_at: string | null;
  created_at: string;
  payment_amount: number;
  payment_status: string;
  processed_by_name: string;
}

export interface FinancialReport {
  id: string;
  report_type: 'daily' | 'weekly' | 'monthly' | 'yearly';
  period_start: string;
  period_end: string;
  total_revenue: number;
  total_payments: number;
  successful_payments: number;
  failed_payments: number;
  data: Record<string, any>;
  created_at: string;
  report_type_display: string;
}

export interface PaymentSummary {
  total_revenue: number;
  total_payments: number;
  successful_payments: number;
  failed_payments: number;
  success_rate: number;
  average_payment: number;
  revenue_by_method: Record<string, number>;
  revenue_by_gateway: Record<string, number>;
  revenue_by_period: Array<{
    date: string;
    amount: number;
  }>;
}

export interface OrderPayment {
  id: string;
  total_amount: number;
  payment_status: 'unpaid' | 'partial' | 'paid';
  payments: Payment[];
  total_paid: number;
  remaining_amount: number;
}

export interface PaymentCreateRequest {
  order: string;
  amount: number;
  description?: string;
}

export interface PaymentInitiateResponse {
  payment_id: string;
  authority: string;
  payment_url: string;
}

export interface PaymentVerifyResponse {
  success: boolean;
  message: string;
  payment_id?: string;
  ref_id?: string;
}

// Payments API
export const paymentsApi = {
  // Get payments
  getPayments: (params?: {
    page?: number;
    page_size?: number;
    status?: string;
    method?: string;
    gateway?: string;
    order?: string;
    payer?: string;
    start_date?: string;
    end_date?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: Payment[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/payments/?${queryParams.toString()}`);
  },

  getPayment: (id: string) => {
    return apiClient.get<Payment>(`/payments/${id}/`);
  },

  // Payment operations
  initiatePayment: (data: PaymentCreateRequest) => {
    return apiClient.post<PaymentInitiateResponse>('/payments/initiate/', data);
  },

  verifyPayment: (authority: string) => {
    return apiClient.get<PaymentVerifyResponse>(`/payments/verify/?authority=${authority}`);
  },

  createCashPayment: (data: PaymentCreateRequest) => {
    return apiClient.post<Payment>('/payments/cash/', data);
  },

  // Payment summary
  getPaymentSummary: (params?: {
    start_date?: string;
    end_date?: string;
    business_id?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<PaymentSummary>(`/payments/summary/?${queryParams.toString()}`);
  },

  // Order payments
  getOrderPayments: (orderId: string) => {
    return apiClient.get<OrderPayment>(`/order-payments/${orderId}/`);
  },

  // Refunds
  getRefunds: (params?: {
    page?: number;
    page_size?: number;
    status?: string;
    payment?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: PaymentRefund[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/refunds/?${queryParams.toString()}`);
  },

  createRefund: (data: {
    payment: string;
    amount: number;
    reason: string;
  }) => {
    return apiClient.post<PaymentRefund>('/refunds/', data);
  },

  updateRefund: (id: string, data: Partial<PaymentRefund>) => {
    return apiClient.patch<PaymentRefund>(`/refunds/${id}/`, data);
  },

  // Financial reports
  getFinancialReports: (params?: {
    page?: number;
    page_size?: number;
    report_type?: string;
    start_date?: string;
    end_date?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams.append(key, value.toString());
        }
      });
    }
    return apiClient.get<{
      results: FinancialReport[];
      count: number;
      next?: string;
      previous?: string;
    }>(`/reports/?${queryParams.toString()}`);
  },

  createFinancialReport: (data: {
    report_type: 'daily' | 'weekly' | 'monthly' | 'yearly';
    period_start: string;
    period_end: string;
  }) => {
    return apiClient.post<FinancialReport>('/reports/', data);
  },
};
