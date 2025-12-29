import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Card,
  CardContent,
  CardActions,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { MainLayout } from '../../../app/layout/MainLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sizesApi } from '../../../services/api/sizes';
import { SizeForm } from '../components/SizeForm';

interface Size {
  id: string;
  name: string;
  width: number;
  height: number;
  unit: 'mm' | 'cm' | 'inch';
  category: string;
  description: string;
  isActive: boolean;
}

// Mock data removed - using real API data

const SizesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSize, setEditingSize] = useState<any>(null);

  const queryClient = useQueryClient();

  // Fetch sizes data
  const { data: sizesResponse, isLoading, error } = useQuery({
    queryKey: ['sizes', { search: searchTerm }],
    queryFn: async () => {
      return await sizesApi.getAll();
    },
  });
  const sizes = Array.isArray(sizesResponse) ? sizesResponse : (sizesResponse?.results || []);

  // Delete mutation
  const deleteSizeMutation = useMutation({
    mutationFn: sizesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
    },
  });

  // Transform API data to match UI expectations
  const transformedSizes = sizes.map(size => ({
    id: size.id,
    name: size.name,
    width: size.width || 0,
    height: size.height || 0,
    unit: size.unit || 'mm',
    category: size.category || 'بدون دسته',
    description: size.description || '',
    isActive: size.isActive !== false,
  }));

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, sizeId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedSize(sizeId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSize(null);
  };

  const handleViewSize = () => {
    if (selectedSize) {
      console.log('View size:', selectedSize);
    }
    handleMenuClose();
  };

  const handleEditSize = () => {
    if (selectedSize) {
      const size = sizes.find((s: any) => s.id === selectedSize);
      if (size) {
        setEditingSize(size);
        setOpenDialog(true);
      }
    }
    handleMenuClose();
  };

  const handleDeleteSize = () => {
    if (selectedSize) {
      deleteSizeMutation.mutate(selectedSize);
    }
    handleMenuClose();
  };

  const handleAddSize = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingSize(null);
  };

  // Filter data on client side for now (can be moved to API later)
  const filteredSizes = transformedSizes.filter(size =>
    size.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    size.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    size.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            اندازه‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddSize}
          >
            اندازه جدید
          </Button>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              placeholder="جستجو در اندازه‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1 }}
            />
            <Button
              variant={viewMode === 'table' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('table')}
            >
              جدول
            </Button>
            <Button
              variant={viewMode === 'grid' ? 'contained' : 'outlined'}
              onClick={() => setViewMode('grid')}
            >
              کارت
            </Button>
          </Box>
        </Paper>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            خطا در بارگذاری اندازه‌ها: {error instanceof Error ? error.message : 'خطای ناشناخته'}
          </Alert>
        ) : viewMode === 'table' ? (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>نام</TableCell>
                  <TableCell>ابعاد</TableCell>
                  <TableCell>دسته‌بندی</TableCell>
                  <TableCell>توضیحات</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell>عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSizes.map((size) => (
                  <TableRow key={size.id}>
                    <TableCell>{size.name}</TableCell>
                    <TableCell>
                      {size.width} × {size.height} {size.unit}
                    </TableCell>
                    <TableCell>{size.category}</TableCell>
                    <TableCell>{size.description}</TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: size.isActive ? 'success.main' : 'error.main',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={(e) => handleMenuOpen(e, size.id)}
                      >
                        <MoreIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Grid container spacing={3}>
            {filteredSizes.map((size) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={size.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="h6" component="h2">
                        {size.name}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, size.id)}
                      >
                        <MoreIcon />
                      </IconButton>
                    </Box>
                    
                    <Typography variant="h5" color="primary" gutterBottom>
                      {size.width} × {size.height} {size.unit}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {size.category}
                    </Typography>
                    
                    <Typography variant="body2" paragraph>
                      {size.description}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: size.isActive ? 'success.main' : 'error.main',
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {size.isActive ? 'فعال' : 'غیرفعال'}
                      </Typography>
                    </Box>
                  </CardContent>
                  
                  <CardActions>
                    <Button size="small" startIcon={<ViewIcon />}>
                      مشاهده
                    </Button>
                    <Button size="small" startIcon={<EditIcon />}>
                      ویرایش
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewSize}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          <MenuItem onClick={handleEditSize}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
          <MenuItem 
            onClick={handleDeleteSize}
            disabled={deleteSizeMutation.isPending}
          >
            <DeleteIcon sx={{ mr: 1 }} />
            {deleteSizeMutation.isPending ? 'در حال حذف...' : 'حذف'}
          </MenuItem>
        </Menu>

        <SizeForm
          open={openDialog}
          onClose={handleCloseDialog}
          size={editingSize}
        />
      </Box>
    </MainLayout>
  );
};

export default SizesPage;