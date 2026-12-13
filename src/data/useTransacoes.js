import { useEffect, useState } from "react";
import { normalizar } from "../lib/finance";
import { observarTransacoes } from "./store";

export function useTransacoes() {
  const [estado, setEstado] = useState({ transacoes: [], carregando: true, erro: "" });

  useEffect(() => {
    const falhou = (err) =>
      setEstado({ transacoes: [], carregando: false, erro: `Não foi possível carregar os dados: ${err.message}` });

    return observarTransacoes(
      ({ vendas, custos }) => setEstado({ transacoes: normalizar(vendas, custos), carregando: false, erro: "" }),
      falhou
    );
  }, []);

  return estado;
}
