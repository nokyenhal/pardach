// domain/orders/types.ts
export type OrderStatus =
  | 'draft'
  | 'submitted'
  | 'designer_assigned'
  | 'setdesign_in_progress'
  | 'ready_for_review'
  | 'customer_approved'
  | 'ready_to_print'
  | 'revision_requested'
  | 'sent_to_workshop'
  | 'in_production'
  | 'printed'
  | 'delivered'
  | 'closed'
  | 'cancelled'
  | 'refunded'
  | 'on_hold';

export type OrderType = 'online' | 'onsite' | 'phone';

export type CustomerApprovalStatus = 'pending' | 'approved' | 'rejected' | 'needs_revision';

export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'refunded' | string;

// User interface for nested objects
export interface User {
  id: string;
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
}

// Template interface for nested objects
export interface Template {
  id: string;
  title: string;
  slug: string;
  base_price: number;
}

// Business interface for nested objects
export interface Business {
  id: string;
  name: string;
  code: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
}

// SetDesign interface for nested objects
export interface SetDesign {
  id: string;
  status: string;
  preview_file?: string;
  output_file?: string;
  created_at: string;
  updated_at: string;
}

// UserTemplate interface for nested objects
export interface UserTemplate {
  id: string;
  template_id: string;
  measurements: Record<string, any>;
  status: string;
}

export interface Order {
  id: string;
  customer: User;
  template?: Template;
  assigned_designer?: User;
  assigned_to?: User; // Alternative name for assigned_designer
  status: OrderStatus;
  order_type: OrderType;
  customer_approval_status: CustomerApprovalStatus;
  payment_status: PaymentStatus;
  total_amount: number;
  due_date?: string;
  notes?: string;
  business?: Business;
  final_file?: string;
  created_at: string;
  updated_at: string;
  sections: OrderSection[];
  set_design?: SetDesign; // SetDesign associated with the order
  payments?: Array<{
    id: string;
    order: string;
    amount: number;
    status: string;
    method: string;
    created_at: string;
    paid_at?: string;
    description?: string;
    payer?: string;
    gateway?: string;
    authority?: string;
    ref_id?: string;
    transaction_id?: string;
    gateway_response?: Record<string, any>;
    updated_at?: string;
    payer_name?: string;
    payer_username?: string;
    order_title?: string;
    order_customer?: string;
    method_display?: string;
    status_display?: string;
    gateway_display?: string;
  } | {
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
  }>; // Payments associated with the order
  // Additional fields from backend
  customer_name?: string;
  customer_first_name?: string;
  customer_last_name?: string;
  template_title?: string;
  assigned_designer_name?: string;
  business_name?: string;
  order_number?: string;
  description?: string;
  measurements?: Record<string, any>;
  user_template?: UserTemplate;
  special_instructions?: string;
  customer_files?: string[];
  items?: any[];
}

// Design interface for nested objects
export interface Design {
  id: string;
  title: string;
  file: string;
  thumbnail?: string;
}

// Location interface for nested objects
export interface Location {
  id: string;
  name: string;
  order: number;
  template: string;
}

export interface OrderSection {
  id: string;
  order: string; // Order ID
  location: PrintLocation; // Changed from 'section' to 'location' to match backend
  section?: PrintLocation; // Alias for location (for backward compatibility)
  design?: Design;
  color: string;
  notes?: string;
  sizes: OrderSectionSize[];
  customer_reference_image?: string;
  final_design_file?: string;
  customer_reference_image_url?: string;
  final_design_file_url?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderSectionSize {
  id: string;
  size: string;
  quantity: number;
  price: number;
  created_at: string;
}

// PrintLocation interface
export interface PrintLocation {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

// Create Order Request interface
export interface CreateOrderRequest {
  customer: string;
  template?: string;
  order_type: OrderType;
  sections: Array<{
    location: string; // Changed from 'section' to 'location' to match backend
    design?: string;
    color: string;
    notes?: string;
    customer_reference_image?: string;
  }>;
  notes?: string;
  due_date?: string;
  business?: string;
  assigned_designer?: string;
}

// Update Order Request interface
export interface UpdateOrderRequest {
  status?: OrderStatus;
  assigned_designer?: string; // Changed from 'assigned_to' to 'assigned_designer' to match backend
  notes?: string;
  due_date?: string;
  customer_approval_status?: CustomerApprovalStatus;
  payment_status?: PaymentStatus;
  final_file?: string;
  sections?: Array<{
    id?: string;
    location: string; // Changed from 'section' to 'location' to match backend
    design?: string;
    color: string;
    notes?: string;
    customer_reference_image?: string;
    final_design_file?: string;
  }>;
}

// Order Filters interface
export interface OrderFilters {
  page?: number;
  page_size?: number;
  status?: string;
  order_type?: string;
  customer?: string;
  assigned_to?: string;
  business?: string;
  search?: string;
  created_after?: string;
  created_before?: string;
  due_date_after?: string;
  due_date_before?: string;
  ordering?: string;
  customer_approval_status?: string;
}

// Export SetDefinition as an alias for SetDesign (for backward compatibility)
export type SetDefinition = SetDesign;

// Type aliases for CreateOrderData and UpdateOrderData (for backward compatibility)
export type CreateOrderData = CreateOrderRequest;
export type UpdateOrderData = UpdateOrderRequest;