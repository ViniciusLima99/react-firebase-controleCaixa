import { onValue, push, ref, remove, set } from "firebase/database";
import { db, modoDemo } from "../firebase";

const CHAVE_DEMO = "controle-caixa-demo";
const COLECAO = { entrada: "sales", saida: "costs" };

function comIds(snapshotValor) {
  return Object.entries(snapshotValor ?? {}).map(([id, item]) => ({ id, ...item }));
}

function dadosDeExemplo() {
  const hoje = new Date();
  const produtos = [["Corte de cabelo", 45], ["Barba", 30], ["Corte + barba", 70], ["Pomada", 38]];
  const despesas = [["Aluguel", 1200, "Fixo"], ["Energia", 210, "Fixo"], ["Produtos", 340, "Estoque"]];
  const sales = {};
  const costs = {};
  let n = 0;

  for (let m = 5; m >= 0; m--) {
    const base = new Date(hoje.getFullYear(), hoje.getMonth() - m, 1);
    const dias = m === 0 ? hoje.getDate() : new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= dias; d++) {
      const vendasNoDia = (d * 7 + m * 3) % 5 + 2;
      for (let i = 0; i < vendasNoDia; i++) {
        const [product, price] = produtos[(d + i + m) % produtos.length];
        sales[`s${n++}`] = { product, price, date: new Date(base.getFullYear(), base.getMonth(), d, 9 + i).toISOString(), type: "sale" };
      }
    }
    despesas.forEach(([description, amount, type], i) => {
      if (m === 0 && hoje.getDate() < 5 + i) return;
      costs[`c${n++}`] = { description, amount: amount + m * 15, date: new Date(base.getFullYear(), base.getMonth(), 5 + i, 10).toISOString(), type };
    });
  }
  return { sales, costs };
}

const demo = {
  ler() {
    const salvo = localStorage.getItem(CHAVE_DEMO);
    if (salvo) return JSON.parse(salvo);
    const inicial = dadosDeExemplo();
    localStorage.setItem(CHAVE_DEMO, JSON.stringify(inicial));
    return inicial;
  },
  gravar(dados) {
    localStorage.setItem(CHAVE_DEMO, JSON.stringify(dados));
    window.dispatchEvent(new Event(CHAVE_DEMO));
  },
};

export function observarTransacoes(callback, aoFalhar = () => {}) {
  if (modoDemo) {
    const emitir = () => {
      const { sales, costs } = demo.ler();
      callback({ vendas: comIds(sales), custos: comIds(costs) });
    };
    emitir();
    window.addEventListener(CHAVE_DEMO, emitir);
    return () => window.removeEventListener(CHAVE_DEMO, emitir);
  }

  let vendas = null;
  let custos = null;
  const emitir = () => vendas && custos && callback({ vendas, custos });
  const pararVendas = onValue(ref(db, "sales"), (s) => { vendas = comIds(s.val()); emitir(); }, aoFalhar);
  const pararCustos = onValue(ref(db, "costs"), (s) => { custos = comIds(s.val()); emitir(); }, aoFalhar);
  return () => {
    pararVendas();
    pararCustos();
  };
}

export async function registrar(tipo, dados) {
  const registro =
    tipo === "entrada"
      ? { product: dados.descricao, price: dados.valor, date: dados.data.toISOString(), type: "sale" }
      : { description: dados.descricao, amount: dados.valor, date: dados.data.toISOString(), type: dados.categoria || "cost" };

  if (modoDemo) {
    const atual = demo.ler();
    atual[COLECAO[tipo]][`d${Date.now()}`] = registro;
    demo.gravar(atual);
    return;
  }
  await set(push(ref(db, COLECAO[tipo])), registro);
}

export async function excluir(tipo, id) {
  if (modoDemo) {
    const atual = demo.ler();
    delete atual[COLECAO[tipo]][id];
    demo.gravar(atual);
    return;
  }
  await remove(ref(db, `${COLECAO[tipo]}/${id}`));
}
