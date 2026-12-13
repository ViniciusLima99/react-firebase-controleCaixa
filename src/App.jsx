import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import RotaPrivada from "./components/RotaPrivada";
import { AuthProvider } from "./data/auth";
import Historico from "./pages/Historico";
import Lancamentos from "./pages/Lancamentos";
import Login from "./pages/Login";
import Painel from "./pages/Painel";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<RotaPrivada><Painel /></RotaPrivada>} />
            <Route path="/lancamentos" element={<RotaPrivada><Lancamentos /></RotaPrivada>} />
            <Route path="/historico" element={<RotaPrivada><Historico /></RotaPrivada>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
