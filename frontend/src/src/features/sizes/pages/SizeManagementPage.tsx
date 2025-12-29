import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Divider,
  Stack,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Pagination,
  InputAdornment,
} from '@mui/material';
import {
  Straighten as RulerIcon,
  Add as AddIcon,
  Save as SaveIcon,
  Clear as ClearIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  ExpandMore as ExpandMoreIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Category as CategoryIcon,
  Rule as RuleIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sizesApi } from '../../../services/api/sizes';

interface SizeCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  sizesCount: number;
  createdAt: string;
  updatedAt: string;
}

interface SizeRule {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  unit: 'mm' | 'cm' | 'inch';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Size {
  id: string;
  name: string;
  width: number;
  height: number;
  unit: 'mm' | 'cm' | 'inch';
  category: string;
  categoryId: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const SizeManagementPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'list'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);
  
  // Dialog states
  const [sizeDialogOpen, setSizeDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit' | 'view'>('create');

  const queryClient = useQueryClient();

  // Fetch data
  const { data: sizesData, isLoading: sizesLoading } = useQuery({
    queryKey: ['sizes', { search: searchTerm, category: selectedCategory, page, pageSize, sortBy }],
    queryFn: async () => {
      const response = await sizesApi.getAll({ 
      search: searchTerm, 
      category: selectedCategory,
      page,
      page_size: pageSize,
      ordering: sortBy === 'newest' ? '-created_at' : sortBy === 'oldest' ? 'created_at' : sortBy
    });
      return response;
    },
  });
  
  const sizes = sizesData?.results || [];

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['size-categories'],
    queryFn: () => sizesApi.getCategories(),
  });

  const { data: rules = [], isLoading: rulesLoading } = useQuery({
    queryKey: ['size-rules'],
    queryFn: () => sizesApi.getRules(),
  });

  // Mutations
  const createSizeMutation = useMutation({
    mutationFn: sizesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
      setSizeDialogOpen(false);
      setEditingItem(null);
    },
  });

  const updateSizeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => sizesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
      setSizeDialogOpen(false);
      setEditingItem(null);
    },
  });

  const deleteSizeMutation = useMutation({
    mutationFn: sizesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sizes'] });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: sizesApi.createCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['size-categories'] });
      setCategoryDialogOpen(false);
      setEditingItem(null);
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => sizesApi.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['size-categories'] });
      setCategoryDialogOpen(false);
      setEditingItem(null);
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: sizesApi.deleteCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['size-categories'] });
    },
  });

  const createRuleMutation = useMutation({
    mutationFn: sizesApi.createRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['size-rules'] });
      setRuleDialogOpen(false);
      setEditingItem(null);
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => sizesApi.updateRule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['size-rules'] });
      setRuleDialogOpen(false);
      setEditingItem(null);
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: sizesApi.deleteRule,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['size-rules'] });
    },
  });

  // Handlers
  const handleCreateSize = () => {
    setEditingItem(null);
    setDialogMode('create');
    setSizeDialogOpen(true);
  };

  const handleEditSize = (size: Size) => {
    setEditingItem(size);
    setDialogMode('edit');
    setSizeDialogOpen(true);
  };

  const handleViewSize = (size: Size) => {
    setEditingItem(size);
    setDialogMode('view');
    setSizeDialogOpen(true);
  };

  const handleDeleteSize = (sizeId: string) => {
    if (window.confirm('آیا از حذف این اندازه اطمینان دارید؟')) {
      deleteSizeMutation.mutate(sizeId);
    }
  };

  const handleCreateCategory = () => {
    setEditingItem(null);
    setDialogMode('create');
    setCategoryDialogOpen(true);
  };

  const handleEditCategory = (category: SizeCategory) => {
    setEditingItem(category);
    setDialogMode('edit');
    setCategoryDialogOpen(true);
  };

  const handleDeleteCategory = (categoryId: string) => {
    if (window.confirm('آیا از حذف این دسته‌بندی اطمینان دارید؟')) {
      deleteCategoryMutation.mutate(categoryId);
    }
  };

  const handleCreateRule = () => {
    setEditingItem(null);
    setDialogMode('create');
    setRuleDialogOpen(true);
  };

  const handleEditRule = (rule: SizeRule) => {
    setEditingItem(rule);
    setDialogMode('edit');
    setRuleDialogOpen(true);
  };

  const handleDeleteRule = (ruleId: string) => {
    if (window.confirm('آیا از حذف این قانون اطمینان دارید؟')) {
      deleteRuleMutation.mutate(ruleId);
    }
  };

  // Statistics
  const stats = {
    totalSizes: sizes.length,
    activeSizes: sizes.filter(s => s.isActive).length,
    totalCategories: categories.length,
    activeCategories: categories.filter(c => c.isActive).length,
    totalRules: rules.length,
    activeRules: rules.filter(r => r.isActive).length,
  };

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Paper elevation={2} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h4" component="h1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <RulerIcon color="primary" />
            مدیریت اندازه‌ها
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              variant="outlined"
              startIcon={<CategoryIcon />}
              onClick={handleCreateCategory}
            >
              دسته‌بندی جدید
            </Button>
            <Button
              variant="outlined"
              startIcon={<RuleIcon />}
              onClick={handleCreateRule}
            >
              قانون جدید
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateSize}
            >
              اندازه جدید
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary.main" fontWeight="bold">
                {stats.totalSizes}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                کل اندازه‌ها
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {stats.activeSizes}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                اندازه‌های فعال
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="info.main" fontWeight="bold">
                {stats.totalCategories}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                دسته‌بندی‌ها
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {stats.totalRules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                قوانین اعتبارسنجی
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper elevation={1} sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="اندازه‌ها" />
          <Tab label="دسته‌بندی‌ها" />
          <Tab label="قوانین اعتبارسنجی" />
        </Tabs>
      </Paper>

      {/* Search and Filters */}
      <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="جستجو..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>دسته‌بندی</InputLabel>
              <Select
                value={selectedCategory}
                label="دسته‌بندی"
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <MenuItem value="">همه دسته‌ها</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <Stack direction="row" spacing={1}>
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
                startIcon={<SortIcon />}
                onClick={() => setSortBy(sortBy === 'newest' ? 'oldest' : 'newest')}
                size="small"
              >
                {sortBy === 'newest' ? 'جدیدترین' : 'قدیمی‌ترین'}
              </Button>
            </Stack>
          </Grid>
        </Grid>

        {/* Advanced Filters */}
        {showFilters && (
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>حالت نمایش</InputLabel>
                  <Select
                    value={viewMode}
                    label="حالت نمایش"
                    onChange={(e) => setViewMode(e.target.value as any)}
                  >
                    <MenuItem value="table">جدول</MenuItem>
                    <MenuItem value="grid">کارت</MenuItem>
                    <MenuItem value="list">لیست</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>تعداد در صفحه</InputLabel>
                  <Select
                    value={pageSize}
                    label="تعداد در صفحه"
                    onChange={(e) => setPageSize(e.target.value as number)}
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
        )}
      </Paper>

      {/* Content based on active tab */}
      {activeTab === 0 && (
        <SizesTab
           sizes={sizes as any[]}
          loading={sizesLoading}
          viewMode={viewMode}
          onEdit={handleEditSize}
          onView={handleViewSize}
          onDelete={handleDeleteSize}
        />
      )}

      {activeTab === 1 && (
        <CategoriesTab
          categories={categories}
          loading={categoriesLoading}
          onEdit={handleEditCategory}
          onDelete={handleDeleteCategory}
        />
      )}

      {activeTab === 2 && (
        <RulesTab
          rules={rules}
          loading={rulesLoading}
          onEdit={handleEditRule}
          onDelete={handleDeleteRule}
        />
      )}

      {/* Dialogs */}
      <SizeDialog
        open={sizeDialogOpen}
        onClose={() => setSizeDialogOpen(false)}
        mode={dialogMode}
        size={editingItem}
        categories={categories}
        onSubmit={dialogMode === 'create' ? createSizeMutation.mutate : updateSizeMutation.mutate}
        loading={createSizeMutation.isPending || updateSizeMutation.isPending}
      />

      <CategoryDialog
        open={categoryDialogOpen}
        onClose={() => setCategoryDialogOpen(false)}
        mode={dialogMode}
        category={editingItem}
        onSubmit={dialogMode === 'create' ? createCategoryMutation.mutate : updateCategoryMutation.mutate}
        loading={createCategoryMutation.isPending || updateCategoryMutation.isPending}
      />

      <RuleDialog
        open={ruleDialogOpen}
        onClose={() => setRuleDialogOpen(false)}
        mode={dialogMode}
        rule={editingItem}
        categories={categories}
        onSubmit={dialogMode === 'create' ? createRuleMutation.mutate : updateRuleMutation.mutate}
        loading={createRuleMutation.isPending || updateRuleMutation.isPending}
      />
    </Box>
  );
};

