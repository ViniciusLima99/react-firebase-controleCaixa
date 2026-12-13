import { useState } from "react";
import { registrar } from "../data/store";
import { useTransacoes } from "../data/useTransacoes";
import { deInputData, formatarData, formatarMoeda, paraInputData, paraNumero } from "../lib/finance";

const CATEGORIAS = ["Fixo", "Estoque", "Pessoal", "Impostos", "Outros"];

function FormLancamento({ tipo, titulo, rotuloDescricao, onSalvo }) {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [data, setData] = useState(() => paraInputData(new Date()));
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const numero = paraNumero(valor);
    if (!descricao.trim()) return setErro("Informe a descrição.");
    if (numero <= 0) return setErro("O valor precisa ser maior que zero.");

    const agora = new Date();
    const dia = deInputData(data);
    dia.setHours(agora.getHours(), agora.getMinutes(), agora.getSeconds());

    setErro("");
    setSalvando(true);
    try {
      await registrar(tipo, { descricao: descricao.trim(), valor: numero, data: dia, categoria });
      onSalvo(`${tipo === "entrada" ? "Venda" : "Despesa"} de ${formatarMoeda(numero)} registrada.`);
      setDescricao("");
      setValor("");
    } catch (err) {
      setErro(`Não foi possível salvar: ${err.message}`);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form className={`cartao lancamento ${tipo}`} onSubmit={handleSubmit}>
      <h2>{titulo}</h2>

      <label htmlFor={`${tipo}-descricao`}>{rotuloDescricao}</label>
      <input id={`${tipo}-descricao`} value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={120} />

      <div className="linha">
        <div>
          <label htmlFor={`${tipo}-valor`}>Valor (R$)</label>
          <input
            id={`${tipo}-valor`}
            inputMode="decimal"
            placeholder="0,00"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor={`${tipo}-data`}>Data</label>
          <input id={`${tipo}-data`} type="date" value={data} onChange={(e) => setData(e.target.value)} required />
        </div>
      </div>

      {tipo === "saida" && (
        <>
          <label htmlFor="saida-categoria">Categoria</label>
          <select id="saida-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            {CATEGORIAS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </>
      )}

      {erro && <p className="alerta erro">{erro}</p>}

      <button type="submit" className="botao" disabled={salvando}>
        {salvando ? "Salvando..." : tipo === "entrada" ? "Registrar venda" : "Registrar despesa"}
      </button>
    </form>
  );
}

function Lancamentos() {
  const { transacoes } = useTransacoes();
  const [aviso, setAviso] = useState("");

  return (
    <div className="pagina">
      <div className="cabecalho">
        <div>
          <h1>Lançamentos</h1>
          <p className="subtitulo">Registre as entradas e saídas do caixa.</p>
        </div>
      </div>

      {aviso && <p className="alerta sucesso">{aviso}</p>}

      <div className="grade-dupla">
        <FormLancamento tipo="entrada" titulo="Entrada de caixa" rotuloDescricao="Produto ou serviço" onSalvo={setAviso} />
        <FormLancamento tipo="saida" titulo="Saída de caixa" rotuloDescricao="Descrição da despesa" onSalvo={setAviso} />
      </div>

      <section className="cartao">
        <h2>Últimos lançamentos</h2>
        {transacoes.length === 0 ? (
          <p className="vazio">Nenhum lançamento ainda.</p>
        ) : (
          <ul className="lista-simples">
            {transacoes.slice(0, 6).map((t) => (
              <li key={`${t.tipo}-${t.id}`}>
                <span>{formatarData(t.data)}</span>
                <span className="descricao">{t.descricao}</span>
                <strong className={t.tipo === "entrada" ? "positivo" : "negativo"}>
                  {t.tipo === "entrada" ? "+" : "-"} {formatarMoeda(t.valor)}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Lancamentos;
