import { useMemo, useState } from "react";
import GraficoMensal from "../components/GraficoMensal";
import { useTransacoes } from "../data/useTransacoes";
import {
  deInputData,
  formatarData,
  formatarMoeda,
  noPeriodo,
  paraInputData,
  porMes,
  resumo,
} from "../lib/finance";

function inicioDoMes() {
  const hoje = new Date();
  return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
}

function Indicador({ titulo, valor, detalhe, tom }) {
  return (
    <div className={`cartao indicador ${tom ?? ""}`}>
      <span className="indicador-titulo">{titulo}</span>
      <strong className="indicador-valor">{valor}</strong>
      {detalhe && <span className="indicador-detalhe">{detalhe}</span>}
    </div>
  );
}

function Painel() {
  const { transacoes, carregando, erro } = useTransacoes();
  const [inicio, setInicio] = useState(inicioDoMes);
  const [fim, setFim] = useState(() => new Date());
  const [ano, setAno] = useState(() => new Date().getFullYear());

  const periodo = useMemo(() => resumo(noPeriodo(transacoes, inicio, fim)), [transacoes, inicio, fim]);
  const anual = useMemo(
    () => resumo(transacoes.filter((t) => t.data.getFullYear() === ano)),
    [transacoes, ano]
  );
  const meses = useMemo(() => porMes(transacoes, ano), [transacoes, ano]);
  const anos = useMemo(() => {
    const lista = new Set(transacoes.map((t) => t.data.getFullYear()));
    lista.add(new Date().getFullYear());
    return [...lista].sort((a, b) => b - a);
  }, [transacoes]);

  if (carregando) return <p className="carregando">Carregando...</p>;

  return (
    <div className="pagina">
      <div className="cabecalho">
        <div>
          <h1>Painel</h1>
          <p className="subtitulo">
            {formatarData(inicio)} a {formatarData(fim)}
          </p>
        </div>
        <div className="filtros">
          <label>
            De
            <input
              type="date"
              value={paraInputData(inicio)}
              max={paraInputData(fim)}
              onChange={(e) => e.target.value && setInicio(deInputData(e.target.value))}
            />
          </label>
          <label>
            Até
            <input
              type="date"
              value={paraInputData(fim)}
              min={paraInputData(inicio)}
              onChange={(e) => e.target.value && setFim(deInputData(e.target.value))}
            />
          </label>
        </div>
      </div>

      {erro && <p className="alerta erro">{erro}</p>}

      <section className="indicadores">
        <Indicador titulo="Receitas" valor={formatarMoeda(periodo.receitas)} tom="positivo" />
        <Indicador titulo="Despesas" valor={formatarMoeda(periodo.despesas)} tom="negativo" />
        <Indicador
          titulo={periodo.lucro >= 0 ? "Lucro" : "Prejuízo"}
          valor={formatarMoeda(periodo.lucro)}
          tom={periodo.lucro >= 0 ? "positivo" : "negativo"}
        />
        <Indicador titulo="Margem" valor={`${periodo.margem.toFixed(1).replace(".", ",")}%`} detalhe="lucro sobre receitas" />
      </section>

      <section className="cartao">
        <div className="cartao-topo">
          <div>
            <h2>Receitas, despesas e lucro por mês</h2>
            <p className="subtitulo">
              Resultado em {ano}: <strong>{formatarMoeda(anual.lucro)}</strong>
            </p>
          </div>
          <select value={ano} onChange={(e) => setAno(Number(e.target.value))} aria-label="Ano do gráfico">
            {anos.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <GraficoMensal meses={meses} />
      </section>
    </div>
  );
}

export default Painel;
