import React from "react";

/** Fixed teaching inputs only: no market feed, account state or order actions. */
const purchases = [{ contribution: 100, price: 10 }, { contribution: 100, price: 5 }];
const observations = (() => {
  let contributed = 0;
  let units = 0;
  return purchases.map(({ contribution, price }) => {
    const bought = contribution / price;
    contributed += contribution;
    units += bought;
    return { contribution, price, bought, contributed, units, average: contributed / units, value: units * price, gain: units * price - contributed };
  });
})();
const number = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });
const money = (value: number) => `${value < 0 ? "−" : ""}$${number(Math.abs(value))}`;
const x = [80, 240];
const y = (value: number) => 150 - value / 12 * 125;
const blue = "#2563eb";
const orange = "#c2410c";

/** The same original figure and table render in initial HTML and the wiki UI. */
export function DcaWorkedExample() {
  const rows = [
    ["Unit price", ...observations.map(p => money(p.price))],
    ["Contribution", ...observations.map(p => money(p.contribution))],
    ["Units bought", ...observations.map(p => number(p.bought))],
    ["Total units", ...observations.map(p => number(p.units))],
    ["Total contributed", ...observations.map(p => money(p.contributed))],
    ["Average unit cost", ...observations.map(p => money(p.average))],
    ["Holding value", ...observations.map(p => money(p.value))],
    ["Gain / loss", ...observations.map(p => money(p.gain))],
  ];
  return (
    <figure id="dca-example" tabIndex={-1} data-dca-worked-example="fictional-two-purchases" style={{ scrollMarginTop: 96, margin: "24px 0", padding: 12, border: "1px solid #64748b", borderRadius: 12, maxWidth: "100%", boxSizing: "border-box" }}>
      <figcaption id="dca-example-caption" style={{ fontWeight: 700, marginBottom: 12 }}>A fictional DCA chart: price and average unit cost</figcaption>
      <p style={{ fontSize: 14 }}>Two scheduled $100 purchases, with supplied prices of $10 and $5. No fees. Both lines start at $10.</p>
      <svg role="img" aria-labelledby="dca-chart-title dca-chart-description" viewBox="0 0 320 210" width="320" height="210" style={{ width: "100%", maxWidth: 440, height: "auto", display: "block", color: "inherit", fontFamily: "inherit", fontSize: 14 }}>
        <title id="dca-chart-title">Fictional DCA unit price versus cumulative average unit cost</title>
        <desc id="dca-chart-description">After purchase one, both are $10 per unit. After purchase two, the supplied unit price is $5 and the cumulative average unit cost is about $6.67. The table gives the same inputs and arithmetic.</desc>
        <text x="48" y="16" fill="currentColor">$ / unit</text>
        {[0, 5, 10].map(tick => <g key={tick}>
          <line x1="48" x2="270" y1={y(tick)} y2={y(tick)} stroke="currentColor" opacity="0.25" />
          <text x="38" y={y(tick) + 5} textAnchor="end" fill="currentColor">${tick}</text>
        </g>)}
        <line x1="48" x2="48" y1="25" y2="150" stroke="currentColor" />
        <line x1="48" x2="270" y1="150" y2="150" stroke="currentColor" />
        <polyline points={observations.map((p, i) => `${x[i]},${y(p.price)}`).join(" ")} fill="none" stroke={blue} strokeWidth="3" />
        <polyline points={observations.map((p, i) => `${x[i]},${y(p.average)}`).join(" ")} fill="none" stroke={orange} strokeWidth="3" strokeDasharray="6 4" />
        {observations.map((p, i) => <g key={i}>
          <rect x={x[i] - 5} y={y(p.average) - 5} width="10" height="10" fill="none" stroke={orange} strokeWidth="2" />
          <circle cx={x[i]} cy={y(p.price)} r="4" fill={blue} />
          <text x={x[i]} y="175" textAnchor="middle" fill="currentColor">{i + 1}</text>
        </g>)}
        <text x="80" y={y(10) - 12} textAnchor="middle" fill="currentColor">$10</text>
        <text x="254" y={y(observations[1].average) - 8} fill="currentColor">$6.67</text>
        <text x="254" y={y(5) + 18} fill="currentColor">$5</text>
        <text x="160" y="201" textAnchor="middle" fill="currentColor">Scheduled purchase</text>
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", fontSize: 14, marginBottom: 12 }}>
        <span><span aria-hidden="true" style={{ display: "inline-block", width: 22, borderTop: `3px solid ${blue}`, marginRight: 6, verticalAlign: "middle" }} />Unit price (solid)</span>
        <span><span aria-hidden="true" style={{ display: "inline-block", width: 22, borderTop: `3px dashed ${orange}`, marginRight: 6, verticalAlign: "middle" }} />Average unit cost (dashed)</span>
      </div>
      <table aria-describedby="dca-rounding-note" style={{ width: "100%", tableLayout: "fixed", borderCollapse: "collapse", fontSize: 14 }}>
        <caption style={{ textAlign: "left", fontWeight: 600, marginBottom: 8 }}>After each fictional purchase, before fees</caption>
        <colgroup><col style={{ width: "48%" }} /><col style={{ width: "26%" }} /><col style={{ width: "26%" }} /></colgroup>
        <thead><tr>{["Metric", "Buy 1", "Buy 2"].map(label => <th key={label} scope="col" style={{ textAlign: "left", padding: "8px 4px", borderBottom: "1px solid #64748b", overflowWrap: "anywhere" }}>{label}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...values]) => <tr key={label}>
          <th scope="row" style={{ textAlign: "left", fontWeight: 500, padding: "8px 4px", borderBottom: "1px solid #64748b", overflowWrap: "anywhere" }}>{label}</th>
          {values.map((value, i) => <td key={i} style={{ padding: "8px 4px", borderBottom: "1px solid #64748b", whiteSpace: "nowrap", fontSize: 13 }}>{value}</td>)}
        </tr>)}</tbody>
      </table>
      <p id="dca-rounding-note" style={{ fontSize: 14 }}>Average cost is rounded to two decimal places: $200 ÷ 30 ≈ $6.67. At the supplied final $5 price, 30 units are worth $150: a $50 loss against $200 contributed. A lower average cost is not a gain.</p>
      <p style={{ fontSize: 14 }}>Lines connect only the two supplied observations; intermediate prices are not provided. This is an original, fictional arithmetic illustration, not a historical chart, backtest or forecast.</p>
    </figure>
  );
}
