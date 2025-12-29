import React from 'react';
import { Box, Tabs as MuiTabs, Tab } from '@mui/material';

// Tabs Context (simple implementation)
export const TabContext = React.createContext<string>('');

export const Tabs: React.FC<{ defaultValue?: string; value?: string; onChange?: (value: string) => void; children: React.ReactNode; className?: string }> = ({ 
  defaultValue, 
  value, 
  onChange, 
  children,
  className 
}) => {
  const [currentValue, setCurrentValue] = React.useState(value || defaultValue || '');
  
  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setCurrentValue(newValue);
    onChange?.(newValue);
  };

  return (
    <TabContext.Provider value={value || currentValue}>
      <MuiTabs value={value || currentValue} onChange={handleChange} className={className}>
        {children}
      </MuiTabs>
    </TabContext.Provider>
  );
};

export const TabList: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <Box className={className} sx={{ borderBottom: 1, borderColor: 'divider' }}>
    {children}
  </Box>
);

export const TabPanel: React.FC<{ value: string; children: React.ReactNode; className?: string }> = ({ 
  value, 
  children, 
  className 
}) => {
  const contextValue = React.useContext(TabContext);
  if (contextValue !== value) return null;
  return <Box className={className}>{children}</Box>;
};

// For backward compatibility
export const TabsContent = TabPanel;

export const TabsList = TabList;

export const TabsTrigger: React.FC<{ value: string; children: React.ReactNode; className?: string }> = ({ value, children, className }) => (
  <Tab value={value} className={className} label={children as any} />
);