// Sizes Tab Component
const SizesTab: React.FC<{
  sizes: Size[];
  loading: boolean;
  viewMode: 'table' | 'grid' | 'list';
  onEdit: (size: Size) => void;
  onView: (size: Size) => void;
  onDelete: (id: string) => void;
}> = ({ sizes, loading, viewMode, onEdit, onView, onDelete }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (sizes.length === 0) {
    return (
      <Alert severity="info">
        هیچ اندازه‌ای یافت نشد. برای شروع، اندازه جدید اضافه کنید.
      </Alert>
    );
  }

  if (viewMode === 'table') {
    return (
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
            {sizes.map((size) => (
              <TableRow key={size.id}>
                <TableCell>{size.name}</TableCell>
                <TableCell>
                  {size.width} × {size.height} {size.unit}
                </TableCell>
                <TableCell>{size.category}</TableCell>
                <TableCell>{size.description}</TableCell>
                <TableCell>
                  <Chip
                    label={size.isActive ? 'فعال' : 'غیرفعال'}
                    color={size.isActive ? 'success' : 'error'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Stack direction="row" spacing={1}>
                    <Tooltip title="مشاهده">
                      <IconButton size="small" onClick={() => onView(size)}>
                        <ViewIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="ویرایش">
                      <IconButton size="small" onClick={() => onEdit(size)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                      <IconButton size="small" onClick={() => onDelete(size.id)}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  if (viewMode === 'grid') {
    return (
      <Grid container spacing={3}>
        {sizes.map((size) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={size.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" component="h2">
                    {size.name}
                  </Typography>
                  <Chip
                    label={size.isActive ? 'فعال' : 'غیرفعال'}
                    color={size.isActive ? 'success' : 'error'}
                    size="small"
                  />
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
              </CardContent>
              
              <CardContent>
                <Stack direction="row" spacing={1}>
                  <Button size="small" startIcon={<ViewIcon />} onClick={() => onView(size)}>
                    مشاهده
                  </Button>
                  <Button size="small" startIcon={<EditIcon />} onClick={() => onEdit(size)}>
                    ویرایش
                  </Button>
                  <Button size="small" startIcon={<DeleteIcon />} onClick={() => onDelete(size.id)}>
                    حذف
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  // List view
  return (
    <List>
      {sizes.map((size) => (
        <ListItem key={size.id} divider>
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{size.name}</Typography>
                <Chip
                  label={size.isActive ? 'فعال' : 'غیرفعال'}
                  color={size.isActive ? 'success' : 'error'}
                  size="small"
                />
              </Box>
            }
            secondary={
              <Box>
                <Typography variant="body2" color="primary">
                  {size.width} × {size.height} {size.unit}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {size.category} - {size.description}
                </Typography>
              </Box>
            }
          />
          <ListItemSecondaryAction>
            <Stack direction="row" spacing={1}>
              <IconButton size="small" onClick={() => onView(size)}>
                <ViewIcon />
              </IconButton>
              <IconButton size="small" onClick={() => onEdit(size)}>
                <EditIcon />
              </IconButton>
              <IconButton size="small" onClick={() => onDelete(size.id)}>
                <DeleteIcon />
              </IconButton>
            </Stack>
          </ListItemSecondaryAction>
        </ListItem>
      ))}
    </List>
  );
};

// Categories Tab Component
const CategoriesTab: React.FC<{
  categories: SizeCategory[];
  loading: boolean;
  onEdit: (category: SizeCategory) => void;
  onDelete: (id: string) => void;
}> = ({ categories, loading, onEdit, onDelete }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (categories.length === 0) {
    return (
      <Alert severity="info">
        هیچ دسته‌بندی‌ای یافت نشد. برای شروع، دسته‌بندی جدید اضافه کنید.
      </Alert>
    );
  }

  return (
    <Grid container spacing={3}>
      {categories.map((category) => (
        <Grid item xs={12} sm={6} md={4} key={category.id}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Typography variant="h6" component="h2">
                  {category.name}
                </Typography>
                <Chip
                  label={category.isActive ? 'فعال' : 'غیرفعال'}
                  color={category.isActive ? 'success' : 'error'}
                  size="small"
                />
              </Box>
              
              <Typography variant="body2" color="text.secondary" paragraph>
                {category.description}
              </Typography>
              
              <Typography variant="body2" color="primary">
                {category.sizesCount} اندازه
              </Typography>
            </CardContent>
            
            <CardContent>
              <Stack direction="row" spacing={1}>
                <Button size="small" startIcon={<EditIcon />} onClick={() => onEdit(category)}>
                  ویرایش
                </Button>
                <Button size="small" startIcon={<DeleteIcon />} onClick={() => onDelete(category.id)}>
                  حذف
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

// Rules Tab Component
const RulesTab: React.FC<{
  rules: SizeRule[];
  loading: boolean;
  onEdit: (rule: SizeRule) => void;
  onDelete: (id: string) => void;
}> = ({ rules, loading, onEdit, onDelete }) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (rules.length === 0) {
    return (
      <Alert severity="info">
        هیچ قانون اعتبارسنجی‌ای یافت نشد. برای شروع، قانون جدید اضافه کنید.
      </Alert>
    );
  }

  return (
    <List>
      {rules.map((rule) => (
        <ListItem key={rule.id} divider>
          <ListItemText
            primary={
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6">{rule.name}</Typography>
                <Chip
                  label={rule.isActive ? 'فعال' : 'غیرفعال'}
                  color={rule.isActive ? 'success' : 'error'}
                  size="small"
                />
              </Box>
            }
            secondary={
              <Box>
                <Typography variant="body2" color="text.secondary" paragraph>
                  {rule.description}
                </Typography>
                <Typography variant="body2" color="primary">
                  محدوده: {rule.minWidth} - {rule.maxWidth} × {rule.minHeight} - {rule.maxHeight} {rule.unit}
                </Typography>
              </Box>
            }
          />
          <ListItemSecondaryAction>
            <Stack direction="row" spacing={1}>
              <IconButton size="small" onClick={() => onEdit(rule)}>
                <EditIcon />
              </IconButton>
              <IconButton size="small" onClick={() => onDelete(rule.id)}>
                <DeleteIcon />
              </IconButton>
            </Stack>
          </ListItemSecondaryAction>
        </ListItem>
      ))}
    </List>
  );
};

// Dialog Components (simplified for brevity)
const SizeDialog: React.FC<any> = ({ open, onClose, mode, size, categories, onSubmit, loading }) => {
  // Dialog implementation would go here
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'اندازه جدید' : mode === 'edit' ? 'ویرایش اندازه' : 'مشاهده اندازه'}
      </DialogTitle>
      <DialogContent>
        {/* Form content would go here */}
        <Typography>فرم اندازه</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>انصراف</Button>
        {mode !== 'view' && (
          <Button variant="contained" disabled={loading}>
            {mode === 'create' ? 'ایجاد' : 'ذخیره'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const CategoryDialog: React.FC<any> = ({ open, onClose, mode, category, onSubmit, loading }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'دسته‌بندی جدید' : mode === 'edit' ? 'ویرایش دسته‌بندی' : 'مشاهده دسته‌بندی'}
      </DialogTitle>
      <DialogContent>
        <Typography>فرم دسته‌بندی</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>انصراف</Button>
        {mode !== 'view' && (
          <Button variant="contained" disabled={loading}>
            {mode === 'create' ? 'ایجاد' : 'ذخیره'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

const RuleDialog: React.FC<any> = ({ open, onClose, mode, rule, categories, onSubmit, loading }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {mode === 'create' ? 'قانون جدید' : mode === 'edit' ? 'ویرایش قانون' : 'مشاهده قانون'}
      </DialogTitle>
      <DialogContent>
        <Typography>فرم قانون</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>انصراف</Button>
        {mode !== 'view' && (
          <Button variant="contained" disabled={loading}>
            {mode === 'create' ? 'ایجاد' : 'ذخیره'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default SizeManagementPage;
