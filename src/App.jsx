import { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Stack,
  Paper,
  CircularProgress,
  Alert,
  AlertTitle,
  Grid
} from '@mui/material';

const API_URL = 'http://localhost:3000/api/stats';

function App() {
  const [stats, setStats] = useState({
    blockNumber: null,
    gasPrice: {},
    ethPrice: null
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('A resposta da rede não foi OK');
        const data = await response.json();
        setStats(data);
        setError(null);
      } catch (err) {
        setError("Falha ao carregar dados. Verifique o servidor.");
      } finally {
        if (loading) setLoading(false);
      }
    };

    fetchStats();
    const intervalId = setInterval(fetchStats, 15000);
    return () => clearInterval(intervalId);
  }, [loading]);

  const StatCard = ({ title, children }) => (
    <Paper elevation={3} sx={{ p: 3, textAlign: 'center', width: '100%' }}>
      <Typography variant="overline" color="text.secondary">{title}</Typography>
      {children}
    </Paper>
  );

  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 4, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ color: '#90caf9' }}>Painel Vital Ethereum</Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>Dados da blockchain em tempo real</Typography>
        <Box sx={{ mt: 4, width: '100%' }}>
          {error && <Alert severity="error"><AlertTitle>Erro</AlertTitle>{error}</Alert>}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}><CircularProgress /></Box>
          ) : (
            <Stack spacing={3}>
              <StatCard title="Bloco Atual"><Typography variant="h4" sx={{ color: '#a5d6a7' }}>#{stats.blockNumber}</Typography></StatCard>
              <StatCard title="Preço ETH/USD"><Typography variant="h4" sx={{ color: '#ce93d8' }}>${stats.ethPrice}</Typography></StatCard>
              <StatCard title="Taxa de Gás (Gwei)">
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={4}><Typography variant="h6" sx={{ color: '#ef9a9a' }}>{stats.gasPrice.fast}</Typography><Typography variant="caption">Rápido</Typography></Grid>
                  <Grid item xs={4}><Typography variant="h6" sx={{ color: '#ffcc80' }}>{stats.gasPrice.average}</Typography><Typography variant="caption">Médio</Typography></Grid>
                  <Grid item xs={4}><Typography variant="h6" sx={{ color: '#a5d6a7' }}>{stats.gasPrice.slow}</Typography><Typography variant="caption">Lento</Typography></Grid>
                </Grid>
              </StatCard>
            </Stack>
          )}
        </Box>
      </Box>
    </Container>
  );
}

export default App;