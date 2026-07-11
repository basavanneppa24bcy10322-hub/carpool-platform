import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, IconButton, Badge, Avatar, Box,
  Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Divider, Tooltip, useTheme, useMediaQuery, Button,
} from '@mui/material';
import {
  DirectionsCar, Dashboard, AddCircle, Person, Notifications,
  Menu as MenuIcon, Logout, Close, Nature,
  NotificationsActive,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

const NAV_ITEMS = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { label: 'Create Group', icon: <AddCircle />, path: '/groups/create' },
  { label: 'Profile', icon: <Person />, path: '/profile' },
  { label: 'Notifications', icon: <Notifications />, path: '/notifications' },
];

const DRAWER_WIDTH = 260;

export default function Layout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', py: 2 }}>
      {/* Logo */}
      <Box sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box sx={{
          width: 40, height: 40, borderRadius: '12px',
          background: 'linear-gradient(135deg, #00E676, #00BCD4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <DirectionsCar sx={{ color: '#0a0f1e', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h6" sx={{ color: '#00E676', lineHeight: 1.1, fontWeight: 800, fontSize: '1rem' }}>
            Carpool
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8', letterSpacing: 1 }}>
            PLATFORM
          </Typography>
        </Box>
        {isMobile && (
          <IconButton onClick={() => setMobileOpen(false)} sx={{ ml: 'auto', color: '#94A3B8' }}>
            <Close />
          </IconButton>
        )}
      </Box>

      {/* User card */}
      {user && (
        <Box sx={{
          mx: 2, my: 1, p: 2, borderRadius: 3,
          background: 'rgba(0,230,118,0.06)',
          border: '1px solid rgba(0,230,118,0.15)',
          cursor: 'pointer',
        }} onClick={() => handleNav('/profile')}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ width: 38, height: 38, fontSize: '0.9rem' }}>
              {user.avatar_initials || user.name?.[0]}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>{user.name}</Typography>
              <Typography variant="caption" sx={{ color: '#00E676' }}>
                {user.points || 0} pts
              </Typography>
            </Box>
            {user.is_verified === 1 && (
              <Tooltip title="Verified User">
                <Nature sx={{ fontSize: 16, color: '#00E676', ml: 'auto' }} />
              </Tooltip>
            )}
          </Box>
        </Box>
      )}

      <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.06)' }} />

      {/* Nav items */}
      <List sx={{ flex: 1, px: 1 }}>
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
          return (
            <ListItemButton
              key={item.path}
              selected={isActive}
              onClick={() => handleNav(item.path)}
              sx={{ mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: isActive ? '#00E676' : '#94A3B8' }}>
                {item.label === 'Notifications' && unreadCount > 0 ? (
                  <Badge badgeContent={unreadCount} color="primary" max={99}>
                    <NotificationsActive />
                  </Badge>
                ) : item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: isActive ? 600 : 400 }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

      {/* Logout */}
      <List sx={{ px: 1 }}>
        <ListItemButton onClick={handleLogout} sx={{ color: '#EF5350' }}>
          <ListItemIcon sx={{ minWidth: 36, color: '#EF5350' }}><Logout /></ListItemIcon>
          <ListItemText primary="Sign Out" primaryTypographyProps={{ fontSize: '0.9rem' }} />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop sidebar */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderRight: '1px solid rgba(255,255,255,0.06)' },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <>
          <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
            <Toolbar>
              <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ color: '#94A3B8', mr: 1 }}>
                <MenuIcon />
              </IconButton>
              <DirectionsCar sx={{ color: '#00E676', mr: 1 }} />
              <Typography variant="h6" sx={{ color: '#00E676', fontWeight: 800, flex: 1 }}>
                Carpool Platform
              </Typography>
              <IconButton onClick={() => handleNav('/notifications')} sx={{ color: '#94A3B8' }}>
                <Badge badgeContent={unreadCount} color="primary">
                  <Notifications />
                </Badge>
              </IconButton>
            </Toolbar>
          </AppBar>
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
          >
            {drawerContent}
          </Drawer>
        </>
      )}

      {/* Main content */}
      <Box component="main" sx={{
        flex: 1,
        ml: isMobile ? 0 : 0,
        mt: isMobile ? 8 : 0,
        minHeight: '100vh',
        background: 'transparent',
        overflow: 'auto',
      }}>
        {children}
      </Box>
    </Box>
  );
}
