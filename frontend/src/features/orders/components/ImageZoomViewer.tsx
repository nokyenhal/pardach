import React, { useState } from 'react';
import {
  Box,
  Dialog,
  IconButton,
  Zoom,
} from '@mui/material';
import {
  Close as CloseIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  Fullscreen as FullscreenIcon,
} from '@mui/icons-material';

interface ImageZoomViewerProps {
  imageUrl: string;
  alt?: string;
  onClose?: () => void;
}

export const ImageZoomViewer: React.FC<ImageZoomViewerProps> = ({
  imageUrl,
  alt = 'تصویر',
  onClose,
}) => {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setScale(1);
    setPosition({ x: 0, y: 0 });
    onClose?.();
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.25, 4));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && scale > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Pinch zoom for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      (e.currentTarget as any).initialDistance = distance;
      (e.currentTarget as any).initialScale = scale;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      const initialDistance = (e.currentTarget as any).initialDistance;
      const initialScale = (e.currentTarget as any).initialScale || 1;
      
      if (initialDistance) {
        const newScale = (distance / initialDistance) * initialScale;
        setScale(Math.max(0.5, Math.min(4, newScale)));
      }
    } else if (e.touches.length === 1 && scale > 1) {
      const touch = e.touches[0];
      setPosition({
        x: touch.clientX - (e.currentTarget as any).touchStartX || 0,
        y: touch.clientY - (e.currentTarget as any).touchStartY || 0,
      });
    }
  };

  const handleTouchEnd = () => {
    delete (document as any).initialDistance;
    delete (document as any).initialScale;
  };

  return (
    <>
      <Box
        sx={{
          position: 'relative',
          cursor: 'pointer',
          '&:hover .zoom-overlay': {
            opacity: 1,
          },
        }}
        onClick={handleOpen}
      >
        <img
          src={imageUrl}
          alt={alt}
          style={{
            width: '100%',
            height: 'auto',
            borderRadius: '8px',
            display: 'block',
          }}
        />
        <Box
          className="zoom-overlay"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: 'rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0,
            transition: 'opacity 0.2s',
            borderRadius: '8px',
          }}
        >
          <FullscreenIcon sx={{ color: 'white', fontSize: 40 }} />
        </Box>
      </Box>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth={false}
        fullScreen
        TransitionComponent={Zoom}
        PaperProps={{
          sx: {
            bgcolor: 'rgba(0,0,0,0.95)',
            m: 0,
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <img
            src={imageUrl}
            alt={alt}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
              transition: isDragging ? 'none' : 'transform 0.2s',
              cursor: scale > 1 ? 'move' : 'zoom-in',
            }}
            draggable={false}
          />

          {/* Controls */}
          <Box
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              display: 'flex',
              gap: 1,
              bgcolor: 'rgba(0,0,0,0.5)',
              borderRadius: 2,
              p: 1,
            }}
          >
            <IconButton
              onClick={handleZoomIn}
              sx={{ color: 'white' }}
              disabled={scale >= 4}
            >
              <ZoomInIcon />
            </IconButton>
            <IconButton
              onClick={handleZoomOut}
              sx={{ color: 'white' }}
              disabled={scale <= 0.5}
            >
              <ZoomOutIcon />
            </IconButton>
            <IconButton
              onClick={handleResetZoom}
              sx={{ color: 'white' }}
            >
              <FullscreenIcon />
            </IconButton>
            <IconButton
              onClick={handleClose}
              sx={{ color: 'white' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Zoom indicator */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 16,
              left: '50%',
              transform: 'translateX(-50%)',
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              px: 2,
              py: 1,
              borderRadius: 2,
            }}
          >
            {Math.round(scale * 100)}%
          </Box>
        </Box>
      </Dialog>
    </>
  );
};

