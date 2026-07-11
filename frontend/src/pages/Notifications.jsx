import React from 'react';
import {
  Box, Typography, Card, CardContent, Stack, Button, IconButton,
  Chip, CircularProgress, Alert, Tooltip, Divider,
} from '@mui/material';
import {
  NotificationsNone, CheckCircle, Delete, DoneAll,
  DirectionsCar, EmojiEvents, Group, Cancel, Info,
  NotificationsActive, TaskAlt,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

const TYPE_CONFIG = {
  join_request: { icon: <Group sx={{ fontSize: 20 }} />, color: '#00BCD4', bg: 'rgba(0,188,212,0.1)' },
  approval: { icon: <CheckCircle sx={{ fontSize: 20 }} />, color: '#00E676', bg: 'rgba(0,230,118,0.1)' },
  rejection: { icon: <Cancel sx={{ fontSize: 20 }} />, color: '#EF5350', bg: 'rgba(239,83,80,0.1)' },
  badge: { icon: <EmojiEvents sx={{ fontSize: 20 }} />, color: '#FFB74D', bg: 'rgba(255,183,77,0.1)' },
  ride_complete: { icon: <TaskAlt sx={{ fontSize: 20 }} />, color: '#69F0AE', bg: 'rgba(105,240,174,0.1)' },
  group_update: { icon: <DirectionsCar sx={{ fontSize: 20 }} />, color: '#00BCD4', bg: 'rgba(0,188,212,0.1)' },
  member_left: { icon: <Info sx={{ fontSize: 20 }} />, color: '#94A3B8', bg: 'rgba(148,163,184,0.1)' },
  removed: { icon: <Cancel sx={{ fontSize: 20 }} />, color: '#EF5350', bg: 'rgba(239,83,80,0.1)' },
};

function NotificationItem({ notif, onRead, onDelete, onNavigate }) {
  const config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.group_update;
  const isUnread = !notif.is_read;
  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <Box sx={{
      display: 'flex', gap: 2, p: 2, borderRadius: 2,
      background: isUnread ? 'rgba(0,230,118,0.04)' : 'rgba(255,255,255,0.02)',
      border: isUnread ? '1px solid rgba(0,230,118,0.12)' : '1px solid rgba(255,255,255,0.04)',
      cursor: 'pointer',
      transition: 'all 0.2s',
      '&:hover': { background: isUnread ? 'rgba(0,230,118,0.08)' : 'rgba(255,255,255,0.04)' },
    }} onClick={() => {
      if (isUnread) onRead(notif.id);
      if (notif.reference_id && notif.reference_type === 'group') onNavigate(notif.reference_id);
    }}>
      {/* Icon */}
      <Box sx={{
        width: 42, height: 42, borderRadius: '12px', flexShrink: 0,
        background: config.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: config.color,
      }}>
        {config.icon}
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
          <Typography variant="body2" fontWeight={isUnread ? 700 : 500} sx={{ color: isUnread ? '#F1F5F9' : '#CBD5E1' }}>
            {notif.title}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
            {isUnread && <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: '#00E676' }} />}
            <Typography variant="caption" sx={{ color: '#475569', whiteSpace: 'nowrap' }}>
              {timeAgo(notif.created_at)}
            </Typography>
          </Box>
        </Box>
        <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 0.3, lineHeight: 1.5 }}>
          {notif.body}
        </Typography>
      </Box>

      {/* Actions */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
        <Tooltip title="Delete">
          <IconButton size="small" onClick={() => onDelete(notif.id)} sx={{ color: '#475569', '&:hover': { color: '#EF5350' } }}>
            <Delete sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markRead, markAllRead, deleteNotification, fetchNotifications } = useNotifications();

  const unread = notifications.filter((n) => !n.is_read);
  const read = notifications.filter((n) => n.is_read);

  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 2, md: 4 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <NotificationsActive sx={{ color: '#00E676', fontSize: 28 }} />
            <Typography variant="h4" fontWeight={800}>Notifications</Typography>
            {unreadCount > 0 && (
              <Chip label={unreadCount} color="primary" size="small"
                sx={{ fontWeight: 700, minWidth: 28 }} />
            )}
          </Box>
          <Typography variant="body2" sx={{ color: '#94A3B8' }}>
            Stay updated on join requests and approvals
          </Typography>
        </Box>
        {unreadCount > 0 && (
          <Button startIcon={<DoneAll />} variant="outlined" color="primary" onClick={markAllRead}>
            Mark all read
          </Button>
        )}
      </Box>

      {notifications.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <NotificationsNone sx={{ fontSize: 72, color: '#1e293b', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#334155' }}>All caught up!</Typography>
          <Typography variant="body2" sx={{ color: '#1e293b', mt: 1 }}>
            No notifications yet. Join a carpool group to get started.
          </Typography>
          <Button variant="contained" color="primary" onClick={() => navigate('/dashboard')} sx={{ mt: 3 }}>
            Browse Groups
          </Button>
        </Box>
      ) : (
        <Card>
          <CardContent sx={{ p: 3 }}>
            {/* Unread section */}
            {unread.length > 0 && (
              <>
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#00E676', mb: 2 }}>
                  Unread ({unread.length})
                </Typography>
                <Stack spacing={1.5} sx={{ mb: 3 }}>
                  {unread.map((n) => (
                    <NotificationItem key={n.id} notif={n}
                      onRead={markRead} onDelete={deleteNotification}
                      onNavigate={(gid) => navigate(`/groups/${gid}`)} />
                  ))}
                </Stack>
              </>
            )}

            {/* Read section */}
            {read.length > 0 && (
              <>
                {unread.length > 0 && <Divider sx={{ mb: 2 }} />}
                <Typography variant="subtitle2" fontWeight={700} sx={{ color: '#475569', mb: 2 }}>
                  Earlier
                </Typography>
                <Stack spacing={1.5}>
                  {read.map((n) => (
                    <NotificationItem key={n.id} notif={n}
                      onRead={markRead} onDelete={deleteNotification}
                      onNavigate={(gid) => navigate(`/groups/${gid}`)} />
                  ))}
                </Stack>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
