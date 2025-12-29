import React, { useState, useEffect } from 'react';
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
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  LocationOn as LocationIcon,
  Star as StarIcon,
  AccessTime as TimeIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
  MyLocation as MyLocationIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { workshopApi } from '../../../services/api/workshop';
import { useAuth } from '../../../contexts/AuthContext';

interface Workshop {
  id: string;
  name: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  capacity?: number;
  rating?: number;
  estimated_days?: number;
  is_active?: boolean;
  distance?: number; // فاصله بر اساس کیلومتر (اگر موقعیت مکانی موجود باشد)
}

interface WorkshopSelectionStepProps {
  selectedWorkshop?: string;
  onSelectWorkshop: (workshopId: string) => void;
  bringOwnFabric?: boolean;
  onBringOwnFabricChange?: (bring: boolean) => void;
}

export const WorkshopSelectionStep: React.FC<WorkshopSelectionStepProps> = ({
  selectedWorkshop,
  onSelectWorkshop,
  bringOwnFabric = false,
  onBringOwnFabricChange,
}) => {
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);

  // Fetch workshops
  const { data: workshopsData, isLoading } = useQuery({
    queryKey: ['workshops'],
    queryFn: async () => {
      const response = await workshopApi.getWorkshops();
      return response.data || [];
    },
  });

  const workshops: Workshop[] = Array.isArray(workshopsData) ? workshopsData : [];

  // Request location permission
  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationPermission('granted');
          setLocationDialogOpen(false);
          // Here you would calculate distances to workshops
        },
        (error) => {
          setLocationPermission('denied');
          setLocationDialogOpen(false);
        }
      );
    }
  };

  const handleWorkshopSelect = (workshopId: string) => {
    onSelectWorkshop(workshopId);
  };

  // Sort workshops by distance if location is available
  const sortedWorkshops = userLocation
    ? [...workshops].sort((a, b) => (a.distance || 0) - (b.distance || 0))
    : workshops;

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        انتخاب کارگاه
      </Typography>
      
      <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
        برای نمایش نزدیک‌ترین کارگاه‌ها، اجازه موقعیت مکانی لازم است. نزدیک‌ترین کارگاه‌ها بر اساس موقعیت شما پیشنهاد می‌شود.
      </Alert>

      {/* Location permission request */}
      {locationPermission === 'prompt' && (
        <Card sx={{ mb: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <MyLocationIcon />
                <Box>
                  <Typography variant="body1" fontWeight="bold">
                    پیدا کردن نزدیک‌ترین کارگاه
                  </Typography>
                  <Typography variant="body2">
                    با اجازه موقعیت مکانی، کارگاه‌های نزدیک به شما نمایش داده می‌شود
                  </Typography>
                </Box>
              </Box>
              <Button
                variant="contained"
                color="inherit"
                onClick={() => setLocationDialogOpen(true)}
                startIcon={<LocationIcon />}
              >
                اجازه موقعیت
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Bring own fabric option */}
      {onBringOwnFabricChange && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <FormControlLabel
              control={
                <Radio
                  checked={bringOwnFabric}
                  onChange={(e) => onBringOwnFabricChange(e.target.checked)}
                />
              }
              label="خودم بعداً پارچه را می‌آورم (بدون رزرو ارسال)"
            />
          </CardContent>
        </Card>
      )}

      {/* Workshops list */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : sortedWorkshops.length === 0 ? (
        <Alert severity="warning">
          کارگاهی در دسترس نیست
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {sortedWorkshops.map((workshop) => (
            <Grid item xs={12} sm={6} key={workshop.id}>
              <Card
                variant={selectedWorkshop === workshop.id ? 'elevation' : 'outlined'}
                elevation={selectedWorkshop === workshop.id ? 4 : 0}
                sx={{
                  cursor: 'pointer',
                  border: selectedWorkshop === workshop.id ? 2 : 1,
                  borderColor: selectedWorkshop === workshop.id ? 'primary.main' : 'divider',
                  '&:hover': {
                    borderColor: 'primary.main',
                    boxShadow: 2,
                  },
                }}
                onClick={() => handleWorkshopSelect(workshop.id)}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', mb: 2 }}>
                    <Box>
                      <Typography variant="h6" gutterBottom>
                        {workshop.name}
                      </Typography>
                      {workshop.city && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                          <LocationIcon fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {workshop.city}
                            {workshop.distance && ` (${workshop.distance.toFixed(1)} کیلومتر)`}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                    {selectedWorkshop === workshop.id && (
                      <CheckIcon color="primary" />
                    )}
                  </Box>

                  {workshop.rating && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                      <StarIcon fontSize="small" sx={{ color: 'warning.main' }} />
                      <Typography variant="body2">{workshop.rating.toFixed(1)}</Typography>
                    </Box>
                  )}

                  {workshop.estimated_days && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                      <TimeIcon fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        زمان تقریبی: {workshop.estimated_days} روز
                      </Typography>
                    </Box>
                  )}

                  {workshop.capacity && (
                    <Chip
                      label={`ظرفیت: ${workshop.capacity}`}
                      size="small"
                      sx={{ mr: 1, mb: 1 }}
                    />
                  )}

                  {workshop.address && (
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                      {workshop.address}
                    </Typography>
                  )}

                  {workshop.phone && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      تلفن: {workshop.phone}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Location permission dialog */}
      <Dialog open={locationDialogOpen} onClose={() => setLocationDialogOpen(false)}>
        <DialogTitle>
          اجازه دسترسی به موقعیت مکانی
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" paragraph>
            برای نمایش کارگاه‌های نزدیک به شما، به موقعیت مکانی شما نیاز داریم.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            این اطلاعات فقط برای پیدا کردن نزدیک‌ترین کارگاه استفاده می‌شود و ذخیره نمی‌شود.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLocationDialogOpen(false)}>
            انصراف
          </Button>
          <Button variant="contained" onClick={requestLocation}>
            اجازه دادن
          </Button>
        </DialogActions>
      </Dialog>

      {selectedWorkshop && (
        <Alert severity="success" sx={{ mt: 3 }}>
          کارگاه انتخاب شد: {sortedWorkshops.find(w => w.id === selectedWorkshop)?.name}
        </Alert>
      )}
    </Box>
  );
};

