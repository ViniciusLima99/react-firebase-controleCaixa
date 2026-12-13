import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../data/authContext";

function Login() {
  const { usuario, entrar } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={location.state?.de ?? "/"} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await entrar(email, senha);
    } catch (err) {
      setErro(err.message);
      setEnviando(false);
    }
  };

  return (
    <div className="login">
      <form className="cartao login-cartao" onSubmit={handleSubmit}>
        <h1>Entrar</h1>
        <p className="subtitulo">Acesse o controle de caixa da sua empresa.</p>

        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label htmlFor="senha">Senha</label>
        <input
          id="senha"
          type="password"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />

        {erro && <p className="alerta erro">{erro}</p>}

        <button type="submit" className="botao" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}

export default Login;
