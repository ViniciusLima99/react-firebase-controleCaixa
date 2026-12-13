const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

export function paraNumero(valor) {
  if (typeof valor === "number") return Number.isFinite(valor) ? valor : 0;
  if (typeof valor !== "string") return 0;
  const limpo = valor.trim().replace(/\s|R\$/g, "");
  const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  const n = Number(normalizado);
  return Number.isFinite(n) ? n : 0;
}

export function paraData(valor) {
  if (valor instanceof Date) return valor;
  if (typeof valor === "number") return new Date(valor);
  if (typeof valor !== "string") return null;

  const br = valor.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,?\s*(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (br) {
    const [, d, m, a, h = 0, min = 0, s = 0] = br;
    return new Date(Number(a), Number(m) - 1, Number(d), Number(h), Number(min), Number(s));
  }

  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
}

export function normalizar(vendas = [], custos = []) {
  const entradas = vendas.map((v) => ({
    id: v.id,
    tipo: "entrada",
    descricao: v.product ?? "",
    valor: paraNumero(v.price),
    data: paraData(v.date),
  }));
  const saidas = custos.map((c) => ({
    id: c.id,
    tipo: "saida",
    descricao: c.description ?? "",
    categoria: c.type && c.type !== "cost" ? c.type : "",
    valor: paraNumero(c.amount),
    data: paraData(c.date),
  }));
  return [...entradas, ...saidas]
    .filter((t) => t.data)
    .sort((a, b) => b.data - a.data);
}

export function noPeriodo(transacoes, inicio, fim) {
  const de = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const ate = new Date(fim.getFullYear(), fim.getMonth(), fim.getDate() + 1);
  return transacoes.filter((t) => t.data >= de && t.data < ate);
}

export function resumo(transacoes) {
  const receitas = transacoes.filter((t) => t.tipo === "entrada").reduce((s, t) => s + t.valor, 0);
  const despesas = transacoes.filter((t) => t.tipo === "saida").reduce((s, t) => s + t.valor, 0);
  const lucro = receitas - despesas;
  return {
    receitas,
    despesas,
    lucro,
    margem: receitas > 0 ? (lucro / receitas) * 100 : 0,
  };
}

export function porMes(transacoes, ano) {
  const meses = MESES.map((nome) => ({ nome, receitas: 0, despesas: 0, lucro: 0 }));
  for (const t of transacoes) {
    if (t.data.getFullYear() !== ano) continue;
    const mes = meses[t.data.getMonth()];
    if (t.tipo === "entrada") mes.receitas += t.valor;
    else mes.despesas += t.valor;
  }
  for (const mes of meses) mes.lucro = mes.receitas - mes.despesas;
  return meses;
}

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarMoeda(valor) {
  return moeda.format(valor);
}

export function formatarData(data) {
  return data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function paraInputData(data) {
  const p = (n) => String(n).padStart(2, "0");
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}

export function deInputData(texto) {
  const [a, m, d] = texto.split("-").map(Number);
  return new Date(a, m - 1, d);
}
