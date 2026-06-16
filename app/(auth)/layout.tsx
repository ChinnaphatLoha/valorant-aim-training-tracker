import { Box } from '@mui/material';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, sm: 3 },
        py: { xs: 5, sm: 7 },
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#0b0c10',
        backgroundImage: `
          linear-gradient(135deg, rgba(255, 70, 85, 0.14) 0%, rgba(11, 12, 16, 0) 32%),
          linear-gradient(180deg, #101116 0%, #0b0c10 52%, #0e0f13 100%),
          repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 88px)
        `,
      }}
    >
      {children}
    </Box>
  );
}
