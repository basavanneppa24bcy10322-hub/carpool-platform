import React, { useState } from 'react';
import {
  Box, Container, Card, CardContent, Typography, TextField,
  Button, Alert, Stack, Link, Divider, InputAdornment, IconButton,
} from '@mui/material';
import {
  Email, Lock, DirectionsCar, Visibility, VisibilityOff, ArrowBack,
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (email) => {
    setForm({ email, password: 'password123' });
    setError('');
    setLoading(true);
    try {
      await login(email, 'password123');
      navigate('/dashboard');
    } catch (err) {
      setError('Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center',
      background: 'radial-gradient(ellipse 70% 70% at 30% 50%, rgba(0,230,118,0.08) 0%, transparent 60%)',
    }}>
      <Container maxWidth="sm">
        {/* Back button */}
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/')}
          sx={{ mb: 3, color: '#94A3B8' }}>
          Back to Home
        </Button>

        <Card>
          <CardContent sx={{ p: 5 }}>
            {/* Logo */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box sx={{
                width: 60, height: 60, borderRadius: '16px', mx: 'auto', mb: 2,
                background: 'linear-gradient(135deg, #00E676, #00BCD4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <DirectionsCar sx={{ color: '#0a0f1e', fontSize: 32 }} />
              </Box>
              <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>Welcome Back</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                Sign in to continue carpooling
              </Typography>
            </Box>

            {/* Demo accounts */}
            <Box sx={{ mb: 3, p: 2, borderRadius: 2, background: 'rgba(0,230,118,0.06)', border: '1px solid rgba(0,230,118,0.15)' }}>
              <Typography variant="caption" sx={{ color: '#00E676', fontWeight: 600, display: 'block', mb: 1 }}>
                🚀 Quick Demo Login
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                {[
                  { label: 'Alex (120pts)', email: 'alex@example.com' },
                  { label: 'James (200pts)', email: 'james@example.com' },
                  { label: 'Maria (95pts)', email: 'maria@example.com' },
                ].map((demo) => (
                  <Button key={demo.email} size="small" variant="outlined" color="primary"
                    onClick={() => handleDemoLogin(demo.email)}
                    sx={{ fontSize: '0.72rem', py: 0.5 }}>
                    {demo.label}
                  </Button>
                ))}
              </Stack>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <form onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                <TextField
                  fullWidth label="Email Address" name="email" type="email"
                  value={form.email} onChange={handleChange} required
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Email sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment>,
                  }}
                />
                <TextField
                  fullWidth label="Password" name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password} onChange={handleChange} required
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment>,
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: '#94A3B8' }}>
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  type="submit" variant="contained" color="primary"
                  size="large" fullWidth disabled={loading}
                  sx={{ py: 1.5, fontSize: '1rem', mt: 1 }}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </Stack>
            </form>

            <Divider sx={{ my: 3 }}>
              <Typography variant="caption" sx={{ color: '#475569' }}>NEW TO CARPOOLCONNECT?</Typography>
            </Divider>

            <Button
              variant="outlined" color="primary" fullWidth size="large"
              component={RouterLink} to="/signup"
              sx={{ py: 1.5 }}
            >
              Create Free Account
            </Button>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
