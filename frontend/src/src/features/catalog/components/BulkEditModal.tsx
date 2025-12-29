import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Chip,
  IconButton,
  Divider,
  Alert,
  CircularProgress,
  FormControlLabel,
  Switch,
  Autocomplete,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  Edit as EditIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useCatalog } from '../hooks/useCatalog';
import { FamilySelectionModal } from './FamilySelectionModal';

interface BulkEditModalProps {
  open: boolean;
  onClose: () => void;
  selectedDesignIds: string[];
}

export const BulkEditModal: React.FC<BulkEditModalProps> = ({
  open,
  onClose,
  selectedDesignIds,
}) => {
  const { designs, families, loading, error } = useCatalog();
  const [saving, setSaving] = useState(false);
  const [showFamilySelection, setShowFamilySelection] = useState(false);
  const [formData, setFormData] = useState({
    tags: {
      action: 'keep' as 'keep' | 'add' | 'remove' | 'replace',
      values: [] as string[],
    },
    type: {
      action: 'keep' as 'keep' | 'change',
      value: '',
    },
    status: {
      action: 'keep' as 'keep' | 'change',
      value: '',
    },
    family: {
      action: 'keep' as 'keep' | 'assign' | 'remove' | 'create',
      familyId: '',
      newFamilyName: '',
    },
  });
  const [newTag, setNewTag] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Available options
  const availableTags = [
    'دکوک یا سبزو', 'پلیوار', 'بنارسی', 'آدینک', 
    'مرچوک', 'باغ بهار', 'کشوک'
  ];

  const designTypes = [
    'گل', 'کپ گل', 'بنک', 'ابزار', 'تک', 'درزی'
  ];

  const designStatuses = [
    'new', 'approved', 'rejected', 'archived'
  ];

  // Get selected designs
  const selectedDesigns = useMemo(() => {
    const designsArray = Array.isArray(designs) ? designs : [];
    return (designsArray as any[]).filter((design: any) => selectedDesignIds.includes(design.id));
  }, [designs, selectedDesignIds]);

  // Get unique values from selected designs
  const uniqueValues = useMemo(() => {
    const allTags = new Set<string>();
    const allTypes = new Set<string>();
    const allStatuses = new Set<string>();
    const allFamilies = new Set<string>();

    selectedDesigns.forEach(design => {
      if (design.tags) {
        design.tags.forEach(tag => allTags.add(tag));
      }
      if (design.type) allTypes.add(design.type);
      if (design.status) allStatuses.add(design.status);
      if (design.family) allFamilies.add(design.family);
    });

    return {
      tags: Array.from(allTags),
      types: Array.from(allTypes),
      statuses: Array.from(allStatuses),
      families: Array.from(allFamilies),
    };
  }, [selectedDesigns]);

  // Handle form data changes
  const handleFormDataChange = useCallback((field: string, subField: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field as keyof typeof prev],
        [subField]: value,
      },
    }));
  }, []);

  // Handle add tag
  const handleAddTag = useCallback(() => {
    if (!newTag.trim() || formData.tags.values.includes(newTag)) return;
    
    setFormData(prev => ({
      ...prev,
      tags: {
        ...prev.tags,
        values: [...prev.tags.values, newTag],
      },
    }));
    setNewTag('');
  }, [newTag, formData.tags.values]);

  // Handle remove tag
  const handleRemoveTag = useCallback((tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: {
        ...prev.tags,
        values: prev.tags.values.filter(tag => tag !== tagToRemove),
      },
    }));
  }, []);

  // Handle family selection
  const handleFamilySelect = useCallback((family: any) => {
    if (family) {
      setFormData(prev => ({
        ...prev,
        family: {
          ...prev.family,
          familyId: family.id,
        },
      }));
    }
    setShowFamilySelection(false);
  }, []);

  // Handle save changes
  const handleSave = useCallback(async () => {
    setSaving(true);
    setErrors({});

    try {
      // Validation
      const newErrors: Record<string, string> = {};
      
      if (formData.family.action === 'create' && !formData.family.newFamilyName.trim()) {
        newErrors.familyName = 'نام خانواده جدید الزامی است';
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        setSaving(false);
        return;
      }

      // Apply changes to selected designs
      const updates = selectedDesigns.map(design => {
        const updatedDesign = { ...design };

        // Apply tag changes
        if (formData.tags.action !== 'keep') {
          switch (formData.tags.action) {
            case 'add':
              updatedDesign.tags = [...(design.tags || []), ...formData.tags.values];
              break;
            case 'remove':
              updatedDesign.tags = (design.tags || []).filter(tag => !formData.tags.values.includes(tag));
              break;
            case 'replace':
              updatedDesign.tags = formData.tags.values;
              break;
          }
        }

        // Apply type changes
        if (formData.type.action === 'change' && formData.type.value) {
          updatedDesign.type = formData.type.value;
        }

        // Apply status changes
        if (formData.status.action === 'change' && formData.status.value) {
          updatedDesign.status = formData.status.value;
        }

        // Apply family changes
        if (formData.family.action !== 'keep') {
          switch (formData.family.action) {
            case 'assign':
              if (formData.family.familyId) {
                const family = families.find(f => f.id === formData.family.familyId);
                updatedDesign.family = family?.name || '';
                updatedDesign.familyId = formData.family.familyId;
              }
              break;
            case 'remove':
              updatedDesign.family = '';
              updatedDesign.familyId = '';
              break;
            case 'create':
              if (formData.family.newFamilyName) {
                updatedDesign.family = formData.family.newFamilyName;
                updatedDesign.familyId = `new-${Date.now()}`;
              }
              break;
          }
        }

        return updatedDesign;
      });

      // Save changes (this would typically call an API)
      console.log('Saving bulk changes:', updates);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onClose();
    } catch (error) {
      console.error('Error saving bulk changes:', error);
      setErrors({ general: 'خطا در ذخیره تغییرات' });
    } finally {
      setSaving(false);
    }
  }, [formData, selectedDesigns, families, onClose]);

  // Handle close
  const handleClose = useCallback(() => {
    setFormData({
      tags: { action: 'keep', values: [] },
      type: { action: 'keep', value: '' },
      status: { action: 'keep', value: '' },
      family: { action: 'keep', familyId: '', newFamilyName: '' },
    });
    setNewTag('');
    setErrors({});
    onClose();
  }, [onClose]);

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { minHeight: 600 }
        }}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <EditIcon />
              <Typography variant="h6">
                ویرایش دسته‌ای ({selectedDesignIds.length} طرح)
              </Typography>
            </Box>
            <IconButton onClick={handleClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              خطا در بارگذاری داده‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
            </Alert>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* General Error */}
              {errors.general && (
                <Alert severity="error">{errors.general}</Alert>
              )}

              {/* Tags Section */}
              <Accordion defaultExpanded>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">برچسب‌ها</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>عملیات برچسب‌ها</InputLabel>
                      <Select
                        value={formData.tags.action}
                        label="عملیات برچسب‌ها"
                        onChange={(e) => handleFormDataChange('tags', 'action', e.target.value)}
                      >
                        <MenuItem value="keep">نگه داشتن برچسب‌های موجود</MenuItem>
                        <MenuItem value="add">اضافه کردن برچسب‌های جدید</MenuItem>
                        <MenuItem value="remove">حذف برچسب‌های انتخاب شده</MenuItem>
                        <MenuItem value="replace">جایگزینی همه برچسب‌ها</MenuItem>
                      </Select>
                    </FormControl>

                    {formData.tags.action !== 'keep' && (
                      <>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Autocomplete
                            freeSolo
                            options={availableTags}
                            value={newTag}
                            onChange={(_, value) => setNewTag(value || '')}
                            onInputChange={(_, value) => setNewTag(value)}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label="برچسب جدید"
                                placeholder="نام برچسب را وارد کنید"
                              />
                            )}
                            sx={{ flexGrow: 1 }}
                          />
                          <Button
                            variant="outlined"
                            startIcon={<AddIcon />}
                            onClick={handleAddTag}
                            disabled={!newTag.trim()}
                          >
                            اضافه
                          </Button>
                        </Box>

                        {formData.tags.values.length > 0 && (
                          <Box>
                            <Typography variant="body2" gutterBottom>
                              برچسب‌های انتخاب شده:
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                              {formData.tags.values.map((tag, index) => (
                                <Chip
                                  key={index}
                                  label={tag}
                                  onDelete={() => handleRemoveTag(tag)}
                                  color="primary"
                                  variant="outlined"
                                />
                              ))}
                            </Box>
                          </Box>
                        )}
                      </>
                    )}

                    {uniqueValues.tags.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          برچسب‌های موجود در طرح‌های انتخاب شده:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {uniqueValues.tags.map((tag, index) => (
                            <Chip
                              key={index}
                              label={tag}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Type Section */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">نوع طرح</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>عملیات نوع</InputLabel>
                      <Select
                        value={formData.type.action}
                        label="عملیات نوع"
                        onChange={(e) => handleFormDataChange('type', 'action', e.target.value)}
                      >
                        <MenuItem value="keep">نگه داشتن نوع موجود</MenuItem>
                        <MenuItem value="change">تغییر نوع</MenuItem>
                      </Select>
                    </FormControl>

                    {formData.type.action === 'change' && (
                      <FormControl fullWidth>
                        <InputLabel>نوع جدید</InputLabel>
                        <Select
                          value={formData.type.value}
                          label="نوع جدید"
                          onChange={(e) => handleFormDataChange('type', 'value', e.target.value)}
                        >
                          {designTypes.map(type => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {uniqueValues.types.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          انواع موجود در طرح‌های انتخاب شده:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {uniqueValues.types.map((type, index) => (
                            <Chip
                              key={index}
                              label={type}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Status Section */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">وضعیت</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>عملیات وضعیت</InputLabel>
                      <Select
                        value={formData.status.action}
                        label="عملیات وضعیت"
                        onChange={(e) => handleFormDataChange('status', 'action', e.target.value)}
                      >
                        <MenuItem value="keep">نگه داشتن وضعیت موجود</MenuItem>
                        <MenuItem value="change">تغییر وضعیت</MenuItem>
                      </Select>
                    </FormControl>

                    {formData.status.action === 'change' && (
                      <FormControl fullWidth>
                        <InputLabel>وضعیت جدید</InputLabel>
                        <Select
                          value={formData.status.value}
                          label="وضعیت جدید"
                          onChange={(e) => handleFormDataChange('status', 'value', e.target.value)}
                        >
                          {designStatuses.map(status => (
                            <MenuItem key={status} value={status}>{status}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}

                    {uniqueValues.statuses.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          وضعیت‌های موجود در طرح‌های انتخاب شده:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {uniqueValues.statuses.map((status, index) => (
                            <Chip
                              key={index}
                              label={status}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>

              {/* Family Section */}
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="h6">خانواده</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <FormControl fullWidth>
                      <InputLabel>عملیات خانواده</InputLabel>
                      <Select
                        value={formData.family.action}
                        label="عملیات خانواده"
                        onChange={(e) => handleFormDataChange('family', 'action', e.target.value)}
                      >
                        <MenuItem value="keep">نگه داشتن خانواده موجود</MenuItem>
                        <MenuItem value="assign">اختصاص به خانواده موجود</MenuItem>
                        <MenuItem value="remove">حذف از خانواده</MenuItem>
                        <MenuItem value="create">ایجاد خانواده جدید</MenuItem>
                      </Select>
                    </FormControl>

                    {formData.family.action === 'assign' && (
                      <Box>
                        <Button
                          variant="outlined"
                          onClick={() => setShowFamilySelection(true)}
                          fullWidth
                        >
                          انتخاب خانواده
                        </Button>
                        {formData.family.familyId && (
                          <Box sx={{ mt: 1 }}>
                            <Chip
                              label={families.find(f => f.id === formData.family.familyId)?.name || 'نامشخص'}
                              onDelete={() => handleFormDataChange('family', 'familyId', '')}
                              color="primary"
                            />
                          </Box>
                        )}
                      </Box>
                    )}

                    {formData.family.action === 'create' && (
                      <TextField
                        fullWidth
                        label="نام خانواده جدید"
                        value={formData.family.newFamilyName}
                        onChange={(e) => handleFormDataChange('family', 'newFamilyName', e.target.value)}
                        error={!!errors.familyName}
                        helperText={errors.familyName}
                      />
                    )}

                    {uniqueValues.families.length > 0 && (
                      <Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          خانواده‌های موجود در طرح‌های انتخاب شده:
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {uniqueValues.families.map((family, index) => (
                            <Chip
                              key={index}
                              label={family}
                              size="small"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </AccordionDetails>
              </Accordion>
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            لغو
          </Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={saving}
            startIcon={saving ? <CircularProgress size={20} /> : <EditIcon />}
          >
            {saving ? 'در حال ذخیره...' : 'اعمال تغییرات'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Family Selection Modal */}
      <FamilySelectionModal
        open={showFamilySelection}
        onClose={() => setShowFamilySelection(false)}
        onFamilySelect={handleFamilySelect}
        multiSelect={false}
      />
    </>
  );
};
