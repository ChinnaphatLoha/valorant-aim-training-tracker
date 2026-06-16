'use client';

import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/src/lib/auth/context';

const navigationItems = [
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Training Log', href: '/training-log' },
  { label: 'Analytics', href: '/analytics' },
  { label: 'Checklist', href: '/checklist' },
  { label: 'Reflections', href: '/reflections' },
  { label: 'Profile', href: '/profile' },
];

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await fetch('/api/auth/sign-out', { method: 'POST' });
    logout();
    window.location.href = '/';
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        background:
          'linear-gradient(180deg, rgba(255,70,85,0.06) 0%, rgba(11,12,16,0) 240px), #0b0c10',
      }}
    >
      <AppBar
        position="fixed"
        sx={{
          background: 'rgba(16, 17, 22, 0.9)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: 'none',
          backdropFilter: 'blur(18px)',
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, md: 70 }, px: { xs: 2, md: 3 }, gap: 2 }}>
          <Box
            component={NextLink}
            href="/dashboard"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              color: 'inherit',
              textDecoration: 'none',
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                display: 'grid',
                placeItems: 'center',
                color: '#ffffff',
                fontWeight: 900,
                background:
                  'linear-gradient(135deg, #ff4655 0%, #c83442 56%, #242832 56%, #242832 100%)',
                boxShadow: '0 10px 26px rgba(255, 70, 85, 0.2)',
              }}
            >
              VT
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography sx={{ color: 'text.primary', fontSize: '0.92rem', fontWeight: 900 }}>
                Aim Training
              </Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: '0.72rem', lineHeight: 1.1 }}>
                Practice OS
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, alignItems: 'center' }}>
            {navigationItems.map((item) => (
              <Button
                key={item.href}
                component={NextLink}
                href={item.href}
                variant="text"
                sx={{
                  color:
                    pathname === item.href || pathname.startsWith(`${item.href}/`)
                      ? 'text.primary'
                      : 'text.secondary',
                  px: 1.25,
                  minHeight: 36,
                  borderRadius: 1.25,
                  backgroundColor:
                    pathname === item.href || pathname.startsWith(`${item.href}/`)
                      ? 'rgba(255, 70, 85, 0.13)'
                      : 'transparent',
                  '&:hover': {
                    color: 'text.primary',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          <Button
            onClick={handleLogout}
            startIcon={<LogoutIcon />}
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              color: 'text.secondary',
              minHeight: 36,
              ml: 0.5,
              '&:hover': {
                color: 'text.primary',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
              },
            }}
          >
            Logout
          </Button>

          <IconButton
            aria-label="Open navigation"
            onClick={() => setMobileMenuOpen(true)}
            sx={{
              display: { xs: 'inline-flex', md: 'none' },
              color: 'text.primary',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 1.5,
            }}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' } }}
        PaperProps={{
          sx: {
            width: 300,
            p: 2,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1.5,
              display: 'grid',
              placeItems: 'center',
              color: '#ffffff',
              fontWeight: 900,
              background: 'linear-gradient(135deg, #ff4655 0%, #c83442 100%)',
            }}
          >
            VT
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ color: 'text.primary', fontSize: '0.92rem', fontWeight: 900 }}>
              Aim Training
            </Typography>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.72rem', lineHeight: 1.1 }}>
              Practice OS
            </Typography>
          </Box>
          <IconButton
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
            sx={{ color: 'text.secondary' }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <Box sx={{ pt: 1 }}>
          <List disablePadding>
            {navigationItems.map((item) => (
              <ListItem key={item.href} disablePadding>
                <ListItemButton
                  component={NextLink}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  selected={pathname === item.href || pathname.startsWith(`${item.href}/`)}
                  sx={{
                    borderRadius: 1.5,
                    mb: 0.5,
                    '&.Mui-selected': {
                      color: 'text.primary',
                      backgroundColor: 'rgba(255, 70, 85, 0.13)',
                    },
                    '&.Mui-selected:hover, &:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    },
                  }}
                >
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider sx={{ my: 1 }} />
          <List disablePadding>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout} sx={{ borderRadius: 1.5 }}>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>

      <Box sx={{ flexGrow: 1, width: '100%', pt: { xs: 8.5, md: 9 }, pb: { xs: 4, md: 6 } }}>
        <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 4 } }}>
          {children}
        </Container>
      </Box>
    </Box>
  );
}
