import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  TextField,
  Button,
  Divider,
  RadioGroup,
  FormControlLabel,
  Radio,
  Paper,
  Alert,
} from '@mui/material';
import { DesignTypeOption, TagOption, FamilyOption, DesignTypeKey } from '../types';

interface BatchEditorProps {
  disabled: boolean;
  designTypes: DesignTypeOption[];
  tags: TagOption[];
  families: FamilyOption[];
  selectedCount: number;
  onApply: (payload: {
    typeKey: DesignTypeKey;
    tagIds: string[];
    familyMode: 'none' | 'assign_existing' | 'create_per_item';
    familyId?: string;
  }) => void;
}

export const BatchEditor: React.FC<BatchEditorProps> = ({
  disabled,
  designTypes,
  tags,
  families,
  selectedCount,
  onApply,
}) => {
  const [typeKey, setTypeKey] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<TagOption[]>([]);
  const [familyMode, setFamilyMode] = useState<'none' | 'assign_existing' | 'create_per_item'>('none');
  const [familyId, setFamilyId] = useState<string>('');

  const isFlower = typeKey === 'flower';

  // اگر نوع گل شد: پیشفرض create_per_item
  useEffect(() => {
    if (isFlower) {
      setFamilyMode('create_per_item');
      setFamilyId('');
    } else if (familyMode === 'create_per_item') {
      // اگر از گل به نوع دیگر تغییر کرد، به none برگرد
      setFamilyMode('none');
    }
  }, [isFlower, familyMode]);

  const handleApply = () => {
    if (!typeKey) {
      // UI-level validation - بهتر است toast استفاده شود
      return;
    }
    if (familyMode === 'assign_existing' && !familyId) {
      return;
    }
    onApply({
      typeKey: typeKey as DesignTypeKey,
      tagIds: selectedTags.map((t) => t.id),
      familyMode,
      familyId: familyMode === 'assign_existing' ? familyId : undefined,
    });
  };

  const canApply = typeKey && (familyMode !== 'assign_existing' || familyId);

  return (
    <Box
      sx={{
        opacity: disabled ? 0.5 : 1,
        pointerEvents: disabled ? 'none' : 'auto',
        border: '1px solid #e0e0e0',
        borderRadius: 2,
        p: 2,
        backgroundColor: '#f8f9fa',
        height: 'fit-content',
        position: 'sticky',
        top: 16,
      }}
    >
      <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'bold' }}>
        اعمال روی انتخاب‌ها
      </Typography>
      {selectedCount > 0 && (
        <Typography variant="caption" color="primary" sx={{ display: 'block', mb: 2 }}>
          {selectedCount} فایل انتخاب شده
        </Typography>
      )}
      {disabled && (
        <Alert severity="info" sx={{ mb: 2 }}>
          برای اعمال اطلاعات، چند فایل را انتخاب کنید
        </Alert>
      )}
      <Divider sx={{ mb: 2 }} />

      {/* نوع طرح - الزامی */}
      <FormControl fullWidth size="small" sx={{ mb: 2 }} required>
        <InputLabel>نوع طرح *</InputLabel>
        <Select
          value={typeKey}
          label="نوع طرح *"
          onChange={(e) => setTypeKey(String(e.target.value))}
          error={!typeKey && !disabled}
        >
          {designTypes.map((dt) => (
            <MenuItem key={dt.key} value={dt.key}>
              {dt.label}
            </MenuItem>
          ))}
        </Select>
        {!typeKey && !disabled && (
          <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
            نوع طرح الزامی است
          </Typography>
        )}
      </FormControl>

      {/* تگ‌ها - اختیاری */}
      <Autocomplete
        multiple
        options={tags}
        getOptionLabel={(o) => o.name}
        value={selectedTags}
        onChange={(_, v) => setSelectedTags(v)}
        renderInput={(params) => (
          <TextField {...params} size="small" label="تگ‌ها (اختیاری)" />
        )}
        sx={{ mb: 2 }}
        disabled={disabled}
      />

      <Divider sx={{ my: 2 }} />

      {/* خانواده */}
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
        خانواده (اختیاری)
      </Typography>

      {isFlower ? (
        <Box sx={{ mb: 2 }}>
          <Paper
            sx={{
              p: 2,
              bgcolor: '#e3f2fd',
              border: '1px solid #2196f3',
              mb: 2,
            }}
          >
            <Typography variant="body2" color="primary" fontWeight="bold" sx={{ mb: 0.5 }}>
              خانواده خودکار
            </Typography>
            <Typography variant="caption" color="text.secondary">
              هر گل به صورت خودکار محور یک خانواده جدید می‌شود
            </Typography>
          </Paper>
          <RadioGroup value="create_per_item">
            <FormControlLabel
              value="create_per_item"
              control={<Radio />}
              label="برای هر انتخاب یک خانواده بساز"
              disabled={disabled}
            />
          </RadioGroup>
        </Box>
      ) : (
        <Box sx={{ mb: 2 }}>
          <RadioGroup
            value={familyMode}
            onChange={(e) => setFamilyMode(e.target.value as any)}
          >
            <FormControlLabel
              value="none"
              control={<Radio />}
              label="فعلاً خانواده تعیین نکن"
              disabled={disabled}
            />
            <FormControlLabel
              value="assign_existing"
              control={<Radio />}
              label="اختصاص به خانواده موجود"
              disabled={disabled}
            />
          </RadioGroup>

          {familyMode === 'assign_existing' && (
            <FormControl fullWidth size="small" sx={{ mt: 1 }}>
              <InputLabel>انتخاب خانواده</InputLabel>
              <Select
                value={familyId}
                label="انتخاب خانواده"
                onChange={(e) => setFamilyId(String(e.target.value))}
                disabled={disabled}
              >
                {families.length === 0 ? (
                  <MenuItem disabled>
                    <Typography variant="body2" color="text.secondary">
                      هیچ خانواده‌ای موجود نیست
                    </Typography>
                  </MenuItem>
                ) : (
                  families.map((f) => (
                    <MenuItem key={f.id} value={f.id}>
                      {f.name}
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          )}
        </Box>
      )}

      <Divider sx={{ my: 2 }} />

      {/* خلاصه */}
      {selectedCount > 0 && canApply && (
        <Box sx={{ mb: 2, p: 1.5, bgcolor: '#f5f5f5', borderRadius: 1 }}>
          <Typography variant="caption" fontWeight="bold" display="block" sx={{ mb: 0.5 }}>
            خلاصه عملیات:
          </Typography>
          <Typography variant="caption" display="block">
            نوع: {designTypes.find((dt) => dt.key === typeKey)?.label || '-'}
          </Typography>
          {selectedTags.length > 0 && (
            <Typography variant="caption" display="block">
              تگ‌ها: {selectedTags.map((t) => t.name).join(', ')}
            </Typography>
          )}
          <Typography variant="caption" display="block">
            خانواده:{' '}
            {familyMode === 'create_per_item'
              ? 'ایجاد خودکار'
              : familyMode === 'assign_existing'
              ? families.find((f) => f.id === familyId)?.name || '-'
              : 'بدون خانواده'}
          </Typography>
        </Box>
      )}

      {/* دکمه Apply */}
      <Button
        variant="contained"
        fullWidth
        onClick={handleApply}
        disabled={disabled || !canApply}
        size="large"
      >
        ثبت روی انتخاب‌ها (Apply)
      </Button>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
        بعد از ثبت، تیک‌ها برداشته می‌شوند و می‌توانید ادامه دهید.
      </Typography>
    </Box>
  );
};

