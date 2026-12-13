import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../data/authContext";
import { modoDemo } from "../firebase";

function Navbar() {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();

  const handleSair = async () => {
    await sair();
    navigate("/login");
  };

  return (
    <header className="topo">
      <div className="topo-conteudo">
        <span className="marca">
          <span className="marca-icone">$</span> Controle de Caixa
        </span>
        {usuario && (
          <nav className="menu">
            <NavLink to="/" end>Painel</NavLink>
            <NavLink to="/lancamentos">Lançamentos</NavLink>
            <NavLink to="/historico">Histórico</NavLink>
            {!modoDemo && (
              <button type="button" className="botao-link" onClick={handleSair}>
                Sair
              </button>
            )}
          </nav>
        )}
      </div>
      {modoDemo && (
        <div className="faixa-demo">
          Modo demonstração: dados de exemplo salvos só neste navegador. Configure o Firebase no <code>.env</code> para usar de verdade.
        </div>
      )}
    </header>
  );
}

export default Navbar;
