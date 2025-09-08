import { useState, useEffect, useMemo } from "react";
import {
  ThemeProvider,
  createTheme,
  Container,
  Box,
  Typography,
  Stack,
  Paper,
  CircularProgress,
  Alert,
  AlertTitle,
  Grid,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Link,
  CssBaseline,
} from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
function App() {
  const [chain, setChain] = useState("ethereum");
  const [stats, setStats] = useState({
    blockNumber: null,
    timestamp: null,
    transactionCount: 0,
    gasPrice: {},
    ethPrice: null,
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState("dark");
  const [isFlashing, setIsFlashing] = useState(false);

  const toggleColorMode = () =>
    setMode((prev) => (prev === "light" ? "dark" : "light"));
  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      const API_URL = `${API_BASE_URL}/api/stats/${chain}`;
      try {
        const response = await fetch(API_URL);
        if (!response.ok)
          throw new Error(`A resposta da rede para ${chain} não foi OK`);
        const data = await response.json();
        setStats(data);
        setError(null);
      } catch (err) {
        setError(
          `Falha ao carregar dados para a rede ${chain}. Verifique o servidor.`
        );
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, [chain]);

  useEffect(() => {
    const updateData = async () => {
      const API_URL = `${API_BASE_URL}/api/stats/${chain}`;
      try {
        const response = await fetch(API_URL);
        if (!response.ok) return;
        const data = await response.json();
        setStats(data);
        setIsFlashing(true);
        setTimeout(() => setIsFlashing(false), 700);
      } catch (err) {
        console.error("Falha na atualização de fundo:", err);
      }
    };
    const intervalId = setInterval(updateData, 15000);
    return () => clearInterval(intervalId);
  }, [chain]);

  const handleChainChange = (event) => setChain(event.target.value);
  const getCoinSymbol = () => (chain === "ethereum" ? "ETH" : "MATIC");

  const StatCard = ({ title, children, isFlashing }) => (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        textAlign: "center",
        width: "100%",
        transition: "background-color 0.3s ease-in-out",
        backgroundColor: isFlashing
          ? "rgba(144, 202, 249, 0.1)"
          : "background.paper",
      }}
    >
      <Typography variant="overline" color="text.secondary">
        {title}
      </Typography>
      {children}
    </Paper>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="sm">
        <Box
          sx={{
            my: 4,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            position: "relative",
            margin: "0",
          }}
        >
          <Box sx={{ position: "absolute", top: 16, right: 16 }}>
            <Tooltip
              title={
                mode === "dark"
                  ? "Mudar para modo claro"
                  : "Mudar para modo escuro"
              }
            >
              <IconButton onClick={toggleColorMode} color="inherit">
                {mode === "dark" ? "Light mode: " : "Dark mode: "}
                {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
              </IconButton>
            </Tooltip>
          </Box>

          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{
              color: "primary.main",
              textAlign: "center",
              marginTop: "-5rem",
            }}
          >
            Painel Vital da Blockchain
          </Typography>

          <FormControl sx={{ my: 2, minWidth: 200 }}>
            <InputLabel>Rede</InputLabel>
            <Select value={chain} label="Rede" onChange={handleChainChange}>
              <MenuItem value="ethereum">Ethereum</MenuItem>
              <MenuItem value="polygon">Polygon</MenuItem>
            </Select>
          </FormControl>

          <Box sx={{ mt: 2, width: "100%" }}>
            {error && (
              <Alert severity="error">
                <AlertTitle>Erro</AlertTitle>
                {error}
              </Alert>
            )}
            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", my: 5 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Stack spacing={3}>
                <StatCard title="Bloco Atual" isFlashing={isFlashing}>
                  <Typography variant="h4" sx={{ color: "success.main" }}>
                    #
                    {stats.blockNumber
                      ? parseInt(stats.blockNumber).toLocaleString("pt-BR")
                      : "..."}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stats.transactionCount.toLocaleString("pt-BR")} transações
                    neste bloco
                  </Typography>
                </StatCard>
                <StatCard
                  title={`Preço ${getCoinSymbol()}/USD`}
                  isFlashing={isFlashing}
                >
                  <Typography variant="h4" sx={{ color: "secondary.main" }}>
                    ${stats.ethPrice}
                  </Typography>
                </StatCard>
                <StatCard title="Taxa de Gás (Gwei)" isFlashing={isFlashing}>
                  <Grid container spacing={6} sx={{ justifyContent: "center" }}>
                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                      <Typography variant="h6" sx={{ color: "error.main" }}>
                        {stats.gasPrice.fast}
                      </Typography>
                      <Typography variant="caption">Rápido</Typography>
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                      <Typography variant="h6" sx={{ color: "warning.main" }}>
                        {stats.gasPrice.average}
                      </Typography>
                      <Typography variant="caption">Médio</Typography>
                    </Grid>
                    <Grid item xs={4} sx={{ textAlign: "center" }}>
                      <Typography variant="h6" sx={{ color: "success.main" }}>
                        {stats.gasPrice.slow}
                      </Typography>
                      <Typography variant="caption">Lento</Typography>
                    </Grid>
                  </Grid>
                </StatCard>
              </Stack>
            )}
          </Box>

          {/* --- RODAPÉ --- */}
          <Box
            sx={{
              position: "absolute",
              bottom: 16,
              textAlign: "center",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Desenvolvido por Danilo Nascimento
            </Typography>
            <Link
              href="https://www.linkedin.com/in/danilonas"
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                mt: 0.5,
                color: "text.secondary",
                textDecoration: "none",
                "&:hover": {
                  color: "primary.main",
                  textDecoration: "underline",
                },
              }}
            >
              <LinkedInIcon sx={{ mr: 0.5, fontSize: "1rem" }} />
              LinkedIn
            </Link>
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
