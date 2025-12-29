// Communication Types - Complete implementation matching backend models

export interface Communication {
  id: string;
  communication_type: 'email' | 'sms' | 'push' | 'in_app';
  subject: string;
  content: string;
  recipient_type: 'user' | 'group' | 'all';
  recipients: string[];
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed' | 'cancelled';
  scheduled_at?: string;
  sent_at?: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name: string;
  template?: string;
  template_name?: string;
  attachments: string[];
  metadata: Record<string, any>;
  recipients_count: number;
  delivered_count: number;
  opened_count: number;
  clicked_count: number;
}

export interface Message {
  id: string;
  communication: string;
  sender?: string;
  sender_name?: string;
  sender_username?: string;
  sender_first_name?: string;
  sender_last_name?: string;
  content: string;
  message_type?: 'text' | 'image' | 'file' | 'voice' | 'video';
  message_type_display?: string;
  attachments?: string[];
  is_internal?: boolean;
  is_read?: boolean;
  read_at?: string;
  created_at: string;
  time_ago?: string;
  recipient?: string;
  recipient_name?: string;
  recipient_email?: string;
  recipient_phone?: string;
  status?: 'pending' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'failed' | 'bounced';
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
  clicked_at?: string;
  failed_at?: string;
  error_message?: string;
  tracking_id?: string;
  metadata?: Record<string, any>;
}

export interface CommunicationTemplate {
  id: string;
  name: string;
  description?: string;
  communication_type: 'email' | 'sms' | 'push' | 'in_app';
  subject_template: string;
  content_template: string;
  variables: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name: string;
  usage_count: number;
}

export interface CommunicationNote {
  id: string;
  communication: string;
  note: string;
  note_type: 'internal' | 'feedback' | 'follow_up';
  created_at: string;
  created_by: string;
  created_by_name: string;
}

export interface CommunicationRating {
  id: string;
  communication: string;
  recipient: string;
  rating: number;
  feedback?: string;
  created_at: string;
  recipient_name: string;
}

export interface CommunicationFilters {
  communication_type?: string;
  recipient_type?: string;
  status?: string;
  created_by?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface MessageFilters {
  communication?: string;
  recipient?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  page_size?: number;
}

export interface CreateCommunicationRequest {
  communication_type: string;
  subject: string;
  content: string;
  recipient_type: string;
  recipients: string[];
  scheduled_at?: string;
  template?: string;
  attachments?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateCommunicationRequest {
  subject?: string;
  content?: string;
  recipient_type?: string;
  recipients?: string[];
  status?: string;
  scheduled_at?: string;
  template?: string;
  attachments?: string[];
  metadata?: Record<string, any>;
}

export interface CreateMessageRequest {
  communication: string;
  content: string;
  message_type?: 'text' | 'image' | 'file' | 'voice' | 'video';
  attachments?: string[];
  is_internal?: boolean;
  metadata?: Record<string, any>;
}

export interface UpdateMessageRequest {
  status?: string;
  metadata?: Record<string, any>;
}

export interface CreateTemplateRequest {
  name: string;
  description?: string;
  communication_type: string;
  subject_template: string;
  content_template: string;
  variables: string[];
}

export interface UpdateTemplateRequest {
  name?: string;
  description?: string;
  communication_type?: string;
  subject_template?: string;
  content_template?: string;
  variables?: string[];
  is_active?: boolean;
}

export interface CreateNoteRequest {
  communication: string;
  note: string;
  note_type: string;
}

export interface CreateRatingRequest {
  communication: string;
  recipient: string;
  rating: number;
  feedback?: string;
}

export interface CommunicationStats {
  total_communications: number;
  sent_communications: number;
  scheduled_communications: number;
  failed_communications: number;
  total_messages: number;
  delivered_messages: number;
  opened_messages: number;
  clicked_messages: number;
  failed_messages: number;
  total_templates: number;
  active_templates: number;
  communications_by_type: Record<string, number>;
  messages_by_status: Record<string, number>;
  delivery_rate: number;
  open_rate: number;
  click_rate: number;
  recent_communications: Communication[];
  recent_messages: Message[];
  top_templates: Array<{
    template: string;
    usage_count: number;
  }>;
}

export interface MessagePreview {
  subject: string;
  content: string;
  preview_text: string;
  recipient_count: number;
  estimated_send_time: string;
}

export interface CommunicationCampaign {
  id: string;
  name: string;
  description?: string;
  communications: string[];
  status: 'draft' | 'active' | 'paused' | 'completed' | 'cancelled';
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name: string;
  communications_count: number;
  total_recipients: number;
  total_sent: number;
  total_delivered: number;
  total_opened: number;
  total_clicked: number;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next?: string | null;
  previous?: string | null;
}

