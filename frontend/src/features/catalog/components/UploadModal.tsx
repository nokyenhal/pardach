import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  IconButton,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Checkbox,
  LinearProgress,
  FormControlLabel,
  Radio,
  RadioGroup,
  Divider,
  Paper,
} from '@mui/material';
import {
  Upload as UploadIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Save as SaveIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { catalogMetaApi } from '../../../services/api/catalog-meta';
import { designsApi } from '../../../services/api/designs';

export interface PreviewFile {
  id: string;
  file: File;
  name: string;
  size: string;
  preview: string;
  svgContent: string;
  selected: boolean;
  dimensions: { width: number; height: number };
  tags: string[];
  type: string;
  familyAction?: 'new' | 'existing' | 'assign' | 'none';
  familyId?: string;
}

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onUploadComplete?: () => void;
}

const AVAILABLE_TAGS = ['دکوک یا سبزو', 'پلیوار', 'بنارسی', 'آدینک', 'مرچوک', 'باغ بهار', 'کشوک'];
const DESIGN_TYPES = ['گل', 'کپ گل', 'بنک', 'ابزار', 'تک', 'درزی'];

export const UploadModal: React.FC<UploadModalProps> = ({
  open,
  onClose,
  onUploadComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewFiles, setPreviewFiles] = useState<PreviewFile[]>([]);
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [gridColumns, setGridColumns] = useState(3);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Batch settings
  const [batchTags, setBatchTags] = useState<string[]>([]);
  const [batchType, setBatchType] = useState('');
  const [familyAction, setFamilyAction] = useState<'new' | 'existing' | 'assign' | 'none'>('none');
  const [selectedFamilyId, setSelectedFamilyId] = useState('');

  // Fetch families
  const { data: families = [] } = useQuery({
    queryKey: ['families'],
    queryFn: () => catalogMetaApi.getFamilies(),
    enabled: open && (familyAction === 'existing' || familyAction === 'assign'),
  });

  // Calculate SVG dimensions
  const calculateSVGDimensions = useCallback((svgContent: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      try {
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(svgContent, 'image/svg+xml');
        const svgElement = svgDoc.querySelector('svg');
        
        if (svgElement) {
          const width = parseFloat(svgElement.getAttribute('width') || '0') || 
                       parseFloat(svgElement.getAttribute('viewBox')?.split(' ')[2] || '0') || 100;
          const height = parseFloat(svgElement.getAttribute('height') || '0') || 
                        parseFloat(svgElement.getAttribute('viewBox')?.split(' ')[3] || '0') || 100;
          resolve({ width, height });
        } else {
          resolve({ width: 100, height: 100 });
        }
      } catch (error) {
        console.error('Error parsing SVG:', error);
        resolve({ width: 100, height: 100 });
      }
    });
  }, []);

  // Handle file selection
  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const svgFiles = Array.from(files).filter(file => 
      file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')
    );

    if (svgFiles.length === 0) {
      alert('لطفاً فقط فایل‌های SVG انتخاب کنید');
      return;
    }

    const newPreviewFiles = await Promise.all(
      svgFiles.map(async (file, index) => {
        const reader = new FileReader();
        return new Promise<PreviewFile>((resolve) => {
          reader.onload = async (e) => {
            const svgContent = e.target?.result as string;
            const dimensions = await calculateSVGDimensions(svgContent);
            const preview = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`;
            
            resolve({
              id: `preview-${Date.now()}-${index}`,
              file,
              name: file.name,
              size: (file.size / 1024).toFixed(1) + ' KB',
              preview,
              svgContent,
              selected: true,
              dimensions,
              tags: [],
              type: '',
            });
          };
          reader.readAsText(file);
        });
      })
    );

    setPreviewFiles(prev => [...prev, ...newPreviewFiles]);
    setSelectedFileIds(new Set(newPreviewFiles.map(f => f.id)));
  }, [calculateSVGDimensions]);

  // Handle file input change
  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  }, [handleFileSelect]);

  // Handle drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  // Toggle file selection
  const toggleFileSelection = useCallback((fileId: string) => {
    setSelectedFileIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  }, []);

  // Select all files
  const selectAllFiles = useCallback(() => {
    setSelectedFileIds(new Set(previewFiles.map(f => f.id)));
  }, [previewFiles]);

  // Deselect all files
  const deselectAllFiles = useCallback(() => {
    setSelectedFileIds(new Set());
  }, []);

  // Remove file
  const removeFile = useCallback((fileId: string) => {
    setPreviewFiles(prev => prev.filter(f => f.id !== fileId));
    setSelectedFileIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(fileId);
      return newSet;
    });
  }, []);

  // Toggle tag
  const toggleTag = useCallback((tag: string) => {
    setBatchTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  }, []);

  // Add new tag
  const [newTag, setNewTag] = useState('');
  const addNewTag = useCallback(() => {
    if (newTag.trim() && !batchTags.includes(newTag.trim())) {
      setBatchTags(prev => [...prev, newTag.trim()]);
      setNewTag('');
    }
  }, [newTag, batchTags]);

  // Apply batch settings to selected files
  const applyBatchSettings = useCallback(() => {
    if (selectedFileIds.size === 0) {
      alert('لطفاً حداقل یک فایل انتخاب کنید');
      return;
    }

    if (!batchType) {
      alert('لطفاً نوع طرح را انتخاب کنید');
      return;
    }

    setPreviewFiles(prev => prev.map(file => {
      if (selectedFileIds.has(file.id)) {
        return {
          ...file,
          tags: batchTags,
          type: batchType,
          familyAction: familyAction,
          familyId: (familyAction === 'existing' || familyAction === 'assign') ? selectedFamilyId : undefined,
        };
      }
      return file;
    }));

    setSelectedFileIds(new Set());
  }, [selectedFileIds, batchTags, batchType, familyAction, selectedFamilyId]);

  // Handle upload
  const handleUpload = useCallback(async () => {
    if (previewFiles.length === 0) {
      alert('هیچ فایلی برای آپلود وجود ندارد');
      return;
    }

    if (!batchType) {
      alert('لطفاً نوع طرح را انتخاب کنید');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      for (let i = 0; i < previewFiles.length; i++) {
        const previewFile = previewFiles[i];
        const progress = ((i + 1) / previewFiles.length) * 100;
        setUploadProgress(progress);

        const formData = new FormData();
        formData.append('file', previewFile.file);
        formData.append('title', previewFile.name.replace('.svg', ''));
        formData.append('design_type', previewFile.type || batchType);
        formData.append('tags', JSON.stringify(previewFile.tags.length > 0 ? previewFile.tags : batchTags));

        if (previewFile.familyAction === 'new' && previewFile.type === 'گل') {
          // Create new family for گل
          formData.append('create_family', 'true');
        } else if (previewFile.familyId) {
          formData.append('family', previewFile.familyId);
        }

        await designsApi.createDesign(formData);
      }

      setUploading(false);
      setUploadProgress(0);
      setPreviewFiles([]);
      setSelectedFileIds(new Set());
      setBatchTags([]);
      setBatchType('');
      setFamilyAction('none');
      setSelectedFamilyId('');
      
      if (onUploadComplete) {
        onUploadComplete();
      }
      onClose();
    } catch (error) {
      console.error('Upload error:', error);
      setUploading(false);
      alert('خطا در آپلود فایل‌ها');
    }
  }, [previewFiles, batchType, batchTags, onClose, onUploadComplete]);

  // Reset modal when closed
  useEffect(() => {
    if (!open) {
      setPreviewFiles([]);
      setSelectedFileIds(new Set());
      setBatchTags([]);
      setBatchType('');
      setFamilyAction('none');
      setSelectedFamilyId('');
      setGridColumns(3);
      setUploadProgress(0);
      setUploading(false);
    }
  }, [open]);

  // Auto-trigger file input when modal opens
  useEffect(() => {
    if (open && fileInputRef.current) {
      setTimeout(() => {
        fileInputRef.current?.click();
      }, 100);
    }
  }, [open]);

  const showBatchLabeling = previewFiles.length > 0;
  const selectedCount = selectedFileIds.size;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      PaperProps={{
        sx: {
          width: '100vw',
          height: '100vh',
          maxWidth: '100vw',
          maxHeight: '100vh',
          m: 0,
          borderRadius: 0,
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        borderBottom: '1px solid #e0e0e0',
        pb: 2
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <UploadIcon />
          <Typography variant="h6">بارگذاری طرح‌ها</Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, height: 'calc(100vh - 120px)', overflow: 'hidden' }}>
        <Box sx={{ 
          display: 'flex', 
          height: '100%',
          position: 'relative'
        }}>
          {/* Main Content Area */}
          <Box sx={{ 
            flex: 1, 
            paddingRight: showBatchLabeling ? '400px' : '0',
            height: '100%',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transition: 'padding-right 0.3s ease'
          }}>
            {/* Upload Zone */}
            {previewFiles.length === 0 && (
              <Box
                sx={{
                  border: '2px dashed #667eea',
                  borderRadius: 2,
                  p: 6,
                  textAlign: 'center',
                  cursor: 'pointer',
                  margin: 3,
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#f8f9ff',
                  '&:hover': {
                    borderColor: '#5a6fd8',
                    backgroundColor: '#f0f2ff',
                  }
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
            )}

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".svg"
              style={{ display: 'none' }}
              onChange={handleFileInputChange}
            />

            {/* Upload Progress */}
            {uploading && (
              <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
                <LinearProgress variant="determinate" value={uploadProgress} sx={{ mb: 1 }} />
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  در حال پردازش... {Math.round(uploadProgress)}%
                </Typography>
              </Box>
            )}

            {/* File Preview Section */}
            {previewFiles.length > 0 && (
              <Box sx={{ 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column',
                overflow: 'hidden',
                p: 2
              }}>
                {/* Preview Controls */}
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  mb: 2,
                  pb: 2,
                  borderBottom: '1px solid #e0e0e0'
                }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <Typography variant="h6">
                      پیش‌نمایش فایل‌ها ({previewFiles.length})
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedCount} مورد انتخاب شده
                    </Typography>
                    <Button size="small" onClick={selectAllFiles}>
                      انتخاب همه
                    </Button>
                    <Button size="small" onClick={deselectAllFiles}>
                      لغو انتخاب
                    </Button>
                  </Box>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>چیدمان</InputLabel>
                    <Select
                      value={gridColumns}
                      onChange={(e) => setGridColumns(Number(e.target.value))}
                      label="چیدمان"
                    >
                      <MenuItem value={2}>دو ستونه</MenuItem>
                      <MenuItem value={3}>سه ستونه</MenuItem>
                      <MenuItem value={4}>چهار ستونه</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {/* File Preview Grid - Scrollable */}
                <Box sx={{ 
                  flex: 1, 
                  overflowY: 'auto',
                  pr: 1
                }}>
                  <Grid container spacing={2}>
                    {previewFiles.map((file) => (
                      <Grid item xs={12} sm={gridColumns >= 4 ? 6 : 12} md={12 / gridColumns} key={file.id}>
                        <Card
                          sx={{
                            cursor: 'pointer',
                            border: selectedFileIds.has(file.id) ? '2px solid #667eea' : '1px solid #e0e0e0',
                            position: 'relative',
                            '&:hover': {
                              boxShadow: 3,
                              transform: 'translateY(-2px)',
                              transition: 'all 0.2s ease-in-out'
                            }
                          }}
                          onClick={() => toggleFileSelection(file.id)}
                        >
                          {/* Selection Checkbox */}
                          <Checkbox
                            checked={selectedFileIds.has(file.id)}
                            sx={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              zIndex: 10,
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFileSelection(file.id);
                            }}
                          />

                          {/* SVG Preview */}
                          <Box
                            sx={{
                              height: 200,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: 'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%)',
                              backgroundSize: '20px 20px',
                              position: 'relative',
                            }}
                          >
                            <img
                              src={file.preview}
                              alt={file.name}
                              style={{
                                maxWidth: '90%',
                                maxHeight: '90%',
                                objectFit: 'contain'
                              }}
                            />

                            {/* Remove Button */}
                            <IconButton
                              sx={{
                                position: 'absolute',
                                top: 8,
                                left: 8,
                                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                '&:hover': { backgroundColor: 'rgba(255, 255, 255, 1)' }
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFile(file.id);
                              }}
                            >
                              <CloseIcon />
                            </IconButton>
                          </Box>

                          <CardContent>
                            <Typography variant="subtitle2" fontWeight="bold" noWrap>
                              {file.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {file.size}
                            </Typography>
                            {file.dimensions.width > 0 && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {file.dimensions.width} × {file.dimensions.height}
                              </Typography>
                            )}
                            {file.tags.length > 0 && (
                              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
                                {file.tags.slice(0, 2).map((tag, index) => (
                                  <Chip key={index} label={tag} size="small" variant="outlined" />
                                ))}
                              </Box>
                            )}
                            {file.type && (
                              <Chip 
                                label={file.type} 
                                size="small" 
                                color="primary" 
                                sx={{ mt: 0.5 }} 
                              />
                            )}
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Box>
            )}
          </Box>

          {/* Sidebar - Batch Settings */}
          {showBatchLabeling && (
            <Box sx={{ 
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '400px',
              backgroundColor: '#f8f9fa',
              borderLeft: '1px solid #e0e0e0',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 10,
              overflow: 'hidden'
            }}>
              <Box sx={{ 
                p: 2, 
                borderBottom: '1px solid #e0e0e0',
                backgroundColor: 'white'
              }}>
                <Typography variant="h6">
                  تنظیمات طرح‌ها
                </Typography>
              </Box>
              
              <Box sx={{ 
                flex: 1, 
                overflowY: 'auto', 
                p: 2 
              }}>
                {/* Tags */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    برچسب‌ها:
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                    {AVAILABLE_TAGS.map(tag => (
                      <Chip
                        key={tag}
                        label={tag}
                        variant={batchTags.includes(tag) ? "filled" : "outlined"}
                        color={batchTags.includes(tag) ? "primary" : "default"}
                        clickable
                        onClick={() => toggleTag(tag)}
                        size="small"
                      />
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <TextField
                      size="small"
                      placeholder="افزودن برچسب جدید..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          addNewTag();
                        }
                      }}
                      sx={{ flex: 1 }}
                    />
                    <Button size="small" onClick={addNewTag} startIcon={<AddIcon />}>
                      افزودن
                    </Button>
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Design Type */}
                <Box sx={{ mb: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel>نوع طرح *</InputLabel>
                    <Select
                      value={batchType}
                      onChange={(e) => setBatchType(e.target.value)}
                      label="نوع طرح *"
                    >
                      {DESIGN_TYPES.map(type => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <Divider sx={{ my: 2 }} />

                {/* Family Section */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    خانواده:
                  </Typography>
                  <RadioGroup
                    value={familyAction}
                    onChange={(e) => setFamilyAction(e.target.value as any)}
                  >
                    <FormControlLabel 
                      value="new" 
                      control={<Radio />} 
                      label="ایجاد خانواده جدید با این گل"
                      disabled={batchType !== 'گل'}
                    />
                    <FormControlLabel 
                      value="existing" 
                      control={<Radio />} 
                      label="انتخاب خانواده موجود"
                    />
                    <FormControlLabel 
                      value="assign" 
                      control={<Radio />} 
                      label="اختصاص به خانواده"
                    />
                    <FormControlLabel 
                      value="none" 
                      control={<Radio />} 
                      label="بدون خانواده فعلاً"
                    />
                  </RadioGroup>

                  {(familyAction === 'existing' || familyAction === 'assign') && (
                    <FormControl fullWidth sx={{ mt: 2 }}>
                      <InputLabel>انتخاب خانواده</InputLabel>
                      <Select
                        value={selectedFamilyId}
                        onChange={(e) => setSelectedFamilyId(e.target.value)}
                        label="انتخاب خانواده"
                      >
                        {families.length === 0 ? (
                          <MenuItem disabled>
                            <Typography variant="body2" color="text.secondary">
                              هیچ خانواده‌ای موجود نیست
                            </Typography>
                          </MenuItem>
                        ) : (
                          families.map((family: any) => (
                            <MenuItem key={family.id} value={family.id}>
                              {family.name}
                            </MenuItem>
                          ))
                        )}
                      </Select>
                    </FormControl>
                  )}

                  {batchType === 'گل' && familyAction === 'new' && (
                    <Paper sx={{ p: 2, mt: 2, bgcolor: '#e3f2fd', border: '1px solid #2196f3' }}>
                      <Typography variant="body2" color="primary" fontWeight="bold">
                        خانواده خودکار
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        هر گل به صورت خودکار محور یک خانواده جدید می‌شود
                      </Typography>
                    </Paper>
                  )}

                  {batchType === 'ابزار' && (
                    <Paper sx={{ p: 2, mt: 2, bgcolor: '#f5f5f5', border: '1px solid #9e9e9e' }}>
                      <Typography variant="body2" color="text.secondary" fontWeight="bold">
                        بدون خانواده
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ابزارها خانواده ندارند
                      </Typography>
                    </Paper>
                  )}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ 
        borderTop: '1px solid #e0e0e0',
        p: 2,
        justifyContent: 'space-between'
      }}>
        <Button onClick={onClose}>
          لغو
        </Button>
        {previewFiles.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button 
              variant="contained" 
              startIcon={<SaveIcon />}
              onClick={applyBatchSettings}
              disabled={selectedCount === 0 || !batchType}
            >
              اعمال به موارد انتخاب‌شده
            </Button>
            <Button 
              variant="contained" 
              color="success" 
              startIcon={<CheckCircleIcon />}
              onClick={handleUpload}
              disabled={!batchType || uploading}
            >
              ثبت و تکمیل بارگذاری
            </Button>
          </Box>
        )}
      </DialogActions>
    </Dialog>
  );
};

