import React, { useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, Avatar, Chip, Button,
  Stack, Alert, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  Tooltip,
} from '@mui/material';
import {
  Nature, Edit, Shield,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../services/api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', phone: '', bio: '' });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  const openEdit = () => {
    setEditForm({ name: user.name || '', phone: user.phone || '', bio: user.bio || '' });
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    setEditLoading(true);
    setEditError('');
    try {
      const { data: res } = await usersAPI.updateProfile(editForm);
      updateUser(res.user);
      setEditOpen(false);
    } catch (err) {
      setEditError(err.response?.data?.error || 'Update failed');
    } finally {
      setEditLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight={800} sx={{ mb: 4 }}>My Profile</Typography>

      <Grid container spacing={3} justifyContent="center">
        {/* Profile card */}
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 4, textAlign: 'center' }}>
              <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
                <Avatar sx={{ width: 120, height: 120, fontSize: '3rem', mx: 'auto' }}>
                  {user?.avatar_initials || user?.name?.[0]}
                </Avatar>
                {user?.is_verified === 1 && (
                  <Tooltip title="Verified User">
                    <Box sx={{
                      position: 'absolute', bottom: 4, right: 4,
                      background: '#00E676', borderRadius: '50%',
                      width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Nature sx={{ fontSize: 18, color: '#0a0f1e' }} />
                    </Box>
                  </Tooltip>
                )}
              </Box>
              <Typography variant="h4" fontWeight={700} sx={{ mb: 1 }}>{user?.name}</Typography>
              <Typography variant="body1" sx={{ color: '#94A3B8', mb: 2 }}>{user?.email}</Typography>

              {user?.bio && (
                <Typography variant="body1" sx={{ color: '#CBD5E1', mb: 3, fontStyle: 'italic', px: 2 }}>
                  "{user.bio}"
                </Typography>
              )}

              <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" sx={{ mb: 4 }}>
                {user?.is_verified === 1 && (
                  <Chip icon={<Shield sx={{ fontSize: 16 }} />} label="Verified" color="primary" />
                )}
              </Stack>

              <Button variant="outlined" color="primary" startIcon={<Edit />} size="large" onClick={openEdit}>
                Edit Profile
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#111827', border: '1px solid rgba(255,255,255,0.08)' } }}>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          {editError && <Alert severity="error" sx={{ mb: 2 }}>{editError}</Alert>}
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField fullWidth label="Full Name" value={editForm.name}
              onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
            <TextField fullWidth label="Phone" value={editForm.phone}
              onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))} />
            <TextField fullWidth label="Bio" value={editForm.bio} multiline rows={3}
              onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
              placeholder="Tell your carpool community a bit about yourself..." />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleEditSave} disabled={editLoading}>
            {editLoading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
