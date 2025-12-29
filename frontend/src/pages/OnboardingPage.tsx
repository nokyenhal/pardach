import React from 'react';
import { Box, Container, Typography, Button, Paper, Card, CardContent } from '@mui/material';
import { ArrowForward, Phone, ShoppingCart, Palette, Build } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleGetStarted = () => {
    navigate('/auth?mode=phone-verification');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
      }}
    >
      <Container maxWidth="md" sx={{ flex: 1, display: 'flex', flexDirection: 'column', py: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 6, mt: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
            به سیستم سفارش چاپ خوش آمدید
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, mb: 4 }}>
            ثبت سفارش چاپ سریع و آسان
          </Typography>
        </Box>

        <Card sx={{ mb: 4, borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Phone sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" gutterBottom>
                    ورود سریع با شماره موبایل
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    فقط شماره موبایل خود را وارد کنید
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <ShoppingCart sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" gutterBottom>
                    سفارش آنلاین
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    انتخاب قالب، طرح و ثبت سفارش در چند قدم ساده
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Palette sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" gutterBottom>
                    کاتالوگ متنوع
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    انتخاب از هزاران طرح آماده یا آپلود طرح خودتان
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Build sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h6" gutterBottom>
                    پیگیری لحظه‌ای
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ردیابی وضعیت سفارش از ثبت تا تحویل
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <Box sx={{ textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForward />}
            onClick={handleGetStarted}
            sx={{
              px: 6,
              py: 1.5,
              fontSize: '1.1rem',
              borderRadius: 3,
              textTransform: 'none',
            }}
          >
            شروع کنید
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default OnboardingPage;

