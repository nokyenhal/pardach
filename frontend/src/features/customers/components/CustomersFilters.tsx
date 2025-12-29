import React from 'react';
import {
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Stack,
  Collapse,
  Box,
  IconButton,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';

interface CustomersFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterCity: string;
  onCityChange: (value: string) => void;
  filterType: string;
  onTypeChange: (value: string) => void;
  filterStatus: string;
  onStatusChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (value: number) => void;
  availableCities: string[];
  onClearFilters: () => void;
}

export const CustomersFilters: React.FC<CustomersFiltersProps> = ({
  searchTerm,
  onSearchChange,
  filterCity,
  onCityChange,
  filterType,
  onTypeChange,
  filterStatus,
  onStatusChange,
  sortBy,
  onSortByChange,
  itemsPerPage,
  onItemsPerPageChange,
  availableCities,
  onClearFilters,
}) => {
  const [showFilters, setShowFilters] = React.useState(false);

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="جستجو در نام، تلفن، ایمیل، شهر..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton onClick={() => onSearchChange('')} size="small">
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>شهر</InputLabel>
              <Select
                value={filterCity}
                onChange={(e) => onCityChange(e.target.value)}
                label="شهر"
              >
                <MenuItem value="">همه شهرها</MenuItem>
                {availableCities.map(city => (
                  <MenuItem key={city} value={city}>{city}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>نوع</InputLabel>
              <Select
                value={filterType}
                onChange={(e) => onTypeChange(e.target.value)}
                label="نوع"
              >
                <MenuItem value="all">همه</MenuItem>
                <MenuItem value="individual">فردی</MenuItem>
                <MenuItem value="corporate">شرکتی</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Button
                variant={showFilters ? "contained" : "outlined"}
                startIcon={<FilterIcon />}
                onClick={() => setShowFilters(!showFilters)}
                size="small"
              >
                فیلترها
              </Button>
              <Button
                variant="outlined"
                startIcon={<ClearIcon />}
                onClick={onClearFilters}
                size="small"
              >
                پاک کردن
              </Button>
            </Stack>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        <Collapse in={showFilters}>
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    value={filterStatus}
                    onChange={(e) => onStatusChange(e.target.value)}
                    label="وضعیت"
                  >
                    <MenuItem value="all">همه</MenuItem>
                    <MenuItem value="active">فعال</MenuItem>
                    <MenuItem value="inactive">غیرفعال</MenuItem>
                    <MenuItem value="vip">VIP</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>مرتب‌سازی</InputLabel>
                  <Select
                    value={sortBy}
                    onChange={(e) => onSortByChange(e.target.value)}
                    label="مرتب‌سازی"
                  >
                    <MenuItem value="newest">جدیدترین</MenuItem>
                    <MenuItem value="oldest">قدیمی‌ترین</MenuItem>
                    <MenuItem value="name">نام</MenuItem>
                    <MenuItem value="phone">تلفن</MenuItem>
                    <MenuItem value="city">شهر</MenuItem>
                    <MenuItem value="orderCount">تعداد سفارش</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>تعداد در صفحه</InputLabel>
                  <Select
                    value={itemsPerPage}
                    onChange={(e) => onItemsPerPageChange(e.target.value as number)}
                    label="تعداد در صفحه"
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={20}>20</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};
