import { OrderStatus } from '../types/orders.types';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    draft: 'پیش‌نویس',
    submitted: 'ثبت شده',
    designer_assigned: 'طراح تخصیص یافته',
    setdesign_in_progress: 'ست‌بندی در حال انجام',
    ready_for_review: 'آماده بررسی',
    customer_approved: 'تأیید مشتری',
    ready_to_print: 'آماده چاپ',
    revision_requested: 'درخواست اصلاح',
    sent_to_workshop: 'ارسال به کارگاه',
    in_production: 'در حال تولید',
    printed: 'چاپ شده',
    delivered: 'تحویل شده',
    closed: 'بسته شده',
    cancelled: 'لغو شده',
    refunded: 'برگشت شده',
    on_hold: 'در انتظار',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    draft: 'default',
    submitted: 'primary',
    designer_assigned: 'info',
    setdesign_in_progress: 'warning',
    ready_for_review: 'warning',
    customer_approved: 'success',
    ready_to_print: 'info',
    revision_requested: 'error',
    sent_to_workshop: 'primary',
    in_production: 'info',
    printed: 'success',
    delivered: 'success',
    closed: 'default',
    cancelled: 'error',
    refunded: 'error',
    on_hold: 'warning',
};
