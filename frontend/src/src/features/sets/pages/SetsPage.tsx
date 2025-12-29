import { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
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
import { setsApi } from '../../../services/api/sets';
import { SetForm } from '../components/SetForm';

interface Set {
  id: string;
  name: string;
  description: string;
  category: string;
  items: string[];
  price: number;
  image: string;
  isActive: boolean;
  tags: string[];
}

// Mock data removed - using real API data

const SetsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('همه');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSet, setSelectedSet] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSet, setEditingSet] = useState<any>(null);

  const queryClient = useQueryClient();

  // Fetch sets data
  const { data: setsData, isLoading, error } = useQuery({
    queryKey: ['sets', { search: searchTerm, category: selectedCategory }],
    queryFn: async () => {
      return await setsApi.getAll();
    },
  });
  const sets = setsData?.results || [];

  // Delete mutation
  const deleteSetMutation = useMutation({
    mutationFn: setsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sets'] });
    },
  });

  // Transform API data to match UI expectations
  const transformedSets = sets.map((set: any) => ({
    id: set.id,
    name: set.name || set.user_template_detail?.customer_name || `ست‌بندی ${set.id}`,
    description: set.description || set.notes || '',
    category: set.category || set.user_template_detail?.customer_name || 'بدون دسته',
    items: [],
    price: 0,
    image: set.preview_image || set.preview_file || '/api/placeholder/300/200',
    isActive: set.isActive !== undefined ? set.isActive : (set.status !== 'done' && set.status !== 'cancelled'),
    tags: [],
  }));

  const categories = ['همه', ...new Set(transformedSets.map(set => set.category))];

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, setId: string) => {
    setAnchorEl(event.currentTarget);
    setSelectedSet(setId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSet(null);
  };

  const handleViewSet = () => {
    if (selectedSet) {
      console.log('View set:', selectedSet);
    }
    handleMenuClose();
  };

  const handleEditSet = () => {
    if (selectedSet) {
      const set = sets.find((s: any) => s.id === selectedSet);
      if (set) {
        setEditingSet(set);
        setOpenDialog(true);
      }
    }
    handleMenuClose();
  };

  const handleDeleteSet = () => {
    if (selectedSet) {
      deleteSetMutation.mutate(selectedSet);
    }
    handleMenuClose();
  };

  const handleAddSet = () => {
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingSet(null);
  };

  // Filter data on client side for now (can be moved to API later)
  const filteredSets = transformedSets.filter(set => {
    const matchesSearch = set.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         set.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         set.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'همه' || set.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <MainLayout>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4">
            ست‌ها
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddSet}
          >
            ست جدید
          </Button>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextField
              placeholder="جستجو در ست‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1, minWidth: 200 }}
            />
            <TextField
              select
              label="دسته‌بندی"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              sx={{ minWidth: 150 }}
            >
              {categories.map((category: string) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </Paper>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            خطا در بارگذاری ست‌ها: {(error as any)?.message || 'خطای ناشناخته'}
          </Alert>
        ) : (
          <Grid container spacing={3}>
            {filteredSets.map((set) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={set.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={set.image}
                  alt={set.name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography variant="h6" component="h2">
                      {set.name}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, set.id)}
                    >
                      <MoreIcon />
                    </IconButton>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {set.category}
                  </Typography>
                  
                  <Typography variant="body2" paragraph>
                    {set.description}
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      <strong>اقلام شامل:</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {set.items.map((item) => (
                        <Chip key={item} label={item} size="small" variant="outlined" />
                      ))}
                    </Box>
                  </Box>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                    {set.tags.map((tag) => (
                      <Chip key={tag} label={tag} size="small" />
                    ))}
                  </Box>
                  
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" color="primary">
                      {set.price.toLocaleString()} تومان
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: set.isActive ? 'success.main' : 'error.main',
                        }}
                      />
                      <Typography variant="body2" color="text.secondary">
                        {set.isActive ? 'فعال' : 'غیرفعال'}
                      </Typography>
                    </Box>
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
          <MenuItem onClick={handleViewSet}>
            <ViewIcon sx={{ mr: 1 }} />
            مشاهده
          </MenuItem>
          <MenuItem onClick={handleEditSet}>
            <EditIcon sx={{ mr: 1 }} />
            ویرایش
          </MenuItem>
          <MenuItem 
            onClick={handleDeleteSet}
            disabled={deleteSetMutation.isPending}
          >
            <DeleteIcon sx={{ mr: 1 }} />
            {deleteSetMutation.isPending ? 'در حال حذف...' : 'حذف'}
          </MenuItem>
        </Menu>

        <SetForm
          open={openDialog}
          onClose={handleCloseDialog}
          set={editingSet}
        />
      </Box>
    </MainLayout>
  );
};

export default SetsPage;