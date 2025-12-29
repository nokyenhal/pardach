import React, { useEffect, useMemo, useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  Typography,
  Divider,
  IconButton,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  Close as CloseIcon,
  Upload as UploadIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { v4 as uuid } from 'uuid';
import { toast } from 'react-toastify';

import { UploadItem, DesignTypeOption, TagOption, FamilyOption, DesignTypeKey } from '../types';
import { extractSvgMeta } from '../hooks/useSvgMeta';
import { FileGrid } from './FileGrid';
import { BatchEditor } from './BatchEditor';
import { UploadHeaderStats } from './UploadHeaderStats';
import { catalogMetaApi, Tag, Family } from '../../../../services/api/catalog-meta';
import { designsApi } from '../../../../services/api/designs';

interface UploadDesignsModalProps {
  open: boolean;
  onClose: () => void;
}

// Backend design_kind values
const DESIGN_TYPE_OPTIONS: DesignTypeOption[] = [
  { key: 'flower', label: 'گل' },
  { key: 'half_flower', label: 'کپ گل' },
  { key: 'benook', label: 'بنک' },
  { key: 'tool', label: 'ابزار' },
  { key: 'tek', label: 'تک' },
  { key: 'darzi', label: 'درزی' },
];

export const UploadDesignsModal: React.FC<UploadDesignsModalProps> = ({
  open,
  onClose,
}) => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<UploadItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'untyped' | 'applied' | 'error' | 'selected'>('all');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // دریافت Tags و Families از API
  const { data: tagsData } = useQuery<Tag[]>({
    queryKey: ['tags'],
    queryFn: () => catalogMetaApi.getTags(),
    enabled: open,
  });

  const { data: familiesData } = useQuery<Family[]>({
    queryKey: ['families'],
    queryFn: () => catalogMetaApi.getFamilies(),
    enabled: open,
  });

  // تبدیل به فرمت مورد نیاز
  const tags: TagOption[] = useMemo(() => {
    if (!tagsData) return [];
    // اگر tagsData یک آرایه است
    if (Array.isArray(tagsData)) {
      return tagsData.map((t) => ({ id: t.id, name: t.name }));
    }
    // اگر tagsData یک object با results یا data است
    const dataArray = (tagsData as any)?.results || (tagsData as any)?.data;
    if (Array.isArray(dataArray)) {
      return dataArray.map((t: Tag) => ({ id: t.id, name: t.name }));
    }
    return [];
  }, [tagsData]);

  const families: FamilyOption[] = useMemo(() => {
    if (!familiesData) return [];
    // اگر familiesData یک آرایه است
    if (Array.isArray(familiesData)) {
      return familiesData.map((f) => ({ id: f.id, name: f.name }));
    }
    // اگر familiesData یک object با results یا data است
    const dataArray = (familiesData as any)?.results || (familiesData as any)?.data;
    if (Array.isArray(dataArray)) {
      return dataArray.map((f: Family) => ({ id: f.id, name: f.name }));
    }
    return [];
  }, [familiesData]);

  // آمار
  const total = items.length;
  const appliedCount = items.filter((i) => i.status === 'applied').length;
  const untypedCount = items.filter((i) => i.status !== 'error' && !i.typeKey).length;
  const finishDisabled = untypedCount > 0;

  // فیلتر و جستجو
  const visibleItems = useMemo(() => {
    let list = items;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((i) => i.fileName.toLowerCase().includes(q));
    }
    if (filter === 'untyped') {
      list = list.filter((i) => i.status !== 'error' && !i.typeKey);
    }
    if (filter === 'applied') {
      list = list.filter((i) => i.status === 'applied');
    }
    if (filter === 'error') {
      list = list.filter((i) => i.status === 'error');
    }
    if (filter === 'selected') {
      list = list.filter((i) => selected.has(i.clientId));
    }
    return list;
  }, [items, search, filter, selected]);

  // انتخاب فایل‌ها
  const pickFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const files = Array.from(fileList).filter((f) =>
      f.name.toLowerCase().endsWith('.svg')
    );

    if (files.length === 0) {
      toast.warning('لطفاً فایل‌های SVG انتخاب کنید');
      return;
    }

    // ابتدا آیتم‌ها را queued اضافه کن
    const newItems: UploadItem[] = files.map((file) => ({
      clientId: uuid(),
      file,
      fileName: file.name,
      status: 'queued',
      tagIds: [],
    }));

    setItems((prev) => [...prev, ...newItems]);

    // سپس متا را async پر کن
    for (const it of newItems) {
      setItems((prev) =>
        prev.map((p) =>
          p.clientId === it.clientId ? { ...p, status: 'processing' } : p
        )
      );
      try {
        const { meta, previewUrl } = await extractSvgMeta(it.file);
        setItems((prev) =>
          prev.map((p) =>
            p.clientId === it.clientId
              ? { ...p, svgMeta: meta, previewUrl, status: 'ready' }
              : p
          )
        );
      } catch (e: any) {
        setItems((prev) =>
          prev.map((p) =>
            p.clientId === it.clientId
              ? {
                  ...p,
                  status: 'error',
                  errorMessage: e?.message || 'خطا در پردازش SVG',
                }
              : p
          )
        );
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    pickFiles(e.target.files);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    pickFiles(files);
  };

  // انتخاب
  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectAllVisible = () => {
    setSelected(new Set(visibleItems.map((i) => i.clientId)));
  };

  const clearSelection = () => {
    setSelected(new Set());
  };

  // حذف فایل
  const removeFile = (id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.clientId === id);
      if (item?.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }
      return prev.filter((i) => i.clientId !== id);
    });
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  // Mutation برای آپلود - استفاده از batch-upload endpoint
  const uploadMutation = useMutation({
    mutationFn: async (items: UploadItem[]) => {
      // Group items by settings to use batch-upload efficiently
      const formData = new FormData();
      
      // Add all files - backend expects 'files' field (getlist)
      items.forEach((item, index) => {
        formData.append('files', item.file, item.file.name); // اضافه کردن نام فایل به صراحت
        console.log(`File ${index}: ${item.file.name}, size: ${item.file.size}, type: ${item.file.type}`);
      });

      // Use settings from first item (assuming all have same settings after apply)
      const firstItem = items[0];
      
      console.log('Upload settings:', {
        typeKey: firstItem.typeKey,
        tagIds: firstItem.tagIds,
        familyId: firstItem.familyId,
        familyCreateMode: firstItem.familyCreateMode,
      });
      
      // Backend expects tag_ids as list (can be CSV or repeated)
      if (firstItem.tagIds.length > 0) {
        // Send each tag_id separately (backend uses getlist or split)
        firstItem.tagIds.forEach((tagId) => {
          formData.append('tag_ids', tagId);
        });
      }

      // Backend expects family_id as single value
      if (firstItem.familyCreateMode === 'assign_existing' && firstItem.familyId) {
        formData.append('family_id', firstItem.familyId);
      }

      // Backend expects design_kind (required for our workflow)
      if (firstItem.typeKey) {
        formData.append('design_kind', firstItem.typeKey);
      } else {
        console.warn('WARNING: typeKey is missing! This may cause files to be skipped.');
      }

      // default_status is optional, defaults to 'pending' in backend
      formData.append('default_status', 'pending');

      console.log('Sending batch upload request...', {
        fileCount: items.length,
        design_kind: firstItem.typeKey,
        tag_ids_count: firstItem.tagIds.length,
        family_id: firstItem.familyId,
      });
      
      const response = await designsApi.batchUpload(formData);
      
      console.log('Batch upload response:', response);
      console.log('Response data:', response.data);
      
      // Return the created IDs - we'll need to map them back to items
      return response.data;
    },
  });

  // Apply: اطلاعات را روی انتخاب‌ها ثبت کن
  const applyToSelected = async (payload: {
    typeKey: DesignTypeKey;
    tagIds: string[];
    familyMode: 'none' | 'assign_existing' | 'create_per_item';
    familyId?: string;
  }) => {
    const selectedIds = Array.from(selected);
    if (selectedIds.length === 0) {
      toast.warning('لطفاً حداقل یک فایل را انتخاب کنید');
      return;
    }

    if (!payload.typeKey) {
      toast.error('نوع طرح الزامی است');
      return;
    }

    // اعمال روی state (بدون آپلود به سرور - فقط Apply ویندوزی)
    setItems((prev) =>
      prev.map((it) => {
        if (!selected.has(it.clientId)) return it;
        return {
          ...it,
          typeKey: payload.typeKey,
          tagIds: payload.tagIds,
          familyCreateMode: payload.familyMode,
          familyId: payload.familyMode === 'assign_existing' ? payload.familyId : undefined,
          status: 'applied',
        };
      })
    );

    // رفتار Apply ویندوزی: تیک‌ها پاک می‌شوند
    clearSelection();
    toast.success(`${selectedIds.length} فایل با موفقیت ثبت شد`);
  };

  // ثبت نهایی و بستن
  const handleFinish = async () => {
    console.log('handleFinish called');
    console.log('finishDisabled:', finishDisabled);
    console.log('untypedCount:', untypedCount);
    console.log('items:', items);
    
    if (finishDisabled) {
      toast.error(`هنوز ${untypedCount} طرح بدون نوع هستند. ابتدا نوع را مشخص کنید.`);
      setFilter('untyped');
      return;
    }

    const itemsToUpload = items.filter((i) => i.status === 'applied' && !i.serverId);
    console.log('Items to upload:', itemsToUpload.length);
    console.log('Items to upload details:', itemsToUpload.map(i => ({ fileName: i.fileName, typeKey: i.typeKey, status: i.status, serverId: i.serverId })));
    
    if (itemsToUpload.length === 0) {
      toast.info('همه فایل‌ها قبلاً آپلود شده‌اند');
      onClose();
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Group items by settings (typeKey, tagIds, familyMode, familyId)
      const groupedItems = new Map<string, UploadItem[]>();
      
      itemsToUpload.forEach((item) => {
        const key = `${item.typeKey || ''}_${item.tagIds.join(',')}_${item.familyCreateMode}_${item.familyId || ''}`;
        if (!groupedItems.has(key)) {
          groupedItems.set(key, []);
        }
        groupedItems.get(key)!.push(item);
      });

      let totalProcessed = 0;
      const totalToUpload = itemsToUpload.length;

      // Upload each group
      for (const [key, groupItems] of groupedItems.entries()) {
        try {
          console.log('Uploading group:', key, 'Items:', groupItems.length);
          const result = await uploadMutation.mutateAsync(groupItems);
          
          console.log('Upload response:', result);
          
          // Log errors if any
          if (result.errors && Object.keys(result.errors).length > 0) {
            console.error('Upload errors details:', result.errors);
            // Log each error separately for better visibility
            Object.entries(result.errors).forEach(([fileName, errorInfo]: [string, any]) => {
              console.error(`Error for ${fileName}:`, errorInfo.error);
              if (errorInfo.traceback) {
                console.error(`Traceback for ${fileName}:`, errorInfo.traceback);
              }
            });
          }
          
          // Map created IDs back to items
          const createdIds = result.created_ids || [];
          console.log('Created IDs:', createdIds);
          
          if (createdIds.length === 0) {
            console.warn('No designs were created! Response:', result);
            
            // Display errors if available
            if (result.errors && Object.keys(result.errors).length > 0) {
              console.error('Upload errors:', result.errors);
              // Show first error message in toast (to avoid too long messages)
              const firstError = Object.entries(result.errors)[0];
              const firstErrorMessage = firstError[1].error || 'Unknown error';
              const errorCount = Object.keys(result.errors).length;
              
              toast.error(
                `خطا در آپلود ${errorCount} فایل.\n` +
                `اولین خطا (${firstError[0]}): ${firstErrorMessage}\n` +
                `برای جزئیات بیشتر، console را بررسی کنید.`,
                { autoClose: 15000 }
              );
            } else {
              toast.warning('هیچ طرحی ایجاد نشد. لطفاً لاگ‌های backend را بررسی کنید.');
            }
          }
          
          groupItems.forEach((item, index) => {
            if (index < createdIds.length) {
              setItems((prev) =>
                prev.map((p) =>
                  p.clientId === item.clientId
                    ? { ...p, serverId: String(createdIds[index]), status: 'applied' as const }
                    : p
                )
              );
            } else {
              console.warn(`No server ID for item ${item.clientId} at index ${index}`);
            }
          });
          
          totalProcessed += groupItems.length;
          setUploadProgress((totalProcessed / totalToUpload) * 100);
        } catch (error: any) {
          // Mark all items in group as error
          const errorMessage = error?.response?.data?.detail || error?.response?.data?.message || error?.message || 'خطا در آپلود';
          const traceback = error?.response?.data?.traceback;
          
          console.error('Upload error:', error);
          if (traceback) {
            console.error('Backend traceback:', traceback);
          }
          
          groupItems.forEach((item) => {
            setItems((prev) =>
              prev.map((p) =>
                p.clientId === item.clientId
                  ? {
                      ...p,
                      status: 'error' as const,
                      errorMessage: errorMessage,
                    }
                  : p
              )
            );
          });
          
          toast.error(`خطا در آپلود: ${errorMessage}`);
        }
      }

      const totalCreated = items.filter(i => i.serverId).length;
      console.log('Total created:', totalCreated);
      
      if (totalCreated > 0) {
        toast.success(`${totalCreated} فایل با موفقیت آپلود شدند`);
        queryClient.invalidateQueries({ queryKey: ['designs'] });
        onClose();
      } else {
        toast.warning('هیچ فایلی آپلود نشد. لطفاً console را بررسی کنید.');
        console.error('No files were uploaded. Check backend logs.');
      }
    } catch (error: any) {
      console.error('handleFinish error:', error);
      toast.error(`خطا در آپلود فایل‌ها: ${error?.message || 'خطای ناشناخته'}`);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  // قفل خروج
  const guardedClose = () => {
    if (untypedCount > 0) {
      toast.warning(
        `هنوز ${untypedCount} طرح بدون نوع هستند. ابتدا نوع را مشخص کنید.`,
        { autoClose: 5000 }
      );
      setFilter('untyped');
      return;
    }
    onClose();
  };

  // پاکسازی ObjectURL ها
  useEffect(() => {
    return () => {
      items.forEach((i) => {
        if (i.previewUrl) {
          URL.revokeObjectURL(i.previewUrl);
        }
      });
    };
  }, []);

  // Reset state when modal closes
  useEffect(() => {
    if (!open) {
      setItems([]);
      setSelected(new Set());
      setSearch('');
      setFilter('all');
      setUploading(false);
      setUploadProgress(0);
    }
  }, [open]);

  return (
    <Dialog
      open={open}
      onClose={guardedClose}
      maxWidth="xl"
      fullWidth
      PaperProps={{
        sx: {
          width: '95vw',
          height: '95vh',
          maxWidth: '95vw',
          maxHeight: '95vh',
          m: 0,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #e0e0e0',
          pb: 2,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <UploadIcon />
            <Typography variant="h6">بارگذاری طرح‌ها</Typography>
          </Box>
          <Typography variant="caption" color="text.secondary">
            SVG فقط — چند فایل همزمان
          </Typography>
          <UploadHeaderStats
            total={total}
            applied={appliedCount}
            untyped={untypedCount}
            selected={selected.size}
          />
        </Box>
        <IconButton onClick={guardedClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0, height: 'calc(95vh - 200px)', overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', height: '100%', position: 'relative' }}>
          {/* Sidebar - Batch Editor */}
          <Box
            sx={{
              width: '360px',
              borderRight: '1px solid #e0e0e0',
              overflowY: 'auto',
              p: 2,
            }}
          >
            <BatchEditor
              disabled={selected.size === 0}
              designTypes={DESIGN_TYPE_OPTIONS}
              tags={tags}
              families={families}
              selectedCount={selected.size}
              onApply={applyToSelected}
            />
          </Box>

          {/* Main Content */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              p: 2,
            }}
          >
            {/* Controls */}
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                mb: 2,
                flexWrap: 'wrap',
              }}
            >
              <Button
                variant="outlined"
                component="label"
                startIcon={<UploadIcon />}
                size="small"
              >
                انتخاب فایل‌ها
                <input
                  ref={fileInputRef}
                  hidden
                  type="file"
                  accept=".svg"
                  multiple
                  onChange={handleFileInputChange}
                />
              </Button>

              <Button
                variant="text"
                onClick={selectAllVisible}
                disabled={visibleItems.length === 0}
                size="small"
              >
                انتخاب همه
              </Button>
              <Button
                variant="text"
                onClick={clearSelection}
                disabled={selected.size === 0}
                size="small"
              >
                لغو انتخاب
              </Button>

              <Divider orientation="vertical" flexItem />

              <ToggleButtonGroup
                value={gridCols}
                exclusive
                onChange={(_, v) => v && setGridCols(v)}
                size="small"
              >
                <ToggleButton value={2}>2 ستون</ToggleButton>
                <ToggleButton value={3}>3 ستون</ToggleButton>
                <ToggleButton value={4}>4 ستون</ToggleButton>
              </ToggleButtonGroup>

              <TextField
                size="small"
                placeholder="جستجو نام فایل..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ minWidth: 200 }}
              />

              <ToggleButtonGroup
                value={filter}
                exclusive
                onChange={(_, v) => v && setFilter(v)}
                size="small"
              >
                <ToggleButton value="all">همه</ToggleButton>
                <ToggleButton value="untyped">بدون نوع</ToggleButton>
                <ToggleButton value="applied">ثبت‌شده</ToggleButton>
                <ToggleButton value="error">خطادار</ToggleButton>
                <ToggleButton value="selected">انتخاب‌شده</ToggleButton>
              </ToggleButtonGroup>
            </Box>

            {/* Upload Progress */}
            {uploading && (
              <Box sx={{ mb: 2 }}>
                <LinearProgress variant="determinate" value={uploadProgress} sx={{ mb: 1 }} />
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  در حال آپلود... {Math.round(uploadProgress)}%
                </Typography>
              </Box>
            )}

            {/* File Grid or Drop Zone */}
            {items.length === 0 ? (
              <Box
                sx={{
                  border: '2px dashed #667eea',
                  borderRadius: 2,
                  p: 6,
                  textAlign: 'center',
                  cursor: 'pointer',
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f8f9ff',
                  '&:hover': {
                    borderColor: '#5a6fd8',
                    backgroundColor: '#f0f2ff',
                  },
                }}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon sx={{ fontSize: 64, color: '#667eea', mb: 2 }} />
                <Typography variant="h5" gutterBottom>
                  فایل‌های SVG را اینجا بکشید
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  یا کلیک کنید تا فایل انتخاب کنید
                </Typography>
                <Button variant="contained" size="large" startIcon={<UploadIcon />}>
                  انتخاب فایل
                </Button>
              </Box>
            ) : (
              <Box sx={{ flex: 1, overflowY: 'auto', pr: 1 }}>
                <FileGrid
                  cols={gridCols}
                  items={visibleItems}
                  selected={selected}
                  onToggleSelect={toggleSelect}
                  onRemove={removeFile}
                />
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          borderTop: '1px solid #e0e0e0',
          p: 2,
          justifyContent: 'space-between',
        }}
      >
        <Button onClick={guardedClose} color="inherit">
          {untypedCount > 0 ? 'بستن (غیرفعال)' : 'بستن'}
        </Button>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {finishDisabled && (
            <Alert severity="warning" sx={{ mr: 2 }}>
              {untypedCount} طرح بدون نوع
            </Alert>
          )}
          <Button
            variant="contained"
            color="success"
            startIcon={<CheckCircleIcon />}
            onClick={handleFinish}
            disabled={finishDisabled || uploading}
          >
            ثبت نهایی و بستن
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

