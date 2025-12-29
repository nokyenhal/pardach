import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Divider,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';

interface OrderSectionSize {
  size: string;
  quantity: number;
  price: number;
}

interface OrderSection {
  id?: string;
  design?: string;
  location: string;
  color: string;
  notes?: string;
  sizes: OrderSectionSize[];
}

interface OrderSummaryProps {
  sections: OrderSection[];
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({ sections }) => {
  const calculateSectionTotal = (section: OrderSection) => {
    return section.sizes.reduce((total, size) => total + (size.quantity * size.price), 0);
  };

  const calculateOrderTotal = () => {
    return sections.reduce((total, section) => total + calculateSectionTotal(section), 0);
  };

  const getTotalQuantity = () => {
    return sections.reduce((total, section) => {
      return total + section.sizes.reduce((sectionTotal, size) => sectionTotal + size.quantity, 0);
    }, 0);
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        خلاصه سفارش
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>بخش</TableCell>
                  <TableCell>موقعیت چاپ</TableCell>
                  <TableCell>رنگ</TableCell>
                  <TableCell>اندازه‌ها</TableCell>
                  <TableCell>تعداد کل</TableCell>
                  <TableCell>مبلغ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sections.map((section, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Typography variant="subtitle2">
                        بخش {index + 1}
                      </Typography>
                      {section.notes && (
                        <Typography variant="caption" color="text.secondary">
                          {section.notes}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip label={section.location} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={section.color} 
                        size="small" 
                        sx={{ 
                          backgroundColor: section.color === 'سفید' ? '#f5f5f5' : 
                                         section.color === 'سیاه' ? '#333' : 
                                         section.color === 'قرمز' ? '#f44336' :
                                         section.color === 'آبی' ? '#2196f3' :
                                         section.color === 'سبز' ? '#4caf50' :
                                         section.color === 'زرد' ? '#ffeb3b' :
                                         section.color === 'نارنجی' ? '#ff9800' :
                                         section.color === 'بنفش' ? '#9c27b0' :
                                         section.color === 'صورتی' ? '#e91e63' :
                                         section.color === 'قهوه‌ای' ? '#795548' :
                                         section.color === 'خاکستری' ? '#9e9e9e' :
                                         section.color === 'کرم' ? '#f3e5ab' :
                                         section.color === 'طلایی' ? '#ffd700' :
                                         section.color === 'نقره‌ای' ? '#c0c0c0' : '#f5f5f5',
                          color: section.color === 'سفید' || section.color === 'زرد' || section.color === 'کرم' ? '#000' : '#fff'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box>
                        {section.sizes.map((size, sizeIndex) => (
                          <Box key={sizeIndex} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="caption">
                              {size.size}: {size.quantity} عدد
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {size.price.toLocaleString()} تومان
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {section.sizes.reduce((total, size) => total + size.quantity, 0)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" color="primary">
                        {calculateSectionTotal(section).toLocaleString()} تومان
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                خلاصه مالی
              </Typography>
              
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    تعداد بخش‌ها:
                  </Typography>
                  <Typography variant="body2">
                    {sections.length}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    تعداد کل قطعات:
                  </Typography>
                  <Typography variant="body2">
                    {getTotalQuantity()}
                  </Typography>
                </Box>
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    مجموع بخش‌ها:
                  </Typography>
                  <Typography variant="body2">
                    {sections.reduce((total, section) => total + calculateSectionTotal(section), 0).toLocaleString()} تومان
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">
                    مالیات (9%):
                  </Typography>
                  <Typography variant="body2">
                    {Math.round(sections.reduce((total, section) => total + calculateSectionTotal(section), 0) * 0.09).toLocaleString()} تومان
                  </Typography>
                </Box>
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">
                    مبلغ کل:
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {Math.round(sections.reduce((total, section) => total + calculateSectionTotal(section), 0) * 1.09).toLocaleString()} تومان
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};
