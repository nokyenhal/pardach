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
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Check as CheckIcon,
} from '@mui/icons-material';

interface SavedSize {
  id: string;
  name: string;
  height?: number;
  chest_circumference?: number;
  waist_circumference?: number;
  sleeve_length?: number;
  is_default?: boolean;
}

interface SavedSizesSectionProps {
  sizes?: SavedSize[];
  onSave?: (size: Partial<SavedSize>) => Promise<void>;
  onUpdate?: (id: string, size: Partial<SavedSize>) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onSetDefault?: (id: string) => Promise<void>;
}

export const SavedSizesSection: React.FC<SavedSizesSectionProps> = ({
  sizes = [],
  onSave,
  onUpdate,
  onDelete,
  onSetDefault,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSize, setEditingSize] = useState<SavedSize | null>(null);
  const [formData, setFormData] = useState<Partial<SavedSize>>({
    name: '',
    height: undefined,
    chest_circumference: undefined,
    waist_circumference: undefined,
    sleeve_length: undefined,
  });

  const handleOpenDialog = (size?: SavedSize) => {
    if (size) {
      setEditingSize(size);
      setFormData(size);
    } else {
      setEditingSize(null);
      setFormData({
        name: '',
        height: undefined,
        chest_circumference: undefined,
        waist_circumference: undefined,
        sleeve_length: undefined,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingSize(null);
    setFormData({
      name: '',
      height: undefined,
      chest_circumference: undefined,
      waist_circumference: undefined,
      sleeve_length: undefined,
    });
  };

  const handleSave = async () => {
    try {
      if (editingSize) {
        await onUpdate?.(editingSize.id, formData);
      } else {
        await onSave?.(formData);
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving size:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید این اندازه را حذف کنید؟')) {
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
          <Typography variant="h6">اندازه‌های ذخیره‌شده</Typography>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            افزودن اندازه
          </Button>
        </Box>

        {sizes.length === 0 ? (
          <Alert severity="info">
            اندازه ذخیره‌شده‌ای وجود ندارد. اولین اندازه خود را اضافه کنید.
          </Alert>
        ) : (
          <List>
            {sizes.map((size) => (
              <ListItem
                key={size.id}
                sx={{
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 1,
                  mb: 1,
                  bgcolor: size.is_default ? 'primary.light' : 'background.paper',
                }}
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {size.name}
                      </Typography>
                      {size.is_default && (
                        <Chip
                          label="پیش‌فرض"
                          size="small"
                          color="primary"
                          icon={<CheckIcon />}
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box sx={{ mt: 1 }}>
                      {size.height && (
                        <Typography variant="body2" color="text.secondary">
                          قد: {size.height} سانتی‌متر
                        </Typography>
                      )}
                      {size.chest_circumference && (
                        <Typography variant="body2" color="text.secondary">
                          دور سینه: {size.chest_circumference} سانتی‌متر
                        </Typography>
                      )}
                      {size.waist_circumference && (
                        <Typography variant="body2" color="text.secondary">
                          دور کمر: {size.waist_circumference} سانتی‌متر
                        </Typography>
                      )}
                      {size.sleeve_length && (
                        <Typography variant="body2" color="text.secondary">
                          طول آستین: {size.sleeve_length} سانتی‌متر
                        </Typography>
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {!size.is_default && (
                      <IconButton
                        size="small"
                        onClick={() => handleSetDefault(size.id)}
                        title="تنظیم به عنوان پیش‌فرض"
                      >
                        <CheckIcon />
                      </IconButton>
                    )}
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(size)}
                      title="ویرایش"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(size.id)}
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
          <DialogTitle>{editingSize ? 'ویرایش اندازه' : 'افزودن اندازه جدید'}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="نام اندازه"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="مثلاً: اندازه من، سایز بزرگ"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="قد (سانتی‌متر)"
                  value={formData.height || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, height: e.target.value ? Number(e.target.value) : undefined })
                  }
                  inputProps={{ min: 40, max: 250 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="دور سینه (سانتی‌متر)"
                  value={formData.chest_circumference || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      chest_circumference: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  inputProps={{ min: 40, max: 200 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="دور کمر (سانتی‌متر)"
                  value={formData.waist_circumference || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      waist_circumference: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  inputProps={{ min: 40, max: 200 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  type="number"
                  label="طول آستین (سانتی‌متر)"
                  value={formData.sleeve_length || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      sleeve_length: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  inputProps={{ min: 20, max: 100 }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>انصراف</Button>
            <Button onClick={handleSave} variant="contained" disabled={!formData.name}>
              {editingSize ? 'ذخیره' : 'افزودن'}
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  );
};

