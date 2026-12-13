import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../data/authContext";

function RotaPrivada({ children }) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) return <p className="carregando">Carregando...</p>;
  if (!usuario) return <Navigate to="/login" replace state={{ de: location.pathname }} />;
  return children;
}

export default RotaPrivada;
