export interface UserTemplate {
  id: string;
  template_id: string;
  user: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  measurements: Record<string, any>;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface SetDesign {
  id: string;
  user_template: UserTemplate;
  status: 'pending' | 'in_progress' | 'review' | 'approved' | 'needs_revision' | 'done';
  assigned_to: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  preview_file?: string;
  output_file?: string;
  thumbnail?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  order?: {
    id: string;
    order_number: string;
    customer_name: string;
  };
}

export interface SetDesignCreateData {
  template_id: string;
  measurements: Record<string, any>;
  order_id?: string;
}

export interface SetDesignUpdateData {
  status?: string;
  notes?: string;
  assigned_to?: string;
}

export interface SetDesignFilters {
  status?: string;
  assigned_to?: string;
  order_id?: string;
  template_id?: string;
  page?: number;
  page_size?: number;
  ordering?: string;
}

export interface SetDesignStats {
  total_set_designs: number;
  pending_set_designs: number;
  in_progress_set_designs: number;
  approved_set_designs: number;
  done_set_designs: number;
  set_designs_by_status: Array<{
    status: string;
    count: number;
  }>;
  recent_set_designs: SetDesign[];
}
