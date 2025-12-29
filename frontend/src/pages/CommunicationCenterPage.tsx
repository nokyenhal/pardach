import React, { useState, useEffect } from 'react';
import { communicationApi } from '../services/api/communication';
import { Communication, Message as CommunicationMessage } from '../shared/types/communication.types';
import { useAuth } from '../contexts/AuthContext';

interface Message {
  id: string;
  sender: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  };
  content: string;
  created_at: string;
  is_read: boolean;
  message_type: 'text' | 'file' | 'system';
}

interface Conversation {
  id: string;
  participants: Array<{
    id: string;
    username: string;
    first_name: string;
    last_name: string;
  }>;
  last_message: Message;
  unread_count: number;
  created_at: string;
}

export default function CommunicationCenterPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation);
    }
  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // دریافت ارتباطات (Communications) به عنوان مکالمات
      const response = await communicationApi.getCommunications({
        page_size: 50,
        status: 'open,in_progress'
      });
      
      // تبدیل Communications به Conversations
      const communications = response.data.results || [];
      const conversationsData: Conversation[] = await Promise.all(
        communications.map(async (comm: Communication) => {
          // دریافت آخرین پیام
          const messagesResponse = await communicationApi.getCommunicationMessages(comm.id, {
            page_size: 1
          });
          
          const lastMsg = messagesResponse.data.results?.[0];
          const unreadCount = messagesResponse.data.results?.filter((m: CommunicationMessage) => !m.is_read).length || 0;
          
          return {
            id: comm.id,
            participants: [
              {
                id: comm.created_by || '',
                username: comm.created_by_name || 'کاربر',
                first_name: comm.created_by_name?.split(' ')[0] || 'کاربر',
                last_name: comm.created_by_name?.split(' ').slice(1).join(' ') || ''
              }
            ],
            last_message: lastMsg ? {
              id: lastMsg.id,
              sender: {
                id: lastMsg.sender || '',
                username: lastMsg.sender_name || 'کاربر',
                first_name: lastMsg.sender_name?.split(' ')[0] || 'کاربر',
                last_name: lastMsg.sender_name?.split(' ').slice(1).join(' ') || ''
              },
              content: lastMsg.content || '',
              created_at: lastMsg.created_at || comm.created_at,
              is_read: lastMsg.is_read || false,
              message_type: (lastMsg.message_type as 'text' | 'file' | 'system') || 'text'
            } : {
              id: '0',
              sender: {
                id: comm.created_by || '',
                username: comm.created_by_name || 'کاربر',
                first_name: comm.created_by_name?.split(' ')[0] || 'کاربر',
                last_name: comm.created_by_name?.split(' ').slice(1).join(' ') || ''
              },
              content: comm.subject || 'بدون پیام',
              created_at: comm.created_at,
              is_read: true,
              message_type: 'text' as const
            },
            unread_count: unreadCount,
            created_at: comm.created_at
          };
        })
      );
      
      setConversations(conversationsData);
    } catch (error: any) {
      console.error('خطا در بارگذاری مکالمات:', error);
      setError('خطا در بارگذاری مکالمات. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // دریافت پیام‌های ارتباط
      const response = await communicationApi.getCommunicationMessages(conversationId, {
        page_size: 100
      });
      
      // تبدیل Communication Messages به Messages
      const communicationMessages = response.data.results || [];
      const messagesData: Message[] = communicationMessages.map((msg: any) => {
        // استخراج اطلاعات sender از serializer
        const senderId = msg.sender || msg.sender_id || '';
        const senderName = msg.sender_name || msg.sender_username || 'کاربر';
        const senderFirstName = msg.sender_first_name || senderName.split(' ')[0] || 'کاربر';
        const senderLastName = msg.sender_last_name || senderName.split(' ').slice(1).join(' ') || '';
        
        return {
          id: msg.id,
          sender: {
            id: senderId,
            username: msg.sender_username || senderName,
            first_name: senderFirstName,
            last_name: senderLastName
          },
          content: msg.content || '',
          created_at: msg.created_at,
          is_read: msg.is_read || false,
          message_type: (msg.message_type as 'text' | 'file' | 'system') || 'text'
        };
      });
      
      setMessages(messagesData);
    } catch (error: any) {
      console.error('خطا در بارگذاری پیام‌ها:', error);
      setError('خطا در بارگذاری پیام‌ها. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || !user) return;

    try {
      setError(null);
      
      // ایجاد پیام جدید
      const messageContent = newMessage.trim();
      
      await communicationApi.createMessage({
        communication: selectedConversation,
        content: messageContent,
        message_type: 'text',
        is_internal: false
      });
      
      // بارگذاری مجدد پیام‌ها
      await loadMessages(selectedConversation);
      setNewMessage('');
    } catch (error: any) {
      console.error('خطا در ارسال پیام:', error);
      setError('خطا در ارسال پیام. لطفاً دوباره تلاش کنید.');
    }
  };

  return (
    <div className="communication-center h-full flex">
      {/* لیست مکالمات */}
      <div className="w-1/3 border-r bg-gray-50">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            مکالمات
          </h2>
        </div>
        
        {loading && conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            در حال بارگذاری...
          </div>
        ) : error && conversations.length === 0 ? (
          <div className="p-4 text-center text-red-500">
            {error}
            <button 
              onClick={loadConversations}
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              تلاش مجدد
            </button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            هیچ مکالمه‌ای یافت نشد
          </div>
        ) : (
          <div className="overflow-y-auto">
            {conversations.map((conversation) => (
            <div
              key={conversation.id}
              className={`p-4 border-b cursor-pointer hover:bg-gray-100 ${
                selectedConversation === conversation.id ? 'bg-blue-50' : ''
              }`}
              onClick={() => setSelectedConversation(conversation.id)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">
                    {conversation.participants
                      .map(p => `${p.first_name} ${p.last_name}`)
                      .join(', ')}
                  </h3>
                  <p className="text-sm text-gray-600 truncate">
                    {conversation.last_message.content}
                  </p>
                </div>
                <div className="text-right">
                  {conversation.unread_count > 0 && (
                    <span className="mb-1 inline-block bg-red-600 text-white text-xs px-2 py-0.5 rounded">
                      {conversation.unread_count}
                    </span>
                  )}
                  <p className="text-xs text-gray-500">
                    {new Date(conversation.last_message.created_at).toLocaleTimeString('fa-IR')}
                  </p>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </div>

      {/* ناحیه پیام‌ها */}
      <div className="flex-1 flex flex-col">
        {selectedConversation ? (
          <>
            {/* هدر مکالمه */}
            <div className="p-4 border-b bg-white">
              <h3 className="font-semibold">
                {conversations.find(c => c.id === selectedConversation)?.participants
                  .map(p => `${p.first_name} ${p.last_name}`)
                  .join(', ')}
              </h3>
            </div>

            {/* لیست پیام‌ها */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {loading && messages.length === 0 ? (
                <div className="text-center text-gray-500">در حال بارگذاری پیام‌ها...</div>
              ) : error ? (
                <div className="text-center text-red-500">
                  {error}
                  <button 
                    onClick={() => selectedConversation && loadMessages(selectedConversation)}
                    className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    تلاش مجدد
                  </button>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-gray-500">هیچ پیامی یافت نشد</div>
              ) : (
                messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender.id === 'current-user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.sender.id === 'current-user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-75 mt-1">
                      {new Date(message.created_at).toLocaleTimeString('fa-IR')}
                    </p>
                  </div>
                </div>
              )))}
            </div>

            {/* فرم ارسال پیام */}
            <div className="p-4 border-t bg-white">
              {error && (
                <div className="mb-2 p-2 bg-red-100 text-red-700 rounded text-sm">
                  {error}
                </div>
              )}
              <div className="flex gap-2">
                <input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="پیام خود را بنویسید..."
                  onKeyPress={(e) => e.key === 'Enter' && !loading && sendMessage()}
                  disabled={loading}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none disabled:opacity-50"
                />
                <button 
                  onClick={sendMessage} 
                  disabled={!newMessage.trim() || loading} 
                  className="px-3 py-2 bg-blue-600 text-white rounded disabled:opacity-50 hover:bg-blue-700"
                >
                  {loading ? '...' : 'ارسال'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 opacity-50 rounded-full bg-gray-200" />
              <p>مکالمه‌ای انتخاب کنید</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
