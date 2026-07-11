import React, { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Typography, Button, Chip, Avatar,
  AvatarGroup, Card, CardContent, Divider, Alert, CircularProgress,
  Stack, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, IconButton, Tooltip, LinearProgress, Tab, Tabs,
} from '@mui/material';
import {
  DirectionsCar, AccessTime, Group, LocationOn, ArrowBack,
  PersonAdd, ExitToApp, CheckCircle, Cancel, MoreVert,
  EmojiEvents, Nature, Map, TaskAlt, Delete,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import MapView from '../components/MapView';
import { groupsAPI, membershipAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function MemberRow({ member, group, currentUser, onApprove, onReject, onRemove }) {
  const isOwner = group.owner_id === member.id;
  const isPending = member.status === 'pending';
  const canManage = currentUser.id === group.owner_id;

  return (
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 2, p: 1.5,
      borderRadius: 2, background: isPending ? 'rgba(255,183,77,0.05)' : 'rgba(255,255,255,0.02)',
      border: isPending ? '1px solid rgba(255,183,77,0.2)' : '1px solid transparent',
      mb: 1,
    }}>
      <Avatar sx={{ width: 38, height: 38, fontSize: '0.85rem' }}>{member.avatar_initials}</Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" fontWeight={600} noWrap>{member.name}</Typography>
          {member.is_verified === 1 && <Nature sx={{ fontSize: 14, color: '#00E676' }} />}
          {isOwner && <Chip label="Owner" size="small" sx={{ height: 18, fontSize: '0.6rem', background: 'rgba(0,230,118,0.15)', color: '#00E676' }} />}
        </Box>
        <Typography variant="caption" sx={{ color: '#94A3B8' }}>
          {member.rides_completed} rides
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Chip
          size="small"
          label={member.status}
          sx={{
            height: 20, fontSize: '0.65rem',
            background: member.status === 'approved' ? 'rgba(0,230,118,0.1)' :
              member.status === 'pending' ? 'rgba(255,183,77,0.1)' : 'rgba(239,83,80,0.1)',
            color: member.status === 'approved' ? '#00E676' :
              member.status === 'pending' ? '#FFB74D' : '#EF5350',
          }}
        />
        {canManage && isPending && (
          <Stack direction="row" spacing={0.5}>
            <Tooltip title="Approve">
              <IconButton size="small" onClick={() => onApprove(member.id)} sx={{ color: '#00E676' }}>
                <CheckCircle fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Reject">
              <IconButton size="small" onClick={() => onReject(member.id)} sx={{ color: '#EF5350' }}>
                <Cancel fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        )}
        {canManage && !isPending && !isOwner && (
          <Tooltip title="Remove member">
            <IconButton size="small" onClick={() => onRemove(member.id)} sx={{ color: '#EF5350' }}>
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  );
}

export default function GroupDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [tab, setTab] = useState(0);
  const [reportDialog, setReportDialog] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchGroup = async () => {
    try {
      const { data } = await groupsAPI.get(id);
      setGroup(data.group);
    } catch {
      setError('Failed to load group');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchGroup(); }, [id]);

  const membership = group?.currentUserMembership;
  const isOwner = group?.owner_id === user?.id;
  const isMember = membership?.status === 'approved';
  const isPending = membership?.status === 'pending';
  const canJoin = !membership && !group?.isFull && group?.status === 'active';

  const handleJoin = async () => {
    setActionLoading(true);
    try {
      await membershipAPI.join(id);
      setSuccessMsg('Join request sent! Waiting for group owner approval.');
      fetchGroup();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send join request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    setActionLoading(true);
    try {
      await membershipAPI.leave(id, user.id);
      setSuccessMsg('You have left the group.');
      fetchGroup();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to leave group');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    await membershipAPI.approve(id, userId);
    fetchGroup();
  };

  const handleReject = async (userId) => {
    await membershipAPI.reject(id, userId);
    fetchGroup();
  };

  const handleRemove = async (userId) => {
    await membershipAPI.leave(id, userId);
    fetchGroup();
  };

  const handleCompleteRide = async () => {
    setActionLoading(true);
    try {
      await membershipAPI.completeRide(id);
      setSuccessMsg('🎉 Ride marked as completed! Points awarded to all members.');
      fetchGroup();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete ride');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelGroup = async () => {
    setActionLoading(true);
    try {
      await groupsAPI.delete(id);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel group');
      setActionLoading(false);
    }
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <CircularProgress color="primary" />
    </Box>
  );

  if (error && !group) return (
    <Box sx={{ p: 4 }}>
      <Alert severity="error">{error}</Alert>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard')} sx={{ mt: 2 }}>
        Back to Dashboard
      </Button>
    </Box>
  );

  if (!group) return null;

  const activeDays = group.schedule_days || [];
  const fillPct = (group.approvedCount / group.max_members) * 100;
  const pendingMembers = group.members?.filter((m) => m.status === 'pending') || [];
  const approvedMembers = group.members?.filter((m) => m.status === 'approved') || [];

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 2, md: 4 } }}>
      {/* Back */}
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard')} sx={{ mb: 3, color: '#94A3B8' }}>
        Back to Dashboard
      </Button>

      {successMsg && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMsg('')}>{successMsg}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* Left column */}
        <Grid item xs={12} lg={8}>
          {/* Group header */}
          <Card sx={{ mb: 3, overflow: 'hidden', position: 'relative' }}>
            <Box sx={{
              position: 'absolute', top: 0, left: 0, right: 0, height: 4,
              background: group.isFull ? 'linear-gradient(90deg, #EF5350, #FF7043)' : 'linear-gradient(90deg, #00E676, #00BCD4)',
            }} />
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>{group.name}</Typography>
                  {group.description && (
                    <Typography variant="body2" sx={{ color: '#94A3B8', mb: 2 }}>{group.description}</Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip size="small" icon={<DirectionsCar />} label={group.vehicle_type} color="primary" variant="outlined" />
                    <Chip size="small" label={group.status} sx={{
                      background: group.status === 'active' ? 'rgba(0,230,118,0.1)' : 'rgba(239,83,80,0.1)',
                      color: group.status === 'active' ? '#00E676' : '#EF5350',
                    }} />
                    {group.isFull && <Chip size="small" label="Full" sx={{ background: 'rgba(239,83,80,0.1)', color: '#EF5350' }} />}
                  </Box>
                </Box>
              </Box>

              {/* Route */}
              <Box sx={{ p: 2, borderRadius: 2, background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.1)', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: '#00E676' }} />
                  <Typography variant="body2" fontWeight={600}>{group.origin_name}</Typography>
                </Box>
                <Box sx={{ ml: 0.75, borderLeft: '2px dashed rgba(0,230,118,0.4)', height: 16, my: 0.5 }} />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LocationOn sx={{ fontSize: 16, color: '#00BCD4' }} />
                  <Typography variant="body2" fontWeight={600}>{group.dest_name}</Typography>
                </Box>
              </Box>

              {/* Schedule */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTime sx={{ color: '#94A3B8', fontSize: 18 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#94A3B8' }}>Departure</Typography>
                      <Typography variant="body2" fontWeight={600}>{group.depart_time}</Typography>
                    </Box>
                  </Box>
                </Grid>
                {group.return_time && (
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AccessTime sx={{ color: '#94A3B8', fontSize: 18 }} />
                      <Box>
                        <Typography variant="caption" sx={{ color: '#94A3B8' }}>Return</Typography>
                        <Typography variant="body2" fontWeight={600}>{group.return_time}</Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {/* Days */}
              <Box sx={{ display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
                {ALL_DAYS.map((d) => {
                  const active = activeDays.includes(d);
                  return (
                    <Box key={d} sx={{
                      px: 1.5, py: 0.5, borderRadius: 2, fontSize: '0.75rem', fontWeight: 600,
                      background: active ? 'rgba(0,230,118,0.15)' : 'rgba(255,255,255,0.04)',
                      color: active ? '#00E676' : '#475569',
                      border: active ? '1px solid rgba(0,230,118,0.3)' : '1px solid rgba(255,255,255,0.06)',
                    }}>{d}</Box>
                  );
                })}
              </Box>

              {/* Capacity bar */}
              <Box sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                    <Group sx={{ fontSize: 12, verticalAlign: 'middle', mr: 0.5 }} />
                    {group.approvedCount}/{group.max_members} members
                  </Typography>
                  <Typography variant="caption" sx={{ color: group.isFull ? '#EF5350' : '#00E676' }}>
                    {group.isFull ? 'Full' : `${group.max_members - group.approvedCount} spots left`}
                  </Typography>
                </Box>
                <LinearProgress variant="determinate" value={fillPct} sx={{ height: 6 }} />
              </Box>
            </CardContent>
          </Card>

          {/* Map */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Map sx={{ color: '#00E676', fontSize: 20 }} />
                <Typography variant="h6" fontWeight={600}>Route Map</Typography>
              </Box>
              <MapView
                originLat={group.origin_lat} originLng={group.origin_lng} originName={group.origin_name}
                destLat={group.dest_lat} destLng={group.dest_lng} destName={group.dest_name}
                height={320}
              />
              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: '#00E676' }} />
                  <Typography variant="caption" sx={{ color: '#94A3B8' }}>Pickup Point</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 10, height: 10, borderRadius: '50%', background: '#00BCD4' }} />
                  <Typography variant="caption" sx={{ color: '#94A3B8' }}>Destination</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Box sx={{ width: 16, height: 2, background: '#00E676', borderStyle: 'dashed', borderWidth: '0 0 2px' }} />
                  <Typography variant="caption" sx={{ color: '#94A3B8' }}>Route</Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Right column */}
        <Grid item xs={12} lg={4}>
          {/* Action card */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Actions</Typography>

              {canJoin && (
                <Button fullWidth variant="contained" color="primary" size="large"
                  startIcon={<PersonAdd />} onClick={handleJoin} disabled={actionLoading}
                  sx={{ mb: 1.5, py: 1.3 }}>
                  {actionLoading ? 'Sending...' : 'Request to Join'}
                </Button>
              )}
              {isPending && (
                <Alert severity="info" sx={{ mb: 1.5 }}>
                  Your join request is pending approval.
                </Alert>
              )}
              {isMember && !isOwner && (
                <Button fullWidth variant="outlined" color="error" size="large"
                  startIcon={<ExitToApp />} onClick={handleLeave} disabled={actionLoading}
                  sx={{ mb: 1.5 }}>
                  Leave Group
                </Button>
              )}
              {isOwner && (
                <>
                  <Button fullWidth variant="contained" color="secondary" size="large"
                    startIcon={<TaskAlt />} onClick={handleCompleteRide} disabled={actionLoading}
                    sx={{ mb: 1.5, py: 1.3 }}>
                    Mark Ride Complete (+10 pts each)
                  </Button>
                  <Button fullWidth variant="outlined" color="error"
                    onClick={handleCancelGroup} disabled={actionLoading}>
                    Cancel Group
                  </Button>
                </>
              )}
              {group.status === 'cancelled' && (
                <Alert severity="warning">This group has been cancelled.</Alert>
              )}

              {/* Nature impact estimate */}
              <Box sx={{ mt: 2, p: 2, borderRadius: 2, background: 'rgba(0,230,118,0.05)', border: '1px solid rgba(0,230,118,0.1)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Nature sx={{ color: '#00E676', fontSize: 18 }} />
                  <Typography variant="caption" fontWeight={600} sx={{ color: '#00E676' }}>Nature Impact</Typography>
                </Box>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                  Each shared ride saves ~{((group.approvedCount - 1) * 2.3).toFixed(1)}kg CO₂ vs. solo driving
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* Members */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{
                mb: 2,
                '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.8rem', minWidth: 'auto' },
                '& .Mui-selected': { color: '#00E676' },
                '& .MuiTabs-indicator': { background: '#00E676' },
              }}>
                <Tab label={`Members (${approvedMembers.length})`} />
                {isOwner && pendingMembers.length > 0 && (
                  <Tab label={`Pending (${pendingMembers.length})`} />
                )}
              </Tabs>

              {tab === 0 && approvedMembers.map((m) => (
                <MemberRow key={m.id} member={m} group={group} currentUser={user}
                  onApprove={handleApprove} onReject={handleReject} onRemove={handleRemove} />
              ))}

              {tab === 1 && pendingMembers.map((m) => (
                <MemberRow key={m.id} member={m} group={group} currentUser={user}
                  onApprove={handleApprove} onReject={handleReject} onRemove={handleRemove} />
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
