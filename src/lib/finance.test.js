import { describe, expect, test } from "vitest";
import { noPeriodo, normalizar, paraData, paraNumero, porMes, resumo } from "./finance";

describe("paraNumero", () => {
  test("aceita número, texto com ponto e texto com vírgula", () => {
    expect(paraNumero(10.5)).toBe(10.5);
    expect(paraNumero("10.5")).toBe(10.5);
    expect(paraNumero("1.234,56")).toBe(1234.56);
    expect(paraNumero("R$ 20,00")).toBe(20);
  });

  test("valor inválido vira zero", () => {
    expect(paraNumero("abc")).toBe(0);
    expect(paraNumero(undefined)).toBe(0);
  });
});

describe("paraData", () => {
  test("lê o formato antigo dd/mm/aaaa, hh:mm:ss", () => {
    const d = paraData("05/03/2025, 14:30:00");
    expect([d.getDate(), d.getMonth(), d.getFullYear(), d.getHours()]).toEqual([5, 2, 2025, 14]);
  });

  test("lê ISO", () => {
    expect(paraData("2025-03-05T10:00:00.000Z")).toBeInstanceOf(Date);
  });

  test("texto inválido vira null", () => {
    expect(paraData("ontem")).toBeNull();
  });
});

const vendas = [
  { id: "1", product: "Café", price: "10", date: "01/03/2025, 08:00:00" },
  { id: "2", product: "Bolo", price: 25.5, date: "31/03/2025, 22:00:00" },
  { id: "3", product: "Suco", price: "8", date: "01/04/2025, 09:00:00" },
];
const custos = [{ id: "4", description: "Aluguel", amount: "20", date: "15/03/2025, 10:00:00" }];

describe("noPeriodo", () => {
  test("inclui o primeiro e o último dia do período", () => {
    const t = normalizar(vendas, custos);
    const marco = noPeriodo(t, new Date(2025, 2, 1), new Date(2025, 2, 31));
    expect(marco.map((x) => x.id).sort()).toEqual(["1", "2", "4"]);
  });
});

describe("resumo", () => {
  test("soma valores salvos como texto sem concatenar", () => {
    const r = resumo(normalizar(vendas.slice(0, 2), custos));
    expect(r.receitas).toBe(35.5);
    expect(r.despesas).toBe(20);
    expect(r.lucro).toBe(15.5);
    expect(r.margem).toBeCloseTo(43.66, 2);
  });

  test("margem é zero sem receitas", () => {
    expect(resumo(normalizar([], custos)).margem).toBe(0);
  });
});

describe("porMes", () => {
  test("agrupa por mês do ano escolhido", () => {
    const meses = porMes(normalizar(vendas, custos), 2025);
    expect(meses[2]).toMatchObject({ receitas: 35.5, despesas: 20, lucro: 15.5 });
    expect(meses[3].receitas).toBe(8);
    expect(meses).toHaveLength(12);
  });
});
