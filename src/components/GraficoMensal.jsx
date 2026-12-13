import { Chart } from "react-google-charts";
import { formatarMoeda } from "../lib/finance";

function GraficoMensal({ meses }) {
  const temDados = meses.some((m) => m.receitas || m.despesas);

  if (!temDados) {
    return <p className="vazio">Nenhum lançamento neste ano.</p>;
  }

  const dados = [
    ["Mês", "Receitas", { role: "tooltip" }, "Despesas", { role: "tooltip" }, "Lucro", { role: "tooltip" }],
    ...meses.map((m) => [
      m.nome,
      m.receitas,
      `${m.nome}: receitas ${formatarMoeda(m.receitas)}`,
      m.despesas,
      `${m.nome}: despesas ${formatarMoeda(m.despesas)}`,
      m.lucro,
      `${m.nome}: lucro ${formatarMoeda(m.lucro)}`,
    ]),
  ];

  return (
    <Chart
      chartType="ColumnChart"
      width="100%"
      height="320px"
      data={dados}
      options={{
        legend: { position: "top", alignment: "end" },
        colors: ["#2f9e6b", "#d9534f", "#3b6fd8"],
        chartArea: { left: 70, right: 16, top: 40, bottom: 40 },
        vAxis: { format: "short", gridlines: { color: "#eef0f3" }, baselineColor: "#c9ced6" },
        bar: { groupWidth: "70%" },
        fontName: "Inter, Segoe UI, sans-serif",
      }}
    />
  );
}

export default GraficoMensal;
