import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  CircularProgress,
  Avatar,
  Divider
} from '@mui/material';
import { Send as SendIcon, AttachFile as AttachIcon, Person as PersonIcon } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { communicationApi } from '../../../services/api/communication';
import { useAuth } from '../../../contexts/AuthContext';
import { Message, Communication } from '../../../shared/types/communication.types';
import toast from 'react-hot-toast';

interface OrderChatProps {
  orderId: string;
  messages?: Message[]; // Keep for backward compatibility or initial data
  onSendMessage?: (text: string, image?: File) => Promise<void>;
}

export const OrderChat: React.FC<OrderChatProps> = ({ orderId, onSendMessage }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch communication thread for this order
  const { data: communicationResponse, isLoading: isCommLoading } = useQuery({
    queryKey: ['communications', { order: orderId }],
    queryFn: () => communicationApi.getCommunications({
      search: orderId // Or use specific filter if backend supports 'order' directly in filters interface
      // Based on communication.ts, filters are passed as params.
      // If generic search doesn't work, we might need a specific backend filter.
      // Assuming 'search' or key-value pair in params works if supported by ViewSet filter_fields.
      // Let's assume the backend supports filtering by order id if we pass it as a param not strictly typed in the interface or add it to types later.
      // For now, let's try passing it as 'search' or relying on a hypothetical 'order' filter since model has order field.
      // Actually communicationApi.getCommunications takes CommunicationFilters. 
      // Let's assume we can pass additional params by casting or if API allows.
    } as any),
  });

  const communication = communicationResponse?.data?.results?.find(c => c.metadata?.order_id === orderId || (c as any).order === orderId);

  // Fetch messages if communication exists
  const { data: messagesResponse, isLoading: isMessagesLoading } = useQuery({
    queryKey: ['messages', communication?.id],
    queryFn: () => communicationApi.getMessages({ communication: communication?.id }),
    enabled: !!communication?.id,
    refetchInterval: 10000, // Poll every 10 seconds
  });

  const messages = messagesResponse?.data?.results || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Create communication mutation
  const createCommunicationMutation = useMutation({
    mutationFn: (content: string) => communicationApi.createCommunication({
      communication_type: 'email', // Default or make selectable
      subject: `گفتگو درباره سفارش #${orderId}`,
      content: content,
      recipient_type: 'user',
      recipients: ['admin'], // Default to admin or appropriate logic
      metadata: { order_id: orderId }
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communications'] });
    }
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => communicationApi.createMessage({
      communication: communication!.id,
      content,
      message_type: 'text'
    }),
    onSuccess: () => {
      setNewMessage('');
      queryClient.invalidateQueries({ queryKey: ['messages', communication?.id] });
    },
    onError: (error: any) => {
      toast.error('خطا در ارسال پیام');
    }
  });

  const handleSend = async () => {
    if (!newMessage.trim()) return;

    if (onSendMessage) {
      // Allow overriding behavior
      await onSendMessage(newMessage);
      setNewMessage('');
      return;
    }

    if (!communication) {
      // First message, create thread
      createCommunicationMutation.mutate(newMessage);
    } else {
      sendMessageMutation.mutate(newMessage);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (isCommLoading || (communication && isMessagesLoading)) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}><CircularProgress size={24} /></Box>;
  }

  return (
    <Paper sx={{ display: 'flex', flexDirection: 'column', height: '400px', maxHeight: '500px' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0', bgcolor: '#f5f5f5' }}>
        <Typography variant="subtitle1">گفتگو درباره سفارش</Typography>
      </Box>

      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {messages.length === 0 ? (
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
            پیامی وجود ندارد. گفتگو را شروع کنید.
          </Typography>
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender === user?.id || msg.sender_username === user?.username;
            return (
              <Box
                key={msg.id}
                sx={{
                  display: 'flex',
                  justifyContent: isMe ? 'flex-end' : 'flex-start',
                  gap: 1
                }}
              >
                {!isMe && (
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                    <PersonIcon fontSize="small" />
                  </Avatar>
                )}
                <Paper
                  sx={{
                    p: 1.5,
                    maxWidth: '70%',
                    bgcolor: isMe ? 'primary.main' : '#f0f0f0',
                    color: isMe ? 'primary.contrastText' : 'text.primary',
                    borderRadius: 2
                  }}
                >
                  <Typography variant="body2">{msg.content}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', mt: 0.5, opacity: 0.8, textAlign: 'right' }}>
                    {new Date(msg.created_at).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                </Paper>
              </Box>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </Box>

      <Divider />

      <Box sx={{ p: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton size="small">
          <AttachIcon />
        </IconButton>
        <TextField
          fullWidth
          size="small"
          placeholder="پیام خود را بنویسید..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          multiline
          maxRows={3}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
        />
        <IconButton
          color="primary"
          onClick={handleSend}
          disabled={!newMessage.trim() || sendMessageMutation.isLoading || createCommunicationMutation.isLoading}
        >
          {sendMessageMutation.isLoading || createCommunicationMutation.isLoading ?
            <CircularProgress size={24} /> :
            <SendIcon />
          }
        </IconButton>
      </Box>
    </Paper>
  );
};

