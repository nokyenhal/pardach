import React, { useState, useMemo } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Paper,
  Typography,
  Chip,
  Badge,
} from '@mui/material';
import {
  AllInclusive as AllIcon,
  Group as FamilyIcon,
  Category as CategoryIcon,
  LocalOffer as TagIcon,
  Star as StarIcon,
  Archive as ArchiveIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import { CatalogGrid } from './CatalogGrid';
import { FamilySelectionModal } from './FamilySelectionModal';
import { BulkEditModal } from './BulkEditModal';
import { useCatalog } from '../hooks/useCatalog';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`catalog-tabpanel-${index}`}
      aria-labelledby={`catalog-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `catalog-tab-${index}`,
    'aria-controls': `catalog-tabpanel-${index}`,
  };
}

export const CatalogTabs: React.FC = () => {
  const { designs, families, tags, categories = [] } = useCatalog();
  const [value, setValue] = useState(0);
  const [openUploadModal, setOpenUploadModal] = useState(false);
  const [openFamilyModal, setOpenFamilyModal] = useState(false);
  const [openBulkEditModal, setOpenBulkEditModal] = useState(false);
  const [selectedDesigns, setSelectedDesigns] = useState<string[]>([]);

  // Calculate counts for each tab
  const tabCounts = useMemo(() => {
    const allDesigns = Array.isArray(designs) ? designs : [];
    const familyDesigns = (allDesigns as any[]).filter((d: any) => d.family && d.familyId);
    const categoryDesigns = (allDesigns as any[]).filter((d: any) => d.category);
    const taggedDesigns = (allDesigns as any[]).filter((d: any) => d.tags && d.tags.length > 0);
    const favoriteDesigns = (allDesigns as any[]).filter((d: any) => d.isFavorite);
    const archivedDesigns = (allDesigns as any[]).filter((d: any) => d.status === 'archived');

    return {
      all: allDesigns.length,
      family: familyDesigns.length,
      category: categoryDesigns.length,
      tags: taggedDesigns.length,
      favorites: favoriteDesigns.length,
      archive: archivedDesigns.length,
    };
  }, [designs]);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };


  const handleOpenFamilyModal = () => {
    setOpenFamilyModal(true);
  };

  const handleCloseFamilyModal = () => {
    setOpenFamilyModal(false);
  };

  const handleOpenBulkEditModal = () => {
    setOpenBulkEditModal(true);
  };

  const handleCloseBulkEditModal = () => {
    setOpenBulkEditModal(false);
  };

  const handleDesignSelection = (designIds: string[]) => {
    setSelectedDesigns(designIds);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Paper sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={value}
            onChange={handleChange}
            aria-label="catalog tabs"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AllIcon fontSize="small" />
                  <Typography>همه طرح‌ها</Typography>
                  <Badge badgeContent={tabCounts.all} color="primary" />
                </Box>
              }
              {...a11yProps(0)}
            />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FamilyIcon fontSize="small" />
                  <Typography>بر اساس خانواده</Typography>
                  <Badge badgeContent={tabCounts.family} color="success" />
                </Box>
              }
              {...a11yProps(1)}
            />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CategoryIcon fontSize="small" />
                  <Typography>بر اساس دسته‌بندی</Typography>
                  <Badge badgeContent={tabCounts.category} color="info" />
                </Box>
              }
              {...a11yProps(2)}
            />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TagIcon fontSize="small" />
                  <Typography>تگ‌ها</Typography>
                  <Badge badgeContent={tabCounts.tags} color="warning" />
                </Box>
              }
              {...a11yProps(3)}
            />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <StarIcon fontSize="small" />
                  <Typography>منتخب‌ها</Typography>
                  <Badge badgeContent={tabCounts.favorites} color="secondary" />
                </Box>
              }
              {...a11yProps(4)}
            />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ArchiveIcon fontSize="small" />
                  <Typography>آرشیو</Typography>
                  <Badge badgeContent={tabCounts.archive} color="default" />
                </Box>
              }
              {...a11yProps(5)}
            />
          </Tabs>
        </Box>

        <TabPanel value={value} index={0}>
          <CatalogGrid
            filterType="all"
            onOpenFamilyModal={handleOpenFamilyModal}
            onOpenBulkEditModal={handleOpenBulkEditModal}
            onDesignSelection={handleDesignSelection}
            selectedDesigns={selectedDesigns}
          />
        </TabPanel>

        <TabPanel value={value} index={1}>
          <CatalogGrid
            filterType="family"
            onOpenFamilyModal={handleOpenFamilyModal}
            onOpenBulkEditModal={handleOpenBulkEditModal}
            onDesignSelection={handleDesignSelection}
            selectedDesigns={selectedDesigns}
          />
        </TabPanel>

        <TabPanel value={value} index={2}>
          <CatalogGrid
            filterType="category"
            onOpenFamilyModal={handleOpenFamilyModal}
            onOpenBulkEditModal={handleOpenBulkEditModal}
            onDesignSelection={handleDesignSelection}
            selectedDesigns={selectedDesigns}
          />
        </TabPanel>

        <TabPanel value={value} index={3}>
          <CatalogGrid
            filterType="tags"
            onOpenFamilyModal={handleOpenFamilyModal}
            onOpenBulkEditModal={handleOpenBulkEditModal}
            onDesignSelection={handleDesignSelection}
            selectedDesigns={selectedDesigns}
          />
        </TabPanel>

        <TabPanel value={value} index={4}>
          <CatalogGrid
            filterType="favorites"
            onOpenFamilyModal={handleOpenFamilyModal}
            onOpenBulkEditModal={handleOpenBulkEditModal}
            onDesignSelection={handleDesignSelection}
            selectedDesigns={selectedDesigns}
          />
        </TabPanel>

        <TabPanel value={value} index={5}>
          <CatalogGrid
            filterType="archive"
            onOpenFamilyModal={handleOpenFamilyModal}
            onOpenBulkEditModal={handleOpenBulkEditModal}
            onDesignSelection={handleDesignSelection}
            selectedDesigns={selectedDesigns}
          />
        </TabPanel>
      </Paper>

      {/* Modals */}

      <FamilySelectionModal
        open={openFamilyModal}
        onClose={handleCloseFamilyModal}
      />

      <BulkEditModal
        open={openBulkEditModal}
        onClose={handleCloseBulkEditModal}
        selectedDesignIds={selectedDesigns}
      />
    </Box>
  );
};
