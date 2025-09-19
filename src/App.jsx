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
  Link,
  CssBaseline,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import {
  createWeb3Modal,
  useWeb3Modal,
  useWeb3ModalAccount,
} from "@web3modal/ethers5/react";

// --- 1. CONFIGURAÇÃO DO WALLETCONNECT ---
const projectId = "f0fe13ae3832478401ed0314b0915289";
const mainnet = {
  chainId: 1,
  name: "Ethereum",
  currency: "ETH",
  explorerUrl: "https://etherscan.io",
  rpcUrl: "https://cloudflare-eth.com",
};
const polygon = {
  chainId: 137,
  name: "Polygon",
  currency: "MATIC",
  explorerUrl: "https://polygonscan.com",
  rpcUrl: "https://polygon-rpc.com/",
};
const metadata = {
  name: "Painel Vital da Blockchain",
  description: "Um painel para analisar dados da blockchain em tempo real.",
  url: "https://painel-vital-blockchain.vercel.app/",
  icons: ["https://i.imgur.com/q2bB273.png"],
};

createWeb3Modal({
  ethersConfig: { metadata, defaultChainId: 1 },
  chains: [mainnet, polygon],
  projectId,
  enableAnalytics: true,
});

// --- COMPONENTE PRINCIPAL DO APP ---
function App() {
  const { open } = useWeb3Modal();
  const { address, chainId, isConnected } = useWeb3ModalAccount();

  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [mode, setMode] = useState("dark");
  const [tokenData, setTokenData] = useState({ found: [], searched: [] });
  const [balancesLoading, setBalancesLoading] = useState(false);

  const theme = useMemo(() => createTheme({ palette: { mode } }), [mode]);

  useEffect(() => {
    const fetchData = async () => {
      if (!isConnected || !address) return;

      setLoading(true);
      setBalancesLoading(true);
      setError(null);

      const chainName = chainId === 1 ? "ethereum" : "polygon";
      const API_BASE_URL =
        import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
      console.log("API_BASE_URL", API_BASE_URL);
      // Busca dos stats da rede
      const STATS_API_URL = `${API_BASE_URL}/api/stats/${chainName}`;
      try {
        const response = await fetch(STATS_API_URL);
        if (!response.ok) throw new Error("A resposta da rede não foi OK");
        const data = await response.json();
        setStats(data);
        setIsFlashing(true);
        setTimeout(() => setIsFlashing(false), 700);
      } catch (err) {
        setError("Falha ao carregar dados da rede. Verifique o servidor.");
      } finally {
        setLoading(false);
      }

      // Busca dos saldos de tokens
      const BALANCES_API_URL = `${API_BASE_URL}/api/balances/${chainName}/${address}`;
      try {
        const response = await fetch(BALANCES_API_URL);
        if (!response.ok) throw new Error("Falha ao buscar balanços");
        const data = await response.json();
        setTokenData(data);
      } catch (err) {
        console.error("Erro ao buscar balanços:", err);
        setTokenData({ found: [], searched: [] });
      } finally {
        setBalancesLoading(false);
      }
    };

    fetchData();
  }, [isConnected, address, chainId]);

  const toggleColorMode = () =>
    setMode((prev) => (prev === "light" ? "dark" : "light"));
  const getCoinSymbol = () => (chainId === 1 ? "ETH" : "MATIC");

  const StatCard = ({ title, children }) => (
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
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            py: 4,
          }}
        >
          {/* Cabeçalho */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h4"
              component="h1"
              color="primary.main"
              sx={{ fontWeight: "bold" }}
            >
              Painel Web3
            </Typography>
            <Box>
              <Tooltip
                title={
                  mode === "dark"
                    ? "Mudar para modo claro"
                    : "Mudar para modo escuro"
                }
              >
                <IconButton onClick={toggleColorMode} color="inherit">
                  {mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
                </IconButton>
              </Tooltip>
              <Button variant="contained" onClick={() => open()} sx={{ ml: 2 }}>
                {isConnected
                  ? `${address.slice(0, 6)}...${address.slice(-4)}`
                  : "Conectar Carteira"}
              </Button>
            </Box>
          </Box>

          {/* Conteúdo Principal */}
          <Box
            sx={{
              width: "100%",
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
            }}
          >
            {!isConnected ? (
              <Box sx={{ textAlign: "center", my: 10 }}>
                <Typography variant="h5" gutterBottom>
                  Bem-vindo ao Painel Vital!
                </Typography>
                <Typography color="text.secondary">
                  Por favor, conecte sua carteira para ver os dados da
                  blockchain em tempo real.
                </Typography>
              </Box>
            ) : (
              <>
                <FormControl sx={{ my: 2, minWidth: 220, alignSelf: "center" }}>
                  <InputLabel>Rede Conectada</InputLabel>
                  <Select
                    value={chainId === 1 ? "ethereum" : "polygon"}
                    label="Rede Conectada"
                    disabled
                  >
                    <MenuItem value="ethereum">Ethereum</MenuItem>
                    <MenuItem value="polygon">Polygon</MenuItem>
                  </Select>
                </FormControl>

                <Box sx={{ mt: 2, width: "100%" }}>
                  {loading && (
                    <Box
                      sx={{ display: "flex", justifyContent: "center", my: 5 }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                  {error && <Alert severity="error">{error}</Alert>}
                  {stats && !loading && (
                    <Stack spacing={3}>
                      <StatCard title="Bloco Atual">
                        <Typography variant="h4" sx={{ color: "success.main" }}>
                          #
                          {stats.blockNumber
                            ? parseInt(stats.blockNumber).toLocaleString(
                                "pt-BR"
                              )
                            : "..."}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {stats.transactionCount.toLocaleString("pt-BR")}{" "}
                          transações neste bloco
                        </Typography>
                      </StatCard>
                      <StatCard title={`Preço ${getCoinSymbol()}/USD`}>
                        <Typography
                          variant="h4"
                          sx={{ color: "secondary.main" }}
                        >
                          ${stats.ethPrice}
                        </Typography>
                      </StatCard>
                      <StatCard title="Taxa de Gás (Gwei)">
                        <Grid
                          container
                          spacing={6}
                          sx={{ justifyContent: "center" }}
                        >
                          <Grid item xs={4} sx={{ textAlign: "center" }}>
                            <Typography
                              variant="h6"
                              sx={{ color: "error.main" }}
                            >
                              {stats.gasPrice.fast}
                            </Typography>
                            <Typography variant="caption">Rápido</Typography>
                          </Grid>
                          <Grid item xs={4} sx={{ textAlign: "center" }}>
                            <Typography
                              variant="h6"
                              sx={{ color: "warning.main" }}
                            >
                              {stats.gasPrice.average}
                            </Typography>
                            <Typography variant="caption">Médio</Typography>
                          </Grid>
                          <Grid item xs={4} sx={{ textAlign: "center" }}>
                            <Typography
                              variant="h6"
                              sx={{ color: "success.main" }}
                            >
                              {stats.gasPrice.slow}
                            </Typography>
                            <Typography variant="caption">Lento</Typography>
                          </Grid>
                        </Grid>
                      </StatCard>

                      {/* --- SEÇÃO DE TOKENS ATUALIZADA --- */}
                      <Box sx={{ pt: 2 }}>
                        <Typography variant="h5" gutterBottom align="center">
                          Saldos de Tokens
                        </Typography>
                        {balancesLoading ? (
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              my: 2,
                            }}
                          >
                            <CircularProgress size={30} />
                          </Box>
                        ) : (
                          <TableContainer component={Paper} elevation={3}>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>Token</TableCell>
                                  <TableCell align="right">Saldo</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {tokenData.searched.length > 0 ? (
                                  tokenData.searched.map((symbol) => {
                                    // Procura o token na lista de 'found'
                                    const foundToken = tokenData.found.find(
                                      (t) => t.symbol === symbol
                                    );
                                    // Se encontrou, usa o saldo dele, senão, o saldo é 0.00
                                    const balance = foundToken
                                      ? parseFloat(
                                          foundToken.balance
                                        ).toLocaleString("pt-BR", {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 6,
                                        })
                                      : "0.00";

                                    return (
                                      <TableRow key={symbol}>
                                        <TableCell component="th" scope="row">
                                          <b>{symbol}</b>
                                        </TableCell>
                                        <TableCell align="right">
                                          {balance}
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })
                                ) : (
                                  <TableRow>
                                    <TableCell colSpan={2} align="center">
                                      Aguardando conexão...
                                    </TableCell>
                                  </TableRow>
                                )}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        )}
                      </Box>
                    </Stack>
                  )}
                </Box>
              </>
            )}
          </Box>

          {/* Rodapé */}
          <Box sx={{ pt: 4, textAlign: "center" }}>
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
                textDecoration: "none",
              }}
            >
              <LinkedInIcon sx={{ mr: 0.5, fontSize: "1rem" }} /> LinkedIn
            </Link>
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  );
}

export default App;
