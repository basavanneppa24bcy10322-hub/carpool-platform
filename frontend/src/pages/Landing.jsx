import React from 'react';
import {
  Box, Container, Typography, Button, Grid, Card, CardContent,
  Stack, Chip, Avatar, useTheme,
} from '@mui/material';
import {
  DirectionsCar, Nature, Security, EmojiEvents, People,
  Map, ArrowForward, CheckCircle,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const FEATURES = [
  { icon: <DirectionsCar sx={{ fontSize: 28 }} />, title: 'Smart Matching', desc: 'Route matching connects you with the perfect carpool group based on your location and schedule.' },
  { icon: <Map sx={{ fontSize: 28 }} />, title: 'Live Maps', desc: 'Visualize carpool routes and pickup points on an interactive map powered by OpenStreetMap.' },
  { icon: <People sx={{ fontSize: 28 }} />, title: 'Community Groups', desc: 'Create or join neighbourhood carpool groups. Approve members, set schedules, and coordinate rides.' },
  { icon: <Nature sx={{ fontSize: 28 }} />, title: 'Eco-Friendly', desc: 'Track your contribution to reducing CO₂ emissions. Every shared ride counts for the planet.' },
  { icon: <Security sx={{ fontSize: 28 }} />, title: 'Safe & Private', desc: 'Verified users, approximate location privacy, and a trusted community keep your carpool safe.' },
];

const STATS = [
  { value: '500+', label: 'Active Carpoolers' },
  { value: '4', label: 'Active Groups' },
  { value: '120+', label: 'Daily Rides' },
  { value: '90%', label: 'Satisfaction Rate' },
];

export default function Landing() {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <Box sx={{ minHeight: '100vh', overflow: 'hidden' }}>
      {/* Nav */}
      <Box sx={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        backdropFilter: 'blur(20px)',
        background: 'rgba(10,15,30,0.8)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        px: 4, py: 2, display: 'flex', alignItems: 'center',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
          <Box sx={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'linear-gradient(135deg, #00E676, #00BCD4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <DirectionsCar sx={{ color: '#0a0f1e', fontSize: 20 }} />
          </Box>
          <Typography variant="h6" sx={{ color: '#00E676', fontWeight: 800 }}>Carpool Platform</Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button variant="outlined" color="primary" onClick={() => navigate('/login')}>Sign In</Button>
          <Button variant="contained" color="primary" onClick={() => navigate('/signup')}>Get Started</Button>
        </Stack>
      </Box>

      {/* Hero */}
      <Box sx={{
        pt: 16, pb: 12, px: 4,
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,230,118,0.15) 0%, transparent 60%)',
        textAlign: 'center',
        position: 'relative',
      }}>
        {/* Animated background circles */}
        {[...Array(3)].map((_, i) => (
          <Box key={i} sx={{
            position: 'absolute',
            width: [400, 600, 800][i],
            height: [400, 600, 800][i],
            borderRadius: '50%',
            border: `1px solid rgba(0,230,118,${[0.08, 0.05, 0.03][i]})`,
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }} />
        ))}

        <Chip
          label="🌱 Nature-Friendly Commuting Platform"
          color="primary"
          variant="outlined"
          sx={{ mb: 3, fontSize: '0.85rem', px: 1 }}
        />

        <Typography variant="h1" sx={{
          fontSize: { xs: '2.5rem', md: '4rem', lg: '5rem' },
          fontWeight: 800,
          background: 'linear-gradient(135deg, #F1F5F9 0%, #00E676 50%, #00BCD4 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1.1, mb: 3,
        }}>
          Commute Together,{'\n'}
          <Box component="span" sx={{ display: 'block' }}>Save the Planet</Box>
        </Typography>

        <Typography variant="h6" sx={{
          color: '#94A3B8', maxWidth: 600, mx: 'auto', mb: 5,
          fontWeight: 400, lineHeight: 1.7,
        }}>
          Create and join daily carpools between Vellore and Chennai. Reduce traffic, cut costs, and help the environment.
        </Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mb: 4 }}>
          <Button
            variant="contained" color="primary" size="large"
            endIcon={<ArrowForward />}
            onClick={() => navigate('/signup')}
            sx={{ py: 1.5, px: 4, fontSize: '1rem' }}
          >
            Create a Free Carpool Group
          </Button>
          <Button
            variant="outlined" color="primary" size="large"
            onClick={() => navigate('/login')}
            sx={{ py: 1.5, px: 4, fontSize: '1rem' }}
          >
            Sign In
          </Button>
        </Stack>

        {/* Trust indicators */}
        <Stack direction="row" spacing={3} justifyContent="center" flexWrap="wrap">
          {['No credit card required', 'Free forever', 'Privacy-first'].map((text) => (
            <Box key={text} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CheckCircle sx={{ fontSize: 16, color: '#00E676' }} />
              <Typography variant="caption" sx={{ color: '#94A3B8' }}>{text}</Typography>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* Stats */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={3}>
          {STATS.map((stat) => (
            <Grid item xs={6} md={3} key={stat.label}>
              <Box sx={{
                textAlign: 'center', p: 3, borderRadius: 3,
                background: 'rgba(0,230,118,0.05)',
                border: '1px solid rgba(0,230,118,0.1)',
              }}>
                <Typography variant="h3" sx={{
                  fontWeight: 800,
                  background: 'linear-gradient(135deg, #00E676, #00BCD4)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" sx={{ color: '#94A3B8' }}>{stat.label}</Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Features */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" textAlign="center" sx={{ mb: 1, fontWeight: 700 }}>
          Everything You Need
        </Typography>
        <Typography variant="body1" textAlign="center" sx={{ color: '#94A3B8', mb: 6 }}>
          Built for communities, designed for sustainability
        </Typography>

        <Grid container spacing={3}>
          {FEATURES.map((f) => (
            <Grid item xs={12} sm={6} md={4} key={f.title}>
              <Card sx={{ height: '100%', p: 0.5 }}>
                <CardContent>
                  <Box sx={{
                    width: 56, height: 56, borderRadius: 2, mb: 2,
                    background: 'rgba(0,230,118,0.1)',
                    border: '1px solid rgba(0,230,118,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#00E676',
                  }}>
                    {f.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>{f.title}</Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8', lineHeight: 1.7 }}>{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA */}
      <Box sx={{
        py: 10, textAlign: 'center',
        background: 'radial-gradient(ellipse 60% 80% at 50% 50%, rgba(0,230,118,0.08) 0%, transparent 70%)',
      }}>
        <Typography variant="h3" fontWeight={700} sx={{ mb: 2 }}>
          Ready to Share the Ride?
        </Typography>
        <Typography variant="body1" sx={{ color: '#94A3B8', mb: 4 }}>
          Join thousands of commuters making their daily journeys more sustainable.
        </Typography>
        <Button
          variant="contained" color="primary" size="large"
          endIcon={<ArrowForward />}
          onClick={() => navigate('/signup')}
          sx={{ py: 1.5, px: 5, fontSize: '1rem' }}
        >
          Join the Vellore–Chennai Carpool Network
        </Button>
      </Box>

      {/* Footer */}
      <Box sx={{ py: 4, borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
        <Typography variant="caption" sx={{ color: '#475569' }}>
          © 2026 Neighbourhood Carpool Coordination Platform · Connecting Vellore and Chennai daily · 🌱 Green commuting
        </Typography>
      </Box>
    </Box>
  );
}
