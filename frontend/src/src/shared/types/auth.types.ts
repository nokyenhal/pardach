export interface User {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  date_joined: string;
  last_login?: string;
  role?: string | Role;
  business?: string | Business;
}

export interface Role {
  id: string;
  name: string;
  display_name: string;
  description?: string;
  is_active: boolean;
  permissions: string[];
  can_create_orders: boolean;
  can_assign_set_designers: boolean;
  can_approve_set_designs: boolean;
  can_manage_templates: boolean;
  can_view_all_orders: boolean;
  can_manage_users: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile extends User {
  role?: Role;
  business?: Business;
  permissions: string[];
}

export interface Business {
  id: string;
  name: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: User;
  permissions: string[];
  roles: string[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: string[];
  roles: string[];
}
