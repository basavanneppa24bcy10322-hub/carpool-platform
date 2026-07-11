import React from 'react';
import {
  Card, CardContent, CardActions, Box, Typography, Chip, Avatar,
  AvatarGroup, Button, Tooltip, LinearProgress, Stack,
} from '@mui/material';
import {
  DirectionsCar, AccessTime, Group, ArrowForward,
  LocationOn, TrendingUp, Star,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const DAY_SHORT = { Mon: 'M', Tue: 'T', Wed: 'W', Thu: 'Th', Fri: 'F', Sat: 'Sa', Sun: 'Su' };
const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function DayBadge({ day, active }) {
  return (
    <Box sx={{
      width: 28, height: 28, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: '0.65rem', fontWeight: 700,
      background: active ? 'rgba(0,230,118,0.2)' : 'rgba(255,255,255,0.04)',
      color: active ? '#00E676' : '#475569',
      border: active ? '1px solid rgba(0,230,118,0.4)' : '1px solid rgba(255,255,255,0.06)',
      transition: 'all 0.2s',
    }}>
      {DAY_SHORT[day]}
    </Box>
  );
}

export default function GroupCard({ group, showMatch = false, compact = false }) {
  const navigate = useNavigate();
  const activeDays = group.schedule_days || [];
  const fillPct = (group.approvedCount / group.max_members) * 100;

  const statusColor = group.status === 'active' ? '#00E676' :
    group.status === 'cancelled' ? '#EF5350' : '#FFB74D';

  return (
    <Card sx={{
      height: '100%', display: 'flex', flexDirection: 'column',
      cursor: 'pointer', position: 'relative', overflow: 'hidden',
      '&::before': {
        content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: group.isFull
          ? 'linear-gradient(90deg, #EF5350, #FF7043)'
          : 'linear-gradient(90deg, #00E676, #00BCD4)',
      },
    }} onClick={() => navigate(`/groups/${group.id}`)}>

      <CardContent sx={{ flex: 1, p: 2.5 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box sx={{ flex: 1, mr: 1 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{
              color: '#F1F5F9', lineHeight: 1.3,
              display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}>
              {group.name}
            </Typography>
            {group.owner && (
              <Typography variant="caption" sx={{ color: '#94A3B8', mt: 0.3, display: 'block' }}>
                Driver: {group.owner.name}
              </Typography>
            )}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
            <Chip
              size="small"
              label={group.isFull ? 'Full' : group.status}
              sx={{
                fontSize: '0.65rem', height: 20,
                background: group.isFull ? 'rgba(239,83,80,0.15)' : 'rgba(0,230,118,0.12)',
                color: group.isFull ? '#EF5350' : '#00E676',
                border: `1px solid ${group.isFull ? 'rgba(239,83,80,0.3)' : 'rgba(0,230,118,0.25)'}`,
              }}
            />
            {showMatch && group.originDistance && (
              <Chip
                size="small"
                icon={<Star sx={{ fontSize: 10 }} />}
                label={`${group.originDistance}km`}
                color="secondary"
                sx={{ fontSize: '0.65rem', height: 20 }}
              />
            )}
          </Box>
        </Box>

        {/* Route */}
        <Box sx={{ mb: 2, p: 1.5, borderRadius: 2, background: 'rgba(255,255,255,0.03)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: '#00E676', flexShrink: 0 }} />
            <Typography variant="caption" sx={{ color: '#94A3B8' }} noWrap>{group.origin_name || 'Vellore'}</Typography>
          </Box>
          <Box sx={{ ml: 0.5, borderLeft: '1.5px dashed rgba(0,230,118,0.3)', height: 12 }} />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocationOn sx={{ fontSize: 10, color: '#00BCD4', flexShrink: 0 }} />
            <Typography variant="caption" sx={{ color: '#94A3B8' }} noWrap>{group.dest_name || 'Chennai'}</Typography>
          </Box>
        </Box>

        {/* Schedule & Time */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <AccessTime sx={{ fontSize: 14, color: '#94A3B8' }} />
          <Typography variant="caption" sx={{ color: '#CBD5E1' }}>{group.depart_time}</Typography>
          <Box sx={{ display: 'flex', gap: 0.5, ml: 'auto' }}>
            {ALL_DAYS.slice(0, 5).map((d) => (
              <DayBadge key={d} day={d} active={activeDays.includes(d)} />
            ))}
          </Box>
        </Box>

        {/* Vehicle */}
        {group.vehicle_type && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <DirectionsCar sx={{ fontSize: 14, color: '#94A3B8' }} />
            <Typography variant="caption" sx={{ color: '#94A3B8' }}>{group.vehicle_type}</Typography>
          </Box>
        )}

        {/* Capacity */}
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Group sx={{ fontSize: 13, color: '#94A3B8' }} />
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>
                {group.approvedCount}/{group.max_members} members
              </Typography>
            </Box>
            {group.members && group.members.length > 0 && (
              <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 22, height: 22, fontSize: '0.6rem' } }}>
                {group.members.filter((m) => m.status === 'approved').map((m) => (
                  <Tooltip key={m.id} title={m.name}>
                    <Avatar sx={{ width: 22, height: 22, fontSize: '0.6rem' }}>{m.avatar_initials}</Avatar>
                  </Tooltip>
                ))}
              </AvatarGroup>
            )}
          </Box>
          <LinearProgress variant="determinate" value={fillPct} sx={{ height: 4 }} />
        </Box>
      </CardContent>

      {!compact && (
        <CardActions sx={{ px: 2.5, pb: 2, pt: 0 }}>
          <Button
            size="small" fullWidth endIcon={<ArrowForward />}
            variant="outlined" color="primary"
            onClick={(e) => { e.stopPropagation(); navigate(`/groups/${group.id}`); }}
          >
            View Group
          </Button>
        </CardActions>
      )}
    </Card>
  );
}
