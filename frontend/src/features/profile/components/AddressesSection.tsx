import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocationOn as LocationIcon,
  Home as HomeIcon,
} from '@mui/icons-material';
import { ListItemIcon } from '@mui/material';

interface Address {
  id: string;
  title: string;
  province: string;
  city: string;
  street: string;
  postal_code?: string;
  phone?: string;
  is_default?: boolean;
}

interface AddressesSectionProps {
  addresses?: Address[];
  onSave?: (address: Partial<Address>) => Promise<void>;
  onUpdate?: (id: string, address: Partial<Address>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onSetDefault?: (id: string) => Promise<void>;
}

export const AddressesSection: React.FC<AddressesSectionProps> = ({
  addresses = [],
  onSave,
  onUpdate,
  onDelete,
  onSetDefault,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [formData, setFormData] = useState<Partial<Address>>({
    title: '',
    province: '',
    city: '',
    street: '',
    postal_code: '',
    phone: '',
    is_default: false,
  });

  const provinces = [
    'تهران',
    'اصفهان',
    'فارس',
    'خراسان رضوی',
    'آذربایجان شرقی',
    'آذربایجان غربی',
    'خوزستان',
    'قزوین',
    'البرز',
    'گیلان',
    'مازندران',
    // ... سایر استان‌ها
  ];

  const handleOpenDialog = (address?: Address) => {
    if (address) {
      setEditingAddress(address);
      setFormData(address);
    } else {
      setEditingAddress(null);
      setFormData({
        title: '',
        province: '',
        city: '',
        street: '',
        postal_code: '',
        phone: '',
        is_default: false,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingAddress(null);
    setFormData({
      title: '',
      province: '',
      city: '',
      street: '',
      postal_code: '',
      phone: '',
      is_default: false,
    });
  };

  const handleSave = async () => {
    try {
      if (editingAddress) {
        await onUpdate?.(editingAddress.id, formData);
      } else {
        await onSave?.(formData);
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving address:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این آدرس را حذف کنید؟')) {
      await onDelete?.(id);
    }
  };

  const handleSetDefault = async (id: string) => {
    await onSetDefault?.(id);
  };

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6">آدرس‌ها</Typography>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            افزودن آدرس
          </Button>
        </Box>

        {addresses.length === 0 ? (
          <Alert severity="info">
            آدرسی ثبت نشده است. اولین آدرس خود را اضافه کنید.
          </Alert>
        ) : (
          <List>
            {addresses.map((address) => (
              <ListItem
                key={address.id}
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  mb: 1,
                  bgcolor: address.is_default ? 'primary.light' : 'background.paper',
                }}
              >
                <ListItemIcon>
                  {address.is_default ? <HomeIcon color="primary" /> : <LocationIcon />}
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {address.title}
                      </Typography>
                      {address.is_default && (
                        <Chip label="پیش‌فرض" size="small" color="primary" />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {address.province}، {address.city}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {address.street}
                      </Typography>
                      {address.postal_code && (
                        <Typography variant="body2" color="text.secondary">
                          کد پستی: {address.postal_code}
                        </Typography>
                      )}
                      {address.phone && (
                        <Typography variant="body2" color="text.secondary">
                          تلفن: {address.phone}
                        </Typography>
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {!address.is_default && (
                      <IconButton
                        size="small"
                        onClick={() => handleSetDefault(address.id)}
                        title="تنظیم به عنوان پیش‌فرض"
                      >
                        <HomeIcon />
                      </IconButton>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(address)}
                      title="ویرایش"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(address.id)}
                      title="حذف"
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
          <DialogTitle>{editingAddress ? 'ویرایش آدرس' : 'افزودن آدرس جدید'}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="عنوان آدرس"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="مثلاً: خانه، محل کار"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="استان"
                  value={formData.province || ''}
                  onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                  SelectProps={{ native: true }}
                >
                  <option value="">انتخاب کنید</option>
                  {provinces.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="شهر"
                  value={formData.city || ''}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="خیابان و آدرس کامل"
                  value={formData.street || ''}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="کد پستی"
                  value={formData.postal_code || ''}
                  onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                  inputProps={{ pattern: '[0-9]{10}' }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="شماره تماس"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.is_default || false}
                      onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                    />
                  }
                  label="تنظیم به عنوان آدرس پیش‌فرض"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSave} variant="contained" disabled={!formData.title || !formData.city}>
              {editingAddress ? 'ذخیره' : 'افزودن'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

