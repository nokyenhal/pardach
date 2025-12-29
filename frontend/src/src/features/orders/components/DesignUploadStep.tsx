import React, { useState, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Alert,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Image as ImageIcon,
  Delete as DeleteIcon,
  PhotoCamera as CameraIcon,
  PhotoLibrary as GalleryIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { Tooltip } from '@mui/material';
import { useNavigate } from 'react-router-dom';

interface DesignUpload {
  id: string;
  file?: File;
  preview?: string;
  source: 'catalog' | 'upload';
  designId?: string;
  location?: string; // موقعیت چاپ (مثلاً "تنه"، "آستین")
}

interface DesignUploadStepProps {
  templateSections?: Array<{ id: string; name: string; is_required: boolean }>;
  selectedDesigns?: DesignUpload[];
  onDesignSelect: (designs: DesignUpload[]) => void;
}

export const DesignUploadStep: React.FC<DesignUploadStepProps> = ({
  templateSections = [],
  selectedDesigns = [],
  onDesignSelect,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(0);
  const [designs, setDesigns] = useState<DesignUpload[]>(selectedDesigns || []);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleAddDesign = (sectionId?: string) => {
    setCurrentSection(sectionId || null);
    setUploadDialogOpen(true);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>, source: 'gallery' | 'camera') => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('لطفاً فایل تصویری انتخاب کنید');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('حجم فایل باید کمتر از 10 مگابایت باشد');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const newDesign: DesignUpload = {
          id: Date.now().toString(),
          file,
          preview: reader.result as string,
          source: 'upload',
          location: currentSection || undefined,
        };
        setDesigns([...designs, newDesign]);
        onDesignSelect([...designs, newDesign]);
      };
      reader.readAsDataURL(file);
    }
    setUploadDialogOpen(false);
    setCurrentSection(null);
  };

  const handleSelectFromCatalog = () => {
    navigate('/catalog?select=true');
  };

  const handleRemoveDesign = (designId: string) => {
    const updated = designs.filter(d => d.id !== designId);
    setDesigns(updated);
    onDesignSelect(updated);
  };

  const handleOpenGallery = () => {
    fileInputRef.current?.click();
  };

  const handleOpenCamera = () => {
    cameraInputRef.current?.click();
  };

  // Group designs by section
  const designsBySection = templateSections.length > 0
    ? templateSections.map(section => ({
        section,
        designs: designs.filter(d => d.location === section.id),
      }))
    : [{ section: null, designs }];

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        انتخاب طرح
      </Typography>
      
      <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
        برای بهترین کیفیت چاپ، تصویر با عرض بالای 2000px انتخاب کنید. فرمت‌های مجاز: JPG, PNG.
      </Alert>

      {templateSections.length > 0 ? (
        // اگر قالب بخش‌بندی دارد
        <Box>
          {templateSections.map((section) => {
            const sectionDesigns = designs.filter(d => d.location === section.id);
            return (
              <Card key={section.id} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" fontWeight="bold">
                        {section.name}
                      </Typography>
                      {section.is_required && (
                        <Chip label="الزامی" color="error" size="small" />
                      )}
                      <Tooltip title={`برای ${section.name}، تصویر با عرض بالای 2000px پیشنهاد می‌شود`}>
                        <IconButton size="small" sx={{ p: 0.5 }}>
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    {sectionDesigns.length === 0 && (
                      <Tooltip title="برای انتخاب یا آپلود طرح کلیک کنید">
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<UploadIcon />}
                          onClick={() => handleAddDesign(section.id)}
                        >
                          افزودن طرح
                        </Button>
                      </Tooltip>
                    )}
                  </Box>

                  {sectionDesigns.length > 0 ? (
                    <Grid container spacing={2}>
                      {sectionDesigns.map((design) => (
                        <Grid item xs={6} sm={4} md={3} key={design.id}>
                          <Card>
                            {design.preview && (
                              <Box
                                sx={{
                                  width: '100%',
                                  height: 150,
                                  position: 'relative',
                                  overflow: 'hidden',
                                }}
                              >
                                <img
                                  src={design.preview}
                                  alt="پیش‌نمایش"
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                  }}
                                />
                                <IconButton
                                  size="small"
                                  color="error"
                                  sx={{
                                    position: 'absolute',
                                    top: 4,
                                    right: 4,
                                    bgcolor: 'rgba(255,255,255,0.8)',
                                  }}
                                  onClick={() => handleRemoveDesign(design.id)}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Box>
                            )}
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  ) : (
                    <Alert severity={section.is_required ? 'warning' : 'info'}>
                      {section.is_required
                        ? `برای ${section.name} طرح الزامی است`
                        : `برای ${section.name} طرحی انتخاب نشده است`}
                    </Alert>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      ) : (
        // اگر قالب بخش‌بندی ندارد
        <Box>
          <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)} sx={{ mb: 3 }}>
            <Tab label="انتخاب از کاتالوگ" />
            <Tab label="آپلود تصویر" />
          </Tabs>

          {activeTab === 0 && (
            <Card>
              <CardContent>
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <ImageIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" gutterBottom>
                    انتخاب طرح از کاتالوگ
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<ImageIcon />}
                    onClick={handleSelectFromCatalog}
                    sx={{ mt: 2 }}
                  >
                    باز کردن کاتالوگ
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {activeTab === 1 && (
            <Card>
              <CardContent>
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <UploadIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body1" gutterBottom>
                    آپلود تصویر از گالری یا دوربین
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
                    <Button
                      variant="outlined"
                      startIcon={<GalleryIcon />}
                      onClick={handleOpenGallery}
                    >
                      گالری
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<CameraIcon />}
                      onClick={handleOpenCamera}
                    >
                      دوربین
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Selected designs preview */}
          {designs.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle1" gutterBottom>
                طرح‌های انتخاب شده ({designs.length})
              </Typography>
              <Grid container spacing={2}>
                {designs.map((design) => (
                  <Grid item xs={6} sm={4} md={3} key={design.id}>
                    <Card>
                      {design.preview && (
                        <Box sx={{ position: 'relative' }}>
                          <img
                            src={design.preview}
                            alt="پیش‌نمایش"
                            style={{
                              width: '100%',
                              height: 150,
                              objectFit: 'cover',
                            }}
                          />
                          <IconButton
                            size="small"
                            color="error"
                            sx={{
                              position: 'absolute',
                              top: 4,
                              right: 4,
                              bgcolor: 'rgba(255,255,255,0.8)',
                            }}
                            onClick={() => handleRemoveDesign(design.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                      <CardContent>
                        <Typography variant="caption" color="text.secondary">
                          {design.file?.name || 'از کاتالوگ'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Box>
      )}

      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => handleFileSelect(e, 'gallery')}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => handleFileSelect(e, 'camera')}
      />

      {/* Upload dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>آپلود تصویر</DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <UploadIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="body1" gutterBottom>
              انتخاب منبع تصویر
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
              <Button
                variant="outlined"
                size="large"
                startIcon={<GalleryIcon />}
                onClick={handleOpenGallery}
                fullWidth
              >
                انتخاب از گالری
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<CameraIcon />}
                onClick={handleOpenCamera}
                fullWidth
              >
                گرفتن عکس
              </Button>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>انصراف</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

