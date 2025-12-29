import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Checkbox,
  Box,
  Typography,
  Chip,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Group as GroupIcon,
  Check as CheckIcon,
} from '@mui/icons-material';
import { useCatalog } from '../hooks/useCatalog';

interface FamilySelectionModalProps {
  open: boolean;
  onClose: () => void;
  onFamilySelect?: (family: any) => void;
  multiSelect?: boolean;
  selectedFamilies?: any[];
}

export const FamilySelectionModal: React.FC<FamilySelectionModalProps> = ({
  open,
  onClose,
  onFamilySelect,
  multiSelect = false,
  selectedFamilies = [],
}) => {
  const { families, loading, error } = useCatalog();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamilyIds, setSelectedFamilyIds] = useState<string[]>([]);
  const [newFamilyName, setNewFamilyName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Initialize selected families
  useEffect(() => {
    if (selectedFamilies.length > 0) {
      setSelectedFamilyIds(selectedFamilies.map(f => f.id));
    }
  }, [selectedFamilies]);

  // Filter families based on search term
  const filteredFamilies = useMemo(() => {
    if (!searchTerm) return families;
    return families.filter(family =>
      family.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [families, searchTerm]);

  // Handle family selection
  const handleFamilySelect = useCallback((family: any) => {
    if (multiSelect) {
      setSelectedFamilyIds(prev => {
        if (prev.includes(family.id)) {
          return prev.filter(id => id !== family.id);
        } else {
          return [...prev, family.id];
        }
      });
    } else {
      setSelectedFamilyIds([family.id]);
    }
  }, [multiSelect]);

  // Handle create new family
  const handleCreateFamily = useCallback(async () => {
    if (!newFamilyName.trim()) return;

    try {
      // Create new family logic would go here
      console.log('Creating new family:', newFamilyName);
      setNewFamilyName('');
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating family:', error);
    }
  }, [newFamilyName]);

  // Handle confirm selection
  const handleConfirm = useCallback(() => {
    const selectedFamilies = families.filter(f => selectedFamilyIds.includes(f.id));
    
    if (onFamilySelect) {
      if (multiSelect) {
        onFamilySelect(selectedFamilies);
      } else {
        onFamilySelect(selectedFamilies[0] || null);
      }
    }
    
    onClose();
  }, [families, selectedFamilyIds, onFamilySelect, multiSelect, onClose]);

  // Handle close
  const handleClose = useCallback(() => {
    setSearchTerm('');
    setSelectedFamilyIds([]);
    setNewFamilyName('');
    setShowCreateForm(false);
    onClose();
  }, [onClose]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: { minHeight: 500 }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GroupIcon />
            <Typography variant="h6">
              {multiSelect ? 'انتخاب خانواده‌ها' : 'انتخاب خانواده'}
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {/* Search */}
        <TextField
          fullWidth
          placeholder="جستجو در خانواده‌ها..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />,
          }}
          sx={{ mb: 2 }}
        />

        {/* Create New Family */}
        <Box sx={{ mb: 2 }}>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => setShowCreateForm(!showCreateForm)}
            fullWidth
          >
            ایجاد خانواده جدید
          </Button>
          
          {showCreateForm && (
            <Box sx={{ mt: 2, p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
              <TextField
                fullWidth
                label="نام خانواده جدید"
                value={newFamilyName}
                onChange={(e) => setNewFamilyName(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={handleCreateFamily}
                  disabled={!newFamilyName.trim()}
                  size="small"
                >
                  ایجاد
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => setShowCreateForm(false)}
                  size="small"
                >
                  لغو
                </Button>
              </Box>
            </Box>
          )}
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Families List */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            خطا در بارگذاری خانواده‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
          </Alert>
        ) : (
          <List sx={{ maxHeight: 300, overflow: 'auto' }}>
            {filteredFamilies.length === 0 ? (
              <ListItem>
                <ListItemText
                  primary="هیچ خانواده‌ای یافت نشد"
                  secondary={searchTerm ? 'لطفاً عبارت جستجو را تغییر دهید' : 'هنوز خانواده‌ای ایجاد نشده است'}
                />
              </ListItem>
            ) : (
              filteredFamilies.map((family) => (
                <ListItem key={family.id} disablePadding>
                  <ListItemButton
                    onClick={() => handleFamilySelect(family)}
                    selected={selectedFamilyIds.includes(family.id)}
                    sx={{
                      borderRadius: 1,
                      mb: 0.5,
                      '&.Mui-selected': {
                        backgroundColor: 'primary.light',
                        '&:hover': {
                          backgroundColor: 'primary.light',
                        },
                      },
                    }}
                  >
                    <ListItemIcon>
                      <Checkbox
                        checked={selectedFamilyIds.includes(family.id)}
                        onChange={() => handleFamilySelect(family)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle1">
                            {family.name}
                          </Typography>
                          {(family as any).memberCount && (
                            <Chip
                              label={`${(family as any).memberCount} عضو`}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <Typography variant="body2" color="text.secondary">
                          {(family as any).type || 'خانواده عمومی'}
                        </Typography>
                      }
                    />
                    {selectedFamilyIds.includes(family.id) && (
                      <CheckIcon color="primary" />
                    )}
                  </ListItemButton>
                </ListItem>
              ))
            )}
          </List>
        )}

        {/* Selected Families Summary */}
        {selectedFamilyIds.length > 0 && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
            <Typography variant="body2" color="primary.contrastText" gutterBottom>
              {multiSelect ? 'خانواده‌های انتخاب شده:' : 'خانواده انتخاب شده:'}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {selectedFamilyIds.map(id => {
                const family = families.find(f => f.id === id);
                return family ? (
                  <Chip
                    key={id}
                    label={family.name}
                    size="small"
                    color="primary"
                    onDelete={() => handleFamilySelect(family)}
                  />
                ) : null;
              })}
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose}>
          لغو
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          disabled={selectedFamilyIds.length === 0}
        >
          {multiSelect ? 'تأیید انتخاب‌ها' : 'تأیید انتخاب'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
