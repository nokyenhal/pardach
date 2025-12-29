import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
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
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ContentCopy as CopyIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';

// Assuming Size type will be defined in shared/types
interface Size {
  id: string;
  name: string;
  description?: string;
  category: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface SizesTableProps {
  sizes: Size[];
  selectedSizes: string[];
  onSizeSelection: (sizeId: string) => void;
  onSelectAll: () => void;
}

export const SizesTable: React.FC<SizesTableProps> = ({
  sizes,
  selectedSizes,
  onSizeSelection,
  onSelectAll,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, size: Size) => {
    setAnchorEl(event.currentTarget);
    setSelectedSize(size);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedSize(null);
  };

  const handleEdit = () => {
    console.log('Edit size:', selectedSize?.id);
    handleMenuClose();
  };

  const handleDelete = () => {
    console.log('Delete size:', selectedSize?.id);
    handleMenuClose();
  };

  const handleCopy = () => {
    console.log('Copy size:', selectedSize?.id);
    handleMenuClose();
  };

  const handleView = () => {
    console.log('View size:', selectedSize?.id);
    handleMenuClose();
  };

  const isAllSelected = sizes.length > 0 && selectedSizes.length === sizes.length;
  const isIndeterminate = selectedSizes.length > 0 && selectedSizes.length < sizes.length;

  return (
    <>
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={isIndeterminate}
                  checked={isAllSelected}
                  onChange={onSelectAll}
                />
              </TableCell>
              <TableCell>نام سایز</TableCell>
              <TableCell>دسته‌بندی</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell>تاریخ ایجاد</TableCell>
              <TableCell align="center">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sizes
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((size) => (
                <TableRow
                  key={size.id}
                  hover
                  selected={selectedSizes.includes(size.id)}
                  onClick={() => onSizeSelection(size.id)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedSizes.includes(size.id)}
                      onChange={() => onSizeSelection(size.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="subtitle2" fontWeight="medium">
                        {size.name}
                      </Typography>
                      {size.description && (
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {size.description}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={size.category}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={size.isActive ? 'فعال' : 'غیرفعال'}
                      size="small"
                      color={size.isActive ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(size.createdAt).toLocaleDateString('fa-IR')}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="عملیات بیشتر">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMenuOpen(e, size);
                        }}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={sizes.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="تعداد ردیف در صفحه:"
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} از ${count !== -1 ? count : `بیش از ${to}`}`
        }
      />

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
