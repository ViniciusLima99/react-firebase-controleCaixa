import { useMemo, useState } from "react";
import { excluir } from "../data/store";
import { useTransacoes } from "../data/useTransacoes";
import { deInputData, formatarData, formatarMoeda, noPeriodo, resumo } from "../lib/finance";

const POR_PAGINA = 20;

function Historico() {
  const { transacoes, carregando, erro } = useTransacoes();
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState("todos");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [pagina, setPagina] = useState(1);
  const [falha, setFalha] = useState("");

  const filtradas = useMemo(() => {
    let lista = transacoes;
    if (tipo !== "todos") lista = lista.filter((t) => t.tipo === tipo);
    if (de || ate) {
      lista = noPeriodo(lista, de ? deInputData(de) : new Date(1970, 0, 1), ate ? deInputData(ate) : new Date(2999, 0, 1));
    }
    const termo = busca.trim().toLowerCase();
    if (termo) {
      lista = lista.filter((t) => `${t.descricao} ${t.categoria ?? ""}`.toLowerCase().includes(termo));
    }
    return lista;
  }, [transacoes, tipo, de, ate, busca]);

  const totais = resumo(filtradas);
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const atual = Math.min(pagina, paginas);
  const visiveis = filtradas.slice((atual - 1) * POR_PAGINA, atual * POR_PAGINA);

  const mudarFiltro = (setter) => (e) => {
    setter(e.target.value);
    setPagina(1);
  };

  const handleExcluir = async (t) => {
    if (!window.confirm(`Excluir "${t.descricao}" de ${formatarMoeda(t.valor)}?`)) return;
    try {
      setFalha("");
      await excluir(t.tipo, t.id);
    } catch (err) {
      setFalha(`Não foi possível excluir: ${err.message}`);
    }
  };

  if (carregando) return <p className="carregando">Carregando...</p>;

  return (
    <div className="pagina">
      <div className="cabecalho">
        <div>
          <h1>Histórico</h1>
          <p className="subtitulo">
            {filtradas.length} lançamentos · entradas {formatarMoeda(totais.receitas)} · saídas {formatarMoeda(totais.despesas)}
          </p>
        </div>
      </div>

      {(erro || falha) && <p className="alerta erro">{erro || falha}</p>}

      <div className="cartao filtros filtros-historico">
        <input type="search" placeholder="Buscar descrição ou categoria" value={busca} onChange={mudarFiltro(setBusca)} />
        <select value={tipo} onChange={mudarFiltro(setTipo)} aria-label="Tipo">
          <option value="todos">Entradas e saídas</option>
          <option value="entrada">Só entradas</option>
          <option value="saida">Só saídas</option>
        </select>
        <label>
          De
          <input type="date" value={de} onChange={mudarFiltro(setDe)} />
        </label>
        <label>
          Até
          <input type="date" value={ate} onChange={mudarFiltro(setAte)} />
        </label>
      </div>

      <section className="cartao sem-espaco">
        {visiveis.length === 0 ? (
          <p className="vazio">Nenhum lançamento encontrado.</p>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Data</th>
                <th>Descrição</th>
                <th>Tipo</th>
                <th className="direita">Valor</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {visiveis.map((t) => (
                <tr key={`${t.tipo}-${t.id}`}>
                  <td>{formatarData(t.data)}</td>
                  <td>
                    {t.descricao}
                    {t.categoria && <span className="etiqueta">{t.categoria}</span>}
                  </td>
                  <td>{t.tipo === "entrada" ? "Entrada" : "Saída"}</td>
                  <td className={`direita ${t.tipo === "entrada" ? "positivo" : "negativo"}`}>
                    {t.tipo === "entrada" ? "+" : "-"} {formatarMoeda(t.valor)}
                  </td>
                  <td className="direita">
                    <button type="button" className="botao-link perigo" onClick={() => handleExcluir(t)}>
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {paginas > 1 && (
        <div className="paginacao">
          <button type="button" className="botao-secundario" disabled={atual === 1} onClick={() => setPagina(atual - 1)}>
            Anterior
          </button>
          <span>
            Página {atual} de {paginas}
          </span>
          <button type="button" className="botao-secundario" disabled={atual === paginas} onClick={() => setPagina(atual + 1)}>
            Próxima
          </button>
        </div>
      )}
    </div>
  );
}

export default Historico;
