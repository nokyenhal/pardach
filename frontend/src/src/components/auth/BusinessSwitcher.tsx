import React, { useState, useEffect } from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';

export const BusinessSwitcher: React.FC = () => {
  const { 
    activeBusiness, 
    availableBusinesses, 
    switchBusiness, 
    getAvailableBusinesses,
    isLoading 
  } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (availableBusinesses.length === 0) {
      getAvailableBusinesses();
    }
  }, [availableBusinesses.length, getAvailableBusinesses]);

  const handleBusinessChange = async (businessId: string) => {
    if (businessId === activeBusiness?.id) return;
    
    setLoading(true);
    try {
      await switchBusiness(businessId);
    } catch (error) {
      console.error('Error switching business:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <CircularProgress size={20} />
        <Typography variant="body2">در حال بارگذاری...</Typography>
      </Box>
    );
  }

  if (availableBusinesses.length === 0) {
    return (
      <Alert severity="info" sx={{ p: 1 }}>
        هیچ کسب‌وکاری یافت نشد
      </Alert>
    );
  }

  if (availableBusinesses.length === 1) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          کسب‌وکار:
        </Typography>
        <Chip 
          label={activeBusiness?.name || availableBusinesses[0].name} 
          size="small" 
          color="primary" 
        />
      </Box>
    );
  }

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <InputLabel>کسب‌وکار فعال</InputLabel>
      <Select
        value={activeBusiness?.id || ''}
        onChange={(e) => handleBusinessChange(e.target.value)}
        label="کسب‌وکار فعال"
      >
        {availableBusinesses.map((business) => (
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
  );
};
