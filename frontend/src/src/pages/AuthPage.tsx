import React, { useState } from 'react';
import { Box, Container, Paper, Tabs, Tab } from '@mui/material';
import { LoginForm } from '../components/auth/LoginForm';
import { RegisterForm } from '../components/auth/RegisterForm';
import { ForgotPasswordForm } from '../components/auth/ForgotPasswordForm';
import { PhoneVerificationForm } from '../components/auth/PhoneVerificationForm';
import { MobileLoginForm } from '../components/auth/MobileLoginForm';
import { TwoFactorAuthForm } from '../components/auth/TwoFactorAuthForm';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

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
      id={`auth-tabpanel-${index}`}
      aria-labelledby={`auth-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const AuthPage: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot-password' | 'phone-verification' | '2fa'>('login');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Redirect if already authenticated
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Check URL parameters for specific auth modes
  React.useEffect(() => {
    const mode = searchParams.get('mode');
    const token = searchParams.get('token');
    
    if (mode === 'forgot-password') {
      setAuthMode('forgot-password');
    } else if (mode === 'phone-verification') {
      setAuthMode('phone-verification');
    } else if (mode === '2fa') {
      setAuthMode('2fa');
    }
  }, [searchParams]);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleLoginSuccess = () => {
    navigate('/');
  };

  const handleRegisterSuccess = () => {
    navigate('/');
  };

  const handleSwitchToRegister = () => {
    setTabValue(1);
    setAuthMode('register');
  };

  const handleSwitchToLogin = () => {
    setTabValue(0);
    setAuthMode('login');
  };

  const handleSwitchToForgotPassword = () => {
    setAuthMode('forgot-password');
  };


  const handleSwitchToPhoneVerification = () => {
    setAuthMode('phone-verification');
  };

  const handleSwitchTo2FA = () => {
    setAuthMode('2fa');
  };

  const handleBackToLogin = () => {
    setAuthMode('login');
    setTabValue(0);
  };

  // Render specific auth mode
  if (authMode === 'forgot-password') {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <ForgotPasswordForm
          onSuccess={handleBackToLogin}
          onBackToLogin={handleBackToLogin}
        />
      </Container>
    );
  }


  if (authMode === 'phone-verification') {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <MobileLoginForm
          onSuccess={handleLoginSuccess}
        />
      </Container>
    );
  }

  if (authMode === '2fa') {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <TwoFactorAuthForm
          onSuccess={handleLoginSuccess}
          onBackToLogin={handleBackToLogin}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper elevation={3}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="auth tabs"
            centered
          >
            <Tab label="ورود با موبایل" />
            <Tab label="ورود با ایمیل" />
            <Tab label="ثبت‌نام" />
          </Tabs>
        </Box>
        <TabPanel value={tabValue} index={0}>
          <MobileLoginForm
            onSuccess={handleLoginSuccess}
          />
        </TabPanel>
        <TabPanel value={tabValue} index={1}>
          <LoginForm
            onSuccess={handleLoginSuccess}
            onSwitchToRegister={handleSwitchToRegister}
            onSwitchToForgotPassword={handleSwitchToForgotPassword}
          />
        </TabPanel>
        <TabPanel value={tabValue} index={2}>
          <RegisterForm
            onSuccess={handleRegisterSuccess}
            onSwitchToLogin={handleSwitchToLogin}
          />
        </TabPanel>
      </Paper>
    </Container>
  );
};

export default AuthPage;
