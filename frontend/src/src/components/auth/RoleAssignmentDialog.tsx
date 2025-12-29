import React, { useState, useEffect } from 'react';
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
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Grid,
  Chip,
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../../services/api/auth';
import { useAuth } from '../../contexts/AuthContext';

interface RoleAssignmentDialogProps {
  open: boolean;
  onClose: () => void;
  userId?: string;
  businessId?: string;
}

export const RoleAssignmentDialog: React.FC<RoleAssignmentDialogProps> = ({
  open,
  onClose,
  userId,
  businessId,
}) => {
  const { activeBusiness } = useAuth();
  const [selectedUser, setSelectedUser] = useState<string>(userId || '');
  const [selectedBusiness, setSelectedBusiness] = useState<string>(businessId || activeBusiness?.id || '');
  const [selectedRole, setSelectedRole] = useState<string>('');
  const queryClient = useQueryClient();

  // Fetch users
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await authApi.getUsers({ page_size: 100 });
      return response.data;
    },
    enabled: !userId,
  });

  // Fetch roles
  const { data: rolesData, isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: async () => {
      const response = await authApi.getRoles();
      return response.data;
    },
  });

  // Fetch businesses
  const { data: businessesData, isLoading: businessesLoading } = useQuery({
    queryKey: ['businesses'],
    queryFn: async () => {
      const response = await authApi.getBusinesses();
      return response.data;
    },
    enabled: !businessId,
  });

  // Assign role mutation
  const assignRoleMutation = useMutation({
    mutationFn: ({ userId, businessId, role }: { userId: string; businessId: string; role: string }) =>
      authApi.assignRole(userId, businessId, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-memberships'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onClose();
      resetForm();
    },
  });

  const users = usersData?.results || [];
  const roles = rolesData || [];
  const businesses = businessesData || [];

  const resetForm = () => {
    setSelectedUser(userId || '');
    setSelectedBusiness(businessId || activeBusiness?.id || '');
    setSelectedRole('');
  };

  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open, userId, businessId, activeBusiness?.id]);

  const handleSubmit = () => {
    if (selectedUser && selectedBusiness && selectedRole) {
      assignRoleMutation.mutate({
        userId: selectedUser,
        businessId: selectedBusiness,
        role: selectedRole,
      });
    }
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        تخصیص نقش
      </DialogTitle>
      
      <DialogContent>
        <Box sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl fullWidth error={!selectedUser}>
                <InputLabel>کاربر</InputLabel>
                <Select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  disabled={!!userId || usersLoading}
                >
                  {users.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2">
                          {user.first_name && user.last_name
                            ? `${user.first_name} ${user.last_name}`
                            : user.username}
                        </Typography>
                        <Chip label={user.email} size="small" />
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth error={!selectedBusiness}>
                <InputLabel>کسب‌وکار</InputLabel>
                <Select
                  value={selectedBusiness}
                  onChange={(e) => setSelectedBusiness(e.target.value)}
                  disabled={!!businessId || businessesLoading}
                >
                  {businesses.map((business) => (
                    <MenuItem key={business.id} value={business.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="body2">
                          {business.name}
                        </Typography>
                        {business.is_active && (
                          <Chip label="فعال" size="small" color="success" />
                        )}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth error={!selectedRole}>
                <InputLabel>نقش</InputLabel>
                <Select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  disabled={rolesLoading}
                >
                  {roles.map((role) => (
                    <MenuItem key={role.id} value={role.name}>
                      <Box>
                        <Typography variant="body2">
                          {role.display_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {role.description}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {assignRoleMutation.error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              خطا در تخصیص نقش: {(assignRoleMutation.error as any)?.message || 'خطای ناشناخته'}
            </Alert>
          )}
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          انصراف
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!selectedUser || !selectedBusiness || !selectedRole || assignRoleMutation.isPending}
        >
          {assignRoleMutation.isPending ? 'در حال تخصیص...' : 'تخصیص نقش'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
