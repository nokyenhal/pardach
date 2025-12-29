import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  TextField,
  Checkbox,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';
import { Info as InfoIcon, Save as SaveIcon } from '@mui/icons-material';
import { useAuth } from '../../../contexts/AuthContext';

interface SizeMeasurement {
  height?: number; // قد (سانتی‌متر)
  chest?: number; // دور سینه
  waist?: number; // دور کمر
  sleeve?: number; // آستین
  shoulder?: number; // عرض شانه
}

interface SizeSelectionStepProps {
  sizes?: Array<{ size: string; quantity: number }>;
  measurements?: SizeMeasurement;
  onSaveSizes: (sizes: Array<{ size: string; quantity: number }>) => void;
  onSaveMeasurements: (measurements: SizeMeasurement) => void;
  onSaveAsDefault?: (sizes: Array<{ size: string; quantity: number }> | SizeMeasurement) => void;
  savedSizes?: Array<{ size: string; quantity: number }>;
  savedMeasurements?: SizeMeasurement;
}

const STANDARD_SIZES = [
  { value: 'XS', label: 'XS (بسیار کوچک)', chest: '82-86', waist: '66-70', height: '150-160' },
  { value: 'S', label: 'S (کوچک)', chest: '86-90', waist: '70-74', height: '160-170' },
  { value: 'M', label: 'M (متوسط)', chest: '90-94', waist: '74-78', height: '170-175' },
  { value: 'L', label: 'L (بزرگ)', chest: '94-98', waist: '78-82', height: '175-180' },
  { value: 'XL', label: 'XL (خیلی بزرگ)', chest: '98-102', waist: '82-86', height: '180-185' },
  { value: 'XXL', label: 'XXL', chest: '102-106', waist: '86-90', height: '185-190' },
];

