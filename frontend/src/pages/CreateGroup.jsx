import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Grid, Stack, Alert, FormControlLabel, Checkbox, InputAdornment,
  Divider, Stepper, Step, StepLabel, MenuItem, Select, FormControl,
  InputLabel, Chip,
} from '@mui/material';
import {
  DirectionsCar, LocationOn, AccessTime, Group, ArrowBack,
  AddCircle, CalendarMonth,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { groupsAPI } from '../services/api';
import MapView from '../components/MapView';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const VEHICLE_TYPES = ['Toyota Innova', 'Hyundai Creta', 'Maruti Swift', 'Tata Nexon', 'Mahindra XUV700', 'Auto Rickshaw', 'Other'];

const SAMPLE_ORIGINS = [
  { name: 'VIT Vellore', lat: 12.9692, lng: 79.1559 },
  { name: 'Katpadi, Vellore', lat: 12.9716, lng: 79.1327 },
  { name: 'Vellore Bus Stand', lat: 12.9165, lng: 79.1325 },
  { name: 'Bagayam, Vellore', lat: 12.9266, lng: 79.1519 },
  { name: 'Sathuvachari, Vellore', lat: 12.9342, lng: 79.1612 },
];

const SAMPLE_DESTINATIONS = [
  { name: 'Chennai Central', lat: 13.0827, lng: 80.2707 },
  { name: 'Guindy, Chennai', lat: 12.9250, lng: 80.1000 },
  { name: 'T Nagar, Chennai', lat: 13.0418, lng: 80.2341 },
  { name: 'Tambaram, Chennai', lat: 12.9262, lng: 80.0705 },
  { name: 'Chennai Airport', lat: 12.9941, lng: 80.1709 },
  { name: 'Anna University, Chennai', lat: 12.9950, lng: 80.2209 },
];

export default function CreateGroup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    description: '',
    originName: '', originLat: '', originLng: '',
    destName: '', destLat: '', destLng: '',
    scheduleDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    departTime: '08:00',
    returnTime: '',
    maxMembers: 4,
    vehicleType: 'Toyota Innova',
  });

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const toggleDay = (day) => setForm((f) => ({
    ...f,
    scheduleDays: f.scheduleDays.includes(day)
      ? f.scheduleDays.filter((d) => d !== day)
      : [...f.scheduleDays, day],
  }));

  const pickOrigin = (loc) => setForm((f) => ({ ...f, originName: loc.name, originLat: loc.lat, originLng: loc.lng }));
  const pickDest = (loc) => setForm((f) => ({ ...f, destName: loc.name, destLat: loc.lat, destLng: loc.lng }));

  const validateStep = () => {
    if (step === 0) {
      if (!form.name) return 'Group name is required';
      if (!form.originName) return 'Origin location is required';
      if (!form.destName) return 'Destination is required';
    }
    if (step === 1) {
      if (form.scheduleDays.length === 0) return 'Select at least one day';
      if (!form.departTime) return 'Departure time is required';
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep();
    if (err) { setError(err); return; }
    setError('');
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await groupsAPI.create({
        name: form.name,
        description: form.description,
        originLat: parseFloat(form.originLat),
        originLng: parseFloat(form.originLng),
        originName: form.originName,
        destLat: parseFloat(form.destLat),
        destLng: parseFloat(form.destLng),
        destName: form.destName,
        scheduleDays: form.scheduleDays,
        departTime: form.departTime,
        returnTime: form.returnTime || null,
        maxMembers: parseInt(form.maxMembers),
        vehicleType: form.vehicleType,
      });
      navigate(`/groups/${data.group.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 2, md: 4 } }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard')} sx={{ mb: 3, color: '#94A3B8' }}>
        Back to Dashboard
      </Button>

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>Create Carpool Group</Typography>
        <Typography variant="body1" sx={{ color: '#94A3B8' }}>
          Start a new carpool group and invite your neighbors
        </Typography>
      </Box>

      <Stepper activeStep={step} sx={{ mb: 4 }}>
        {['Route & Details', 'Schedule', 'Preview'].map((label) => (
          <Step key={label}>
            <StepLabel sx={{
              '& .MuiStepIcon-root.Mui-active': { color: '#00E676' },
              '& .MuiStepIcon-root.Mui-completed': { color: '#00E676' },
            }}>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              {/* Step 0 */}
              {step === 0 && (
                <Stack spacing={3}>
                  <TextField fullWidth label="Group Name *" value={form.name} onChange={handleChange('name')}
                    placeholder="e.g. Vellore → Chennai Daily Carpool"
                    InputProps={{ startAdornment: <InputAdornment position="start"><DirectionsCar sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }}
                  />
                  <TextField fullWidth label="Description (optional)" value={form.description} onChange={handleChange('description')}
                    multiline rows={2} placeholder="Tell potential members about your carpool style, rules, or perks..." />

                  <Divider>
                    <Chip label="Origin Location" color="primary" size="small" />
                  </Divider>

                  <Box>
                    <Typography variant="caption" sx={{ color: '#00E676', fontWeight: 600, display: 'block', mb: 1 }}>
                      Quick pick — Vellore Area:
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                      {SAMPLE_ORIGINS.map((loc) => (
                        <Button key={loc.name} size="small"
                          variant={form.originName === loc.name ? 'contained' : 'outlined'}
                          color="primary" onClick={() => pickOrigin(loc)}
                          sx={{ fontSize: '0.72rem' }}>
                          {loc.name}
                        </Button>
                      ))}
                    </Stack>
                    <TextField fullWidth label="Origin / Pickup Area *" value={form.originName} onChange={handleChange('originName')}
                      placeholder="e.g. VIT Vellore"
                      InputProps={{ startAdornment: <InputAdornment position="start"><Box sx={{ width: 10, height: 10, borderRadius: '50%', background: '#00E676' }} /></InputAdornment> }}
                    />
                  </Box>

                  <Divider>
                    <Chip label="Destination" color="secondary" size="small" />
                  </Divider>

                  <Box>
                    <Typography variant="caption" sx={{ color: '#00BCD4', fontWeight: 600, display: 'block', mb: 1 }}>
                      Quick pick — Common Destinations:
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1} sx={{ mb: 2 }}>
                      {SAMPLE_DESTINATIONS.map((loc) => (
                        <Button key={loc.name} size="small"
                          variant={form.destName === loc.name ? 'contained' : 'outlined'}
                          color="secondary" onClick={() => pickDest(loc)}
                          sx={{ fontSize: '0.72rem' }}>
                          {loc.name}
                        </Button>
                      ))}
                    </Stack>
                    <TextField fullWidth label="Destination *" value={form.destName} onChange={handleChange('destName')}
                      placeholder="e.g. Chennai Central"
                      InputProps={{ startAdornment: <InputAdornment position="start"><LocationOn sx={{ color: '#00BCD4', fontSize: 20 }} /></InputAdornment> }}
                    />
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <FormControl fullWidth>
                        <InputLabel>Vehicle Type</InputLabel>
                        <Select value={form.vehicleType} onChange={handleChange('vehicleType')} label="Vehicle Type">
                          {VEHICLE_TYPES.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={6}>
                      <TextField fullWidth label="Max Members" type="number"
                        value={form.maxMembers} onChange={handleChange('maxMembers')}
                        inputProps={{ min: 2, max: 8 }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Group sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }}
                      />
                    </Grid>
                  </Grid>

                  <Button variant="contained" color="primary" size="large" fullWidth onClick={handleNext} sx={{ py: 1.5 }}>
                    Next: Schedule →
                  </Button>
                </Stack>
              )}

              {/* Step 1 */}
              {step === 1 && (
                <Stack spacing={3}>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1.5 }}>Commute Days *</Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                      {DAYS.map((day) => (
                        <Button key={day}
                          variant={form.scheduleDays.includes(day) ? 'contained' : 'outlined'}
                          color="primary" size="small"
                          onClick={() => toggleDay(day)}
                          sx={{ minWidth: 56, px: 1 }}>
                          {day}
                        </Button>
                      ))}
                    </Stack>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField fullWidth label="Departure Time *" type="time" value={form.departTime}
                        onChange={handleChange('departTime')}
                        InputProps={{ startAdornment: <InputAdornment position="start"><AccessTime sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField fullWidth label="Return Time (optional)" type="time" value={form.returnTime}
                        onChange={handleChange('returnTime')}
                        InputProps={{ startAdornment: <InputAdornment position="start"><AccessTime sx={{ color: '#94A3B8', fontSize: 20 }} /></InputAdornment> }}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </Grid>

                  <Stack direction="row" spacing={2}>
                    <Button variant="outlined" fullWidth onClick={() => setStep(0)}>Back</Button>
                    <Button variant="contained" color="primary" fullWidth size="large" onClick={handleNext} sx={{ py: 1.5 }}>
                      Preview →
                    </Button>
                  </Stack>
                </Stack>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <Stack spacing={2}>
                  <Typography variant="h6" fontWeight={700}>Review Your Group</Typography>

                  <Box sx={{ p: 2, borderRadius: 2, background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.1)' }}>
                    <Typography variant="subtitle1" fontWeight={700}>{form.name}</Typography>
                    {form.description && <Typography variant="body2" sx={{ color: '#94A3B8', mt: 0.5 }}>{form.description}</Typography>}
                  </Box>

                  <Grid container spacing={2}>
                    {[
                      { label: 'From', value: form.originName, color: '#00E676' },
                      { label: 'To', value: form.destName, color: '#00BCD4' },
                      { label: 'Departure', value: form.departTime, color: '#FFB74D' },
                      { label: 'Vehicle', value: form.vehicleType, color: '#94A3B8' },
                      { label: 'Max Members', value: `${form.maxMembers} people`, color: '#94A3B8' },
                    ].map((item) => (
                      <Grid item xs={6} key={item.label}>
                        <Box>
                          <Typography variant="caption" sx={{ color: '#475569' }}>{item.label}</Typography>
                          <Typography variant="body2" fontWeight={600} sx={{ color: item.color }}>{item.value || '—'}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
                    {form.scheduleDays.map((d) => (
                      <Chip key={d} label={d} size="small" color="primary" />
                    ))}
                  </Box>

                  <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                    <Button variant="outlined" fullWidth onClick={() => setStep(1)}>Back</Button>
                    <Button variant="contained" color="primary" fullWidth size="large"
                      startIcon={<AddCircle />} onClick={handleSubmit} disabled={loading}
                      sx={{ py: 1.5 }}>
                      {loading ? 'Creating...' : '🚗 Create Group'}
                    </Button>
                  </Stack>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Map preview */}
        <Grid item xs={12} lg={5}>
          <Card>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>Route Preview</Typography>
              <MapView
                originLat={form.originLat || null}
                originLng={form.originLng || null}
                originName={form.originName}
                destLat={form.destLat || null}
                destLng={form.destLng || null}
                destName={form.destName}
                height={400}
              />
              {!form.originLat && !form.destLat && (
                <Typography variant="caption" sx={{ color: '#475569', display: 'block', mt: 1, textAlign: 'center' }}>
                  Select origin and destination to preview the route
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
