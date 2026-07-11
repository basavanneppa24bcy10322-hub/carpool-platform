import React, { useState } from 'react';
import {
  Box, Container, Card, CardContent, Typography, TextField,
  Button, Alert, Stack, Divider, InputAdornment, IconButton,
  Stepper, Step, StepLabel, Grid,
} from '@mui/material';
import {
  Person, Email, Lock, Phone, DirectionsCar,
  Visibility, VisibilityOff, ArrowBack, ArrowForward,
  Home, Work,
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STEPS = ['Account Info', 'Your Location', 'Work Destination'];

// Vellore area sample locations for quick pick
const SAMPLE_HOME_LOCATIONS = [
  { name: 'VIT Vellore', lat: 12.9692, lng: 79.1559 },
  { name: 'Katpadi, Vellore', lat: 12.9716, lng: 79.1327 },
  { name: 'Sathuvachari, Vellore', lat: 12.9342, lng: 79.1612 },
  { name: 'Bagayam, Vellore', lat: 12.9266, lng: 79.1519 },
];

const SAMPLE_WORK_LOCATIONS = [
  { name: 'Chennai Central', lat: 13.0827, lng: 80.2707 },
  { name: 'Guindy, Chennai', lat: 12.9250, lng: 80.1000 },
  { name: 'T Nagar, Chennai', lat: 13.0418, lng: 80.2341 },
  { name: 'Anna University, Chennai', lat: 12.9950, lng: 80.2209 },
];

export default function Signup() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    homeAddress: '', homeLat: '', homeLng: '',
    workAddress: '', workLat: '', workLng: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const pickHome = (loc) => setForm((f) => ({ ...f, homeAddress: loc.name, homeLat: loc.lat, homeLng: loc.lng }));
  const pickWork = (loc) => setForm((f) => ({ ...f, workAddress: loc.name, workLat: loc.lat, workLng: loc.lng }));

  const handleNext = () => {
    setError('');
    if (activeStep === 0 && (!form.name || !form.email || !form.password)) {
      setError('Please fill in all required fields');
      return;
    }
    if (form.password.length < 6 && activeStep === 0) {
      setError('Password must be at least 6 characters');
      return;
    }
    setActiveStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await register({
        name: form.name, email: form.email, password: form.password, phone: form.phone,
        homeAddress: form.homeAddress, homeLat: parseFloat(form.homeLat) || null, homeLng: parseFloat(form.homeLng) || null,
        workAddress: form.workAddress, workLat: parseFloat(form.workLat) || null, workLng: parseFloat(form.workLng) || null,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', py: 4,
      background: 'radial-gradient(ellipse 70% 70% at 70% 50%, rgba(0,188,212,0.08) 0%, transparent 60%)',
    }}>
      <Container maxWidth="sm">
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/')} sx={{ mb: 3, color: '#94A3B8' }}>
          Back to Home
        </Button>

        <Card>
          <CardContent sx={{ p: 5 }}>
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box sx={{
                width: 60, height: 60, borderRadius: '16px', mx: 'auto', mb: 2,
                background: 'linear-gradient(135deg, #00E676, #00BCD4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <DirectionsCar sx={{ color: '#0a0f1e', fontSize: 32 }} />
              </Box>
              <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>Join CarpoolConnect</Typography>
              <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                Start your Nature-friendly commute journey
              </Typography>
            </Box>

            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {STEPS.map((label) => (
                <Step key={label}>
                  <StepLabel sx={{
                    '& .MuiStepLabel-label': { fontSize: '0.75rem' },
                    '& .MuiStepIcon-root.Mui-active': { color: '#00E676' },
                    '& .MuiStepIcon-root.Mui-completed': { color: '#00E676' },
                  }}>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {/* Step 0: Account */}
            {activeStep === 0 && (
              <Stack spacing={2.5}>
                <TextField fullWidth label="Full Name" name="name" value={form.name} onChange={handleChange} required
                  InputProps={{ startAdornment: <InputAdornment position="start"><Person sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }} />
                <TextField fullWidth label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} required
                  InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }} />
                <TextField fullWidth label="Password (min 6 chars)" name="password"
                  type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} required
                  InputProps={{
                    startAdornment: <InputAdornment position="start"><Lock sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment>,
                    endAdornment: <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} sx={{ color: '#94A3B8' }}>
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>,
                  }} />
                <TextField fullWidth label="Phone (optional)" name="phone" value={form.phone} onChange={handleChange}
                  InputProps={{ startAdornment: <InputAdornment position="start"><Phone sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }} />
                <Button variant="contained" color="primary" size="large" fullWidth endIcon={<ArrowForward />} onClick={handleNext} sx={{ py: 1.5 }}>
                  Next: Home Location
                </Button>
              </Stack>
            )}

            {/* Step 1: Home location */}
            {activeStep === 1 && (
              <Stack spacing={2.5}>
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                  Your approximate home location helps us match you with nearby carpoolers. Only your neighborhood is shown to others.
                </Typography>
                <Typography variant="caption" sx={{ color: '#00E676', fontWeight: 600 }}>Quick pick — Vellore Neighborhoods:</Typography>
                <Grid container spacing={1}>
                  {SAMPLE_HOME_LOCATIONS.map((loc) => (
                    <Grid item xs={6} key={loc.name}>
                      <Button fullWidth variant={form.homeAddress === loc.name ? 'contained' : 'outlined'}
                        color="primary" size="small" onClick={() => pickHome(loc)}
                        sx={{ fontSize: '0.72rem', py: 0.8, textAlign: 'left' }}>
                        <Home sx={{ fontSize: 14, mr: 0.5 }} /> {loc.name}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
                <TextField fullWidth label="Home Neighborhood / Area" name="homeAddress" value={form.homeAddress} onChange={handleChange}
                  placeholder="e.g. Katpadi, Vellore"
                  InputProps={{ startAdornment: <InputAdornment position="start"><Home sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }} />
                <Stack direction="row" spacing={2}>
                  <Button variant="outlined" fullWidth onClick={() => setActiveStep(0)}>Back</Button>
                  <Button variant="contained" color="primary" fullWidth endIcon={<ArrowForward />} onClick={handleNext} sx={{ py: 1.5 }}>
                    Next: Work Location
                  </Button>
                </Stack>
              </Stack>
            )}

            {/* Step 2: Work destination */}
            {activeStep === 2 && (
              <Stack spacing={2.5}>
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>
                  Where do you commute to? This helps us match you with carpool groups heading the same direction.
                </Typography>
                <Typography variant="caption" sx={{ color: '#00C9FF', fontWeight: 600 }}>Quick pick — Chennai Destinations:</Typography>
                <Grid container spacing={1}>
                  {SAMPLE_WORK_LOCATIONS.map((loc) => (
                    <Grid item xs={6} key={loc.name}>
                      <Button fullWidth variant={form.workAddress === loc.name ? 'contained' : 'outlined'}
                        color="secondary" size="small" onClick={() => pickWork(loc)}
                        sx={{ fontSize: '0.72rem', py: 0.8 }}>
                        <Work sx={{ fontSize: 14, mr: 0.5 }} /> {loc.name}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
                <TextField fullWidth label="Work / School Address" name="workAddress" value={form.workAddress} onChange={handleChange}
                  placeholder="e.g. Guindy, Chennai"
                  InputProps={{ startAdornment: <InputAdornment position="start"><Work sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }} />
                <Stack direction="row" spacing={2}>
                  <Button variant="outlined" fullWidth onClick={() => setActiveStep(1)}>Back</Button>
                  <Button variant="contained" color="primary" fullWidth disabled={loading} onClick={handleSubmit}
                    sx={{ py: 1.5, fontSize: '1rem' }}>
                    {loading ? 'Creating account...' : '🚗 Create Account'}
                  </Button>
                </Stack>
              </Stack>
            )}

            <Divider sx={{ my: 3 }}>
              <Typography variant="caption" sx={{ color: '#475569' }}>ALREADY HAVE AN ACCOUNT?</Typography>
            </Divider>
            <Button variant="outlined" color="primary" fullWidth component={RouterLink} to="/login">Sign In Instead</Button>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
