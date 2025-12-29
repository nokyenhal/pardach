import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  CardActions,
  Checkbox,
  IconButton,
  Chip,
  Box,
  Typography,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Avatar,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Visibility as ViewIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { SetDefinition } from '../../../shared/types/orders.types';

// Extended SetDesign with display properties
type SetDesignDisplay = SetDefinition & {
  name?: string;
  category?: string;
  description?: string;
  fields?: string[];
  isActive?: boolean;
  createdAt?: string;
};

interface SetsGridProps {
  sets: SetDesignDisplay[];
  selectedSets: string[];
  onSetSelection: (setId: string) => void;
}

export const SetsGrid: React.FC<SetsGridProps> = ({
  sets,
  selectedSets,
  onSetSelection,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSet, setSelectedSet] = useState<SetDefinition | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, set: SetDefinition) => {
    setAnchorEl(event.currentTarget);
    setSelectedSet(set);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSet(null);
  };

  const handleEdit = () => {
    console.log('Edit set:', selectedSet?.id);
    handleMenuClose();
  };

  const handleDelete = () => {
    console.log('Delete set:', selectedSet?.id);
    handleMenuClose();
  };

  const handleCopy = () => {
    console.log('Copy set:', selectedSet?.id);
    handleMenuClose();
  };

  const handleView = () => {
    console.log('View set:', selectedSet?.id);
    handleMenuClose();
  };

  return (
    <>
      <Grid container spacing={2}>
        {sets.map((set) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={set.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                cursor: 'pointer',
                '&:hover': {
                  boxShadow: 4,
                },
              }}
              onClick={() => onSetSelection(set.id)}
            >
              {/* Selection Checkbox */}
              <Checkbox
                checked={selectedSets.includes(set.id)}
                onChange={() => onSetSelection(set.id)}
                sx={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  zIndex: 1,
                }}
                onClick={(e) => e.stopPropagation()}
              />

              {/* Action Menu */}
              <IconButton
                size="small"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  zIndex: 1,
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleMenuOpen(e, set);
                }}
              >
                <MoreVertIcon />
              </IconButton>

              <CardContent sx={{ flexGrow: 1, pb: 1 }}>
                {/* Set Header */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>
                    <SettingsIcon />
                  </Avatar>
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography
                      variant="h6"
                      component="h3"
                      fontWeight="medium"
                      noWrap
                      title={set.name}
                    >
                      {set.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {set.category}
                    </Typography>
                  </Box>
                </Box>

                {/* Description */}
                {set.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mb: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {set.description}
                  </Typography>
                )}

                {/* Fields Count */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                    تعداد فیلدها:
                  </Typography>
                  <Chip
                    label={set.fields?.length || 0}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                </Box>

                {/* Status */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Chip
                    label={set.isActive ? 'فعال' : 'غیرفعال'}
                    size="small"
                    color={set.isActive ? 'success' : 'default'}
                    variant="outlined"
                  />
                  <Typography variant="caption" color="text.secondary">
                    {new Date(set.createdAt || set.created_at).toLocaleDateString('fa-IR')}
                  </Typography>
                </Box>
              </CardContent>

              <CardActions sx={{ pt: 0, px: 2, pb: 2 }}>
                <Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
                  <Tooltip title="مشاهده">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleView();
                      }}
                    >
                      <ViewIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="ویرایش">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit();
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="کپی">
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy();
                      }}
                    >
                      <CopyIcon />
                    </IconButton>
                  </Tooltip>
                  <Box sx={{ flexGrow: 1 }} />
                  <Tooltip title="حذف">
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete();
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleView}>
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>مشاهده</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>ویرایش</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleCopy}>
          <ListItemIcon>
            <CopyIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>کپی</ListItemText>
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" color="error" />
          </ListItemIcon>
          <ListItemText>حذف</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
};