export const SizeSelectionStep: React.FC<SizeSelectionStepProps> = ({
  sizes = [],
  measurements,
  onSaveSizes,
  onSaveMeasurements,
  onSaveAsDefault,
  savedSizes,
  savedMeasurements,
}) => {
  const [sizeMode, setSizeMode] = useState<'standard' | 'custom'>('standard');
  const [selectedSizes, setSelectedSizes] = useState<Array<{ size: string; quantity: number }>>(sizes);
  const [customMeasurements, setCustomMeasurements] = useState<SizeMeasurement>(measurements || {});
  const [saveAsDefault, setSaveAsDefault] = useState(false);

  const handleSizeQuantityChange = (size: string, quantity: number) => {
    const updated = selectedSizes.filter(s => s.size !== size);
    if (quantity > 0) {
      updated.push({ size, quantity });
    }
    setSelectedSizes(updated);
  };

  const handleMeasurementChange = (field: keyof SizeMeasurement, value: number) => {
    setCustomMeasurements({
      ...customMeasurements,
      [field]: value > 0 ? value : undefined,
    });
  };

  const handleContinue = () => {
    if (sizeMode === 'standard') {
      if (selectedSizes.length === 0) {
        alert('لطفاً حداقل یک سایز انتخاب کنید');
        return;
      }
      onSaveSizes(selectedSizes);
      if (saveAsDefault && onSaveAsDefault) {
        onSaveAsDefault(selectedSizes);
      }
    } else {
      if (!customMeasurements.height || !customMeasurements.chest) {
        alert('لطفاً حداقل قد و دور سینه را وارد کنید');
        return;
      }
      onSaveMeasurements(customMeasurements);
      if (saveAsDefault && onSaveAsDefault) {
        onSaveAsDefault(customMeasurements);
      }
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        انتخاب اندازه
      </Typography>
      <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
        اگر اندازه دقیق را نمی‌دانید، «سایز سریع» را انتخاب کنید یا اجازه دهید کارگاه اندازه‌گیری کند.
      </Alert>

      <FormControl component="fieldset" sx={{ mb: 3 }}>
        <FormLabel component="legend">نوع اندازه</FormLabel>
        <RadioGroup
          row
          value={sizeMode}
          onChange={(e) => setSizeMode(e.target.value as 'standard' | 'custom')}
        >
          <FormControlLabel value="standard" control={<Radio />} label="سایز سریع (S/M/L/XL)" />
          <FormControlLabel value="custom" control={<Radio />} label="اندازه دقیق (سانتی‌متر)" />
        </RadioGroup>
      </FormControl>

      {sizeMode === 'standard' ? (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            انتخاب سایز و تعداد
          </Typography>
          
          {/* Size guide table */}
          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>سایز</TableCell>
                  <TableCell>دور سینه (سانتی‌متر)</TableCell>
                  <TableCell>دور کمر (سانتی‌متر)</TableCell>
                  <TableCell>قد (سانتی‌متر)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {STANDARD_SIZES.map((size) => (
                  <TableRow key={size.value}>
                    <TableCell>
                      <Chip label={size.value} size="small" />
                    </TableCell>
                    <TableCell>{size.chest}</TableCell>
                    <TableCell>{size.waist}</TableCell>
                    <TableCell>{size.height}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Grid container spacing={2}>
            {STANDARD_SIZES.map((size) => {
              const selected = selectedSizes.find(s => s.size === size.value);
              const quantity = selected?.quantity || 0;
              return (
                <Grid item xs={6} sm={4} md={3} key={size.value}>
                  <Card variant={quantity > 0 ? 'elevation' : 'outlined'} elevation={quantity > 0 ? 2 : 0}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom align="center">
                        {size.value}
                      </Typography>
                      <TextField
                        fullWidth
                        type="number"
                        label="تعداد"
                        value={quantity}
                        onChange={(e) => handleSizeQuantityChange(size.value, parseInt(e.target.value) || 0)}
                        inputProps={{ min: 0 }}
                        size="small"
                      />
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {selectedSizes.length > 0 && (
            <Alert severity="success" sx={{ mt: 3 }}>
              <Typography variant="body2">
                مجموع: {selectedSizes.reduce((sum, s) => sum + s.quantity, 0)} عدد
              </Typography>
            </Alert>
          )}
        </Box>
      ) : (
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            وارد کردن اندازه دقیق (سانتی‌متر)
          </Typography>
          
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="قد (سانتی‌متر)"
                value={customMeasurements.height || ''}
                onChange={(e) => handleMeasurementChange('height', parseFloat(e.target.value))}
                helperText="محدوده: 40-220 سانتی‌متر"
                inputProps={{ min: 40, max: 220 }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="دور سینه (سانتی‌متر)"
                value={customMeasurements.chest || ''}
                onChange={(e) => handleMeasurementChange('chest', parseFloat(e.target.value))}
                helperText="محدوده: 50-150 سانتی‌متر"
                inputProps={{ min: 50, max: 150 }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="دور کمر (سانتی‌متر)"
                value={customMeasurements.waist || ''}
                onChange={(e) => handleMeasurementChange('waist', parseFloat(e.target.value))}
                helperText="اختیاری - محدوده: 40-150 سانتی‌متر"
                inputProps={{ min: 40, max: 150 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="طول آستین (سانتی‌متر)"
                value={customMeasurements.sleeve || ''}
                onChange={(e) => handleMeasurementChange('sleeve', parseFloat(e.target.value))}
                helperText="اختیاری - محدوده: 30-100 سانتی‌متر"
                inputProps={{ min: 30, max: 100 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="عرض شانه (سانتی‌متر)"
                value={customMeasurements.shoulder || ''}
                onChange={(e) => handleMeasurementChange('shoulder', parseFloat(e.target.value))}
                helperText="اختیاری - محدوده: 30-80 سانتی‌متر"
                inputProps={{ min: 30, max: 80 }}
              />
            </Grid>
          </Grid>
        </Box>
      )}

      {onSaveAsDefault && (
        <Box sx={{ mt: 3 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={saveAsDefault}
                onChange={(e) => setSaveAsDefault(e.target.checked)}
              />
            }
            label="به عنوان اندازه پیش‌فرض من ذخیره کن"
          />
        </Box>
      )}

      {savedSizes && savedSizes.length > 0 && (
        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2">
            اندازه‌های ذخیره شده شما: {savedSizes.map(s => `${s.size}×${s.quantity}`).join(', ')}
          </Typography>
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleContinue}
          disabled={sizeMode === 'standard' ? selectedSizes.length === 0 : !customMeasurements.height || !customMeasurements.chest}
        >
          ادامه
        </Button>
      </Box>
    </Box>
  );
};

