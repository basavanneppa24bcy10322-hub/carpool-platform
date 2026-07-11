import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Grid, Typography, TextField, InputAdornment,
  Button, Tabs, Tab, Chip, CircularProgress, Alert, Stack,
  IconButton, Tooltip, Pagination,
} from '@mui/material';
import {
  Search, FilterList, Refresh, TuneRounded, DirectionsCar,
  AutoAwesome, Explore,
} from '@mui/icons-material';
import GroupCard from '../components/GroupCard';
import { groupsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0); // 0=All, 1=Suggested
  const [search, setSearch] = useState('');
  const [groups, setGroups] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [loading, setLoading] = useState(true);
  const [suggestedLoading, setSuggestedLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 12;

  const fetchGroups = useCallback(async (p = 1, q = search) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await groupsAPI.list({ q: q || undefined, page: p, limit: LIMIT });
      setGroups(data.groups);
      setTotal(data.total);
    } catch {
      setError('Failed to load groups');
    } finally {
      setLoading(false);
    }
  }, [search]);

  const fetchSuggested = useCallback(async () => {
    setSuggestedLoading(true);
    try {
      const { data } = await groupsAPI.suggested();
      setSuggested(data.groups);
    } catch {
      setSuggested([]);
    } finally {
      setSuggestedLoading(false);
    }
  }, []);

  useEffect(() => { fetchGroups(1, ''); }, []);
  useEffect(() => { if (tab === 1) fetchSuggested(); }, [tab]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchGroups(1, search);
  };

  const handlePageChange = (_, p) => {
    setPage(p);
    fetchGroups(p, search);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </Typography>
        <Typography variant="body1" sx={{ color: '#94A3B8' }}>
          Find your perfect carpool group or{' '}
          <Box component="span" sx={{ color: '#00E676', cursor: 'pointer', fontWeight: 600 }}
            onClick={() => navigate('/groups/create')}>
            create a new one
          </Box>
          {' '}between Vellore and Chennai.
        </Typography>
      </Box>

      {/* Quick stats */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          { label: 'Total Groups', value: total, icon: '🚗', color: '#00E676' },
          { label: 'Suggested Matches', value: suggested.length || '—', icon: '✨', color: '#00BCD4' },
          { label: 'Active Carpoolers', value: total > 0 ? total * 2 : 0, icon: '👥', color: '#FFB74D' },
        ].map((stat) => (
          <Grid item xs={12} sm={4} key={stat.label}>
            <Box sx={{
              p: 2.5, borderRadius: 3,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              display: 'flex', alignItems: 'center', gap: 2,
            }}>
              <Typography fontSize="1.8rem">{stat.icon}</Typography>
              <Box>
                <Typography variant="h5" fontWeight={700} sx={{ color: stat.color }}>{stat.value}</Typography>
                <Typography variant="caption" sx={{ color: '#94A3B8' }}>{stat.label}</Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>

      {/* Tabs */}
      <Tabs
        value={tab} onChange={(_, v) => setTab(v)}
        sx={{
          mb: 3,
          '& .MuiTab-root': { fontWeight: 600, textTransform: 'none', color: '#94A3B8' },
          '& .Mui-selected': { color: '#00E676' },
          '& .MuiTabs-indicator': { background: '#00E676' },
        }}
      >
        <Tab icon={<Explore sx={{ fontSize: 18 }} />} iconPosition="start" label="Browse All Groups" />
        <Tab icon={<AutoAwesome sx={{ fontSize: 18 }} />} iconPosition="start" label="Suggested For You" />
      </Tabs>

      {/* Browse All */}
      {tab === 0 && (
        <>
          {/* Search bar */}
          <Box component="form" onSubmit={handleSearch} sx={{ mb: 3, display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              placeholder="Search Vellore, Chennai or nearby carpool groups..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Search sx={{ color: '#94A3B8' }} /></InputAdornment>,
              }}
            />
            <Button type="submit" variant="contained" color="primary" sx={{ px: 3, minWidth: 100 }}>
              Search
            </Button>
            <Tooltip title="Refresh">
              <IconButton onClick={() => { setSearch(''); setPage(1); fetchGroups(1, ''); }}
                sx={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: 2 }}>
                <Refresh sx={{ color: '#94A3B8' }} />
              </IconButton>
            </Tooltip>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress color="primary" />
            </Box>
          ) : groups.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <DirectionsCar sx={{ fontSize: 60, color: '#334155', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#475569' }}>No groups found</Typography>
              <Typography variant="body2" sx={{ color: '#334155', mb: 3 }}>
                {search ? `No results for "${search}"` : 'Be the first to create a carpool group!'}
              </Typography>
              <Button variant="contained" color="primary" onClick={() => navigate('/groups/create')}>
                Create First Group
              </Button>
            </Box>
          ) : (
            <>
              <Grid container spacing={3}>
                {groups.map((group) => (
                  <Grid item xs={12} sm={6} lg={4} key={group.id}>
                    <GroupCard group={group} />
                  </Grid>
                ))}
              </Grid>
              {total > LIMIT && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination
                    count={Math.ceil(total / LIMIT)} page={page} onChange={handlePageChange}
                    color="primary"
                    sx={{ '& .MuiPaginationItem-root': { color: '#94A3B8' }, '& .Mui-selected': { background: 'rgba(0,230,118,0.2)', color: '#00E676' } }}
                  />
                </Box>
              )}
            </>
          )}
        </>
      )}

      {/* Suggested */}
      {tab === 1 && (
        <>
          {!user?.home_lat ? (
            <Alert severity="info" sx={{ mb: 3 }}>
              Add your home and work location in your{' '}
              <Box component="span" sx={{ cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => navigate('/profile')}>profile</Box>{' '}
              to get personalized group suggestions.
            </Alert>
          ) : null}

          {suggestedLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress color="primary" />
            </Box>
          ) : suggested.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <AutoAwesome sx={{ fontSize: 60, color: '#334155', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#475569' }}>No matches yet</Typography>
              <Typography variant="body2" sx={{ color: '#334155', mb: 3 }}>
                Update your home and work location to get personalized suggestions.
              </Typography>
              <Button variant="outlined" color="primary" onClick={() => navigate('/profile')}>Update Profile</Button>
            </Box>
          ) : (
            <>
              <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                <AutoAwesome sx={{ color: '#00E676', fontSize: 20 }} />
                <Typography variant="body1" sx={{ color: '#94A3B8' }}>
                  {suggested.length} groups match your route
                </Typography>
              </Box>
              <Grid container spacing={3}>
                {suggested.map((group) => (
                  <Grid item xs={12} sm={6} lg={4} key={group.id}>
                    <GroupCard group={group} showMatch />
                  </Grid>
                ))}
              </Grid>
            </>
          )}
        </>
      )}
    </Box>
  );
}
