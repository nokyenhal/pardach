import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Box,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../../../services/api/orders';
import { authApi } from '../../../services/api/auth';

interface AssignDesignerDialogProps {
  open: boolean;
  onClose: () => void;
  orderId: string;
  currentDesigner?: {
    id: string;
    username: string;
    first_name?: string;
    last_name?: string;
  };
}

export const AssignDesignerDialog: React.FC<AssignDesignerDialogProps> = ({
  open,
  onClose,
  orderId,
  currentDesigner,
}) => {
  const [selectedDesigner, setSelectedDesigner] = useState<string>('');
  const queryClient = useQueryClient();

  // Fetch designers
  const { data: designersResponse, isLoading: designersLoading } = useQuery({
    queryKey: ['users', 'designers'],
    queryFn: async () => {
      const response = await authApi.getUsers({ role: 'designer' });
      return response?.data || response;
    },
  });

  const designersData = designersResponse;
  const designers = Array.isArray((designersData as any)?.results) ? (designersData as any).results : (Array.isArray(designersData) ? designersData : []);

  // Assign designer mutation
  const assignDesignerMutation = useMutation({
    mutationFn: ({ orderId, designerId }: { orderId: string; designerId: string }) =>
      ordersApi.assignDesigner(orderId, designerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders', orderId] });
      onClose();
      setSelectedDesigner('');
    },
  });

  const handleAssign = () => {
    if (selectedDesigner) {
      assignDesignerMutation.mutate({ orderId, designerId: selectedDesigner });
    }
  };

  const handleClose = () => {
    onClose();
    setSelectedDesigner('');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        اختصاص سفارش به طراح
      </DialogTitle>
      
      <DialogContent>
        {currentDesigner && (
          <Alert severity="info" sx={{ mb: 2 }}>
            طراح فعلی: {currentDesigner.first_name && currentDesigner.last_name
              ? `${currentDesigner.first_name} ${currentDesigner.last_name}`
              : currentDesigner.username}
          </Alert>
        )}

        {designersLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>انتخاب طراح</InputLabel>
              <Select
                value={selectedDesigner}
                onChange={(e) => setSelectedDesigner(e.target.value)}
              >
                {designers.map((designer) => (
                  <MenuItem key={designer.id} value={designer.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {designer.first_name?.[0] || designer.username[0]}
                        {designer.last_name?.[0] || ''}
                      </Avatar>
                      <Box>
                        <Typography variant="body2">
                          {designer.first_name && designer.last_name
                            ? `${designer.first_name} ${designer.last_name}`
                            : designer.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {designer.email}
                        </Typography>
                      </Box>
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {designers.length === 0 && (
              <Alert severity="warning">
                هیچ طراح فعالی یافت نشد.
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          انصراف
        </Button>
        <Button
          onClick={handleAssign}
          variant="contained"
          disabled={!selectedDesigner || assignDesignerMutation.isPending}
        >
          {assignDesignerMutation.isPending ? 'در حال اختصاص...' : 'اختصاص'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
