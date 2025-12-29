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

interface SetsTableProps {
  sets: SetDesignDisplay[];
  selectedSets: string[];
  onSetSelection: (setId: string) => void;
  onSelectAll: () => void;
}

export const SetsTable: React.FC<SetsTableProps> = ({
  sets,
  selectedSets,
  onSetSelection,
  onSelectAll,
}) => {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedSet, setSelectedSet] = useState<SetDefinition | null>(null);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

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

  const isAllSelected = sets.length > 0 && selectedSets.length === sets.length;
  const isIndeterminate = selectedSets.length > 0 && selectedSets.length < sets.length;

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
              <TableCell>نام ست</TableCell>
              <TableCell>دسته‌بندی</TableCell>
              <TableCell>تعداد فیلدها</TableCell>
              <TableCell>وضعیت</TableCell>
              <TableCell>تاریخ ایجاد</TableCell>
              <TableCell align="center">عملیات</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sets
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((set) => (
                <TableRow
                  key={set.id}
                  hover
                  selected={selectedSets.includes(set.id)}
                  onClick={() => onSetSelection(set.id)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedSets.includes(set.id)}
                      onChange={() => onSetSelection(set.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="subtitle2" fontWeight="medium">
                        {set.name}
                      </Typography>
                      {set.description && (
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {set.description}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={set.category}
                      size="small"
                      variant="outlined"
                      color="primary"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {set.fields?.length || 0} فیلد
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={set.isActive ? 'فعال' : 'غیرفعال'}
                      size="small"
                      color={set.isActive ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(set.createdAt || set.created_at).toLocaleDateString('fa-IR')}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="عملیات بیشتر">
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMenuOpen(e, set);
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
        count={sets.length}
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
