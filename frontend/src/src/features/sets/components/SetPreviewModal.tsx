import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Chip,
  Grid,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  Download as DownloadIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';

interface SetPreviewModalProps {
  open: boolean;
  onClose: () => void;
  setData: {
    name: string;
    description: string;
    items: Array<{
      id: string;
      name: string;
      designId: string;
      designName: string;
      designCode: string;
      designImage: string;
      quantity: number;
      specifications: Record<string, any>;
    }>;
  };
  availableDesigns?: any[];
}

export const SetPreviewModal: React.FC<SetPreviewModalProps> = ({
  open,
  onClose,
  setData,
  availableDesigns = [],
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(0.8);
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: 800 });

  // ترتیب آیتم‌ها برای پردازش
  const itemOrder = ['آستین', 'پانچک', 'دامن', 'رکب', 'تویی', 'بنک', 'بارانی'];

  // یافتن طرح بر اساس کد
  const findDesignByCode = (code: string) => {
    if (!code || !availableDesigns.length) return null;
    
    return availableDesigns.find(design => 
      design.code === code || 
      design.name === code ||
      design.id.toString() === code.toString()
    );
  };

  // تبدیل SVG به Image
  const loadSVGAsImage = (svgData: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const blob = new Blob([svgData], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('خطا در بارگذاری تصویر'));
      };
      
      img.src = url;
    });
  };

  // شبیه‌سازی replicatePattern برای یک گروه
  const replicatePattern = async (
    ctx: CanvasRenderingContext2D,
    patternImage: HTMLImageElement,
    groupName: string,
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    try {
      // تنظیمات چیدمان بر اساس نوع آیتم
      let patternWidth = 60; // سانتی‌متر
      let patternHeight = 60; // سانتی‌متر
      let isHorizontal = true;

      switch (groupName) {
        case 'آستین':
          patternWidth = 60;
          patternHeight = 40;
          isHorizontal = true;
          break;
        case 'پانچک':
          patternWidth = 60;
          patternHeight = 40;
          isHorizontal = true;
          break;
        case 'دامن':
          patternWidth = 60;
          patternHeight = 50;
          isHorizontal = true;
          break;
        case 'رکب':
          patternWidth = 40;
          patternHeight = 30;
          isHorizontal = true;
          break;
        case 'تویی':
          patternWidth = 30;
          patternHeight = 20;
          isHorizontal = true;
          break;
        case 'بنک':
          patternWidth = 50;
          patternHeight = 30;
          isHorizontal = true;
          break;
        case 'بارانی':
          patternWidth = 60;
          patternHeight = 50;
          isHorizontal = true;
          break;
      }

      // تبدیل سانتی‌متر به پیکسل (فرض: 1 سانتی‌متر = 10 پیکسل)
      const pixelWidth = patternWidth * 10;
      const pixelHeight = patternHeight * 10;

      // محاسبه تعداد تکرار
      const repeatX = Math.ceil(width / pixelWidth);
      const repeatY = Math.ceil(height / pixelHeight);

      // ذخیره وضعیت canvas
      ctx.save();

      // تنظیم منطقه برش
      ctx.beginPath();
      ctx.rect(x, y, width, height);
      ctx.clip();

      // تکرار الگو
      for (let i = 0; i < repeatX; i++) {
        for (let j = 0; j < repeatY; j++) {
          const drawX = x + (i * pixelWidth);
          const drawY = y + (j * pixelHeight);

          // چرخش برای پانچک
          if (groupName === 'پانچک') {
            ctx.save();
            ctx.translate(drawX + pixelWidth / 2, drawY + pixelHeight / 2);
            ctx.rotate(-Math.PI / 2); // -90 درجه
            ctx.drawImage(
              patternImage,
              -pixelWidth / 2,
              -pixelHeight / 2,
              pixelWidth,
              pixelHeight
            );
            ctx.restore();
          } else {
            ctx.drawImage(patternImage, drawX, drawY, pixelWidth, pixelHeight);
          }
        }
      }

      // بازگردانی وضعیت canvas
      ctx.restore();

      return true;
    } catch (error) {
      console.error(`Error replicating pattern for ${groupName}:`, error);
      return false;
    }
  };

  // شبیه‌سازی runPatternProcess
  const runPatternProcess = async () => {
    if (!canvasRef.current || !setData.items.length) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setLoading(true);
    setError(null);

    try {
      // پاک کردن canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // تنظیمات اولیه
      const margin = 50;
      let currentY = margin;
      const maxWidth = canvas.width - (margin * 2);

      // گروه‌بندی آیتم‌ها
      const groupedItems: { [key: string]: any[] } = {};
      setData.items.forEach(item => {
        const groupName = item.name;
        if (!groupedItems[groupName]) {
          groupedItems[groupName] = [];
        }
        groupedItems[groupName].push(item);
      });

      // پردازش هر گروه
      for (const groupName of itemOrder) {
        if (!groupedItems[groupName] || groupedItems[groupName].length === 0) continue;

        const groupItems = groupedItems[groupName];
        const groupHeight = 200; // ارتفاع ثابت برای هر گروه

        // عنوان گروه
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(groupName, maxWidth, currentY + 20);

        // خط جداکننده
        ctx.strokeStyle = '#cccccc';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(margin, currentY + 30);
        ctx.lineTo(maxWidth, currentY + 30);
        ctx.stroke();

        // پردازش آیتم‌های گروه
        let currentX = margin;
        for (const item of groupItems) {
          // بارگذاری تصویر طرح
          try {
            const design = findDesignByCode(item.designCode);
            if (design && design.image) {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              
              await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
                img.src = design.image;
              });

              // تکرار الگو
              const success = await replicatePattern(
                ctx,
                img,
                groupName,
                currentX,
                currentY + 40,
                Math.min(300, maxWidth - currentX),
                groupHeight - 60
              );

              if (success) {
                // نمایش اطلاعات آیتم
                ctx.fillStyle = '#666666';
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(
                  `${item.designName} (${item.quantity}x)`,
                  currentX + 150,
                  currentY + groupHeight - 10
                );
              }
            }
          } catch (error) {
            console.error(`Error processing item ${item.name}:`, error);
          }

          currentX += 320;
          if (currentX > maxWidth - 300) {
            currentX = margin;
            currentY += groupHeight + 20;
          }
        }

        currentY += groupHeight + 40;
      }

      // تنظیم اندازه canvas
      canvas.height = Math.max(currentY + margin, 400);
      setCanvasSize({ width: canvas.width, height: canvas.height });

    } catch (error) {
      console.error('Error in pattern process:', error);
      setError('خطا در تولید پیش‌نمایش');
    } finally {
      setLoading(false);
    }
  };

  // اجرای پردازش هنگام باز شدن modal
  useEffect(() => {
    if (open && setData.items.length > 0) {
      runPatternProcess();
    }
  }, [open, setData]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.1, 2));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.1, 0.1));
  };

  const handleRefresh = () => {
    runPatternProcess();
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;

    const link = document.createElement('a');
    link.download = `set-preview-${setData.name}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            پیش‌نمایش ست: {setData.name}
          </Typography>
          <Box>
            <Tooltip title="زوم در">
              <IconButton onClick={handleZoomIn} size="small">
                <ZoomInIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="زوم بیرون">
              <IconButton onClick={handleZoomOut} size="small">
                <ZoomOutIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="تازه‌سازی">
              <IconButton onClick={handleRefresh} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="دانلود">
              <IconButton onClick={handleDownload} size="small">
                <DownloadIcon />
              </IconButton>
            </Tooltip>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && !error && (
          <Box sx={{ textAlign: 'center' }}>
            <Box
              sx={{
                overflow: 'auto',
                maxHeight: '70vh',
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
              }}
            >
              <canvas
                ref={canvasRef}
                width={canvasSize.width}
                height={canvasSize.height}
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'top center',
                  display: 'block',
                }}
              />
            </Box>
          </Box>
        )}

        {/* اطلاعات ست */}
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            اطلاعات ست
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    {setData.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {setData.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    آیتم‌های ست
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {setData.items.map((item, index) => (
                      <Chip
                        key={index}
                        label={`${item.name} (${item.quantity}x)`}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          بستن
        </Button>
        <Button
          onClick={handleDownload}
          variant="contained"
          startIcon={<DownloadIcon />}
        >
          دانلود پیش‌نمایش
        </Button>
      </DialogActions>
    </Dialog>
  );
};
