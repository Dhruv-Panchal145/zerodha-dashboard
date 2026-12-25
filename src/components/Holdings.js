import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { DoughnutChart } from "./DoughnoutChart";
import { VerticalGraph } from "./VerticalGraph";

const API = "https://zerodha-backend-4i65.onrender.com";

const COLORS = [
  "#387ed1", "#ff5722", "#4caf50", "#ffb300", "#9c27b0", "#00bcd4",
  "#e91e63", "#8bc34a", "#795548", "#607d8b", "#f44336", "#3f51b5",
  "#009688", "#cddc39", "#ff9800", "#673ab7",
];

const Holdings = () => {
  const [holdings, setHoldings] = useState([]);
  const [prices, setPrices] = useState({});

  const loadHoldings = useCallback(
    () => axios.get(`${API}/allholding`).then((r) => setHoldings(r.data)),
    []
  );

  useEffect(() => {
    loadHoldings();
    window.addEventListener("portfolio-updated", loadHoldings);
    return () => window.removeEventListener("portfolio-updated", loadHoldings);
  }, [loadHoldings]);

  useEffect(() => {
    const load = () =>
      axios
        .get(`${API}/prices`)
        .then((r) => {
          console.log("prices:", r.data);
          setPrices(r.data);
        })
        .catch((e) => console.error("PRICES ERROR:", e.message));
    load();
    const id = setInterval(load, 3000);
    return () => clearInterval(id);
  }, []);

  const rows = holdings.map((s) => {
    const ltp = prices[s.name] ?? s.price;
    const inv = s.avg * s.qty;
    const cur = ltp * s.qty;
    return { ...s, ltp, inv, cur, pnl: cur - inv, pct: inv ? ((cur - inv) / inv) * 100 : 0 };
  });

  const totalInv = rows.reduce((a, r) => a + r.inv, 0);
  const totalCur = rows.reduce((a, r) => a + r.cur, 0);
  const totalPnl = totalCur - totalInv;

  
  const pie = {
  labels: rows.map((r) => r.name),
  datasets: [
    {
      data: rows.map((r) => +r.cur.toFixed(2)),
      backgroundColor: rows.map((_, i) => COLORS[i % COLORS.length]),
      borderWidth: 1,
    },
  ],
};

const barData = {
  labels: rows.map((r) => r.name),
  datasets: [
    {
      label: "LTP",
      data: rows.map((r) => r.ltp),
      backgroundColor: "rgba(255, 99, 132, 0.5)",
    },
  ],
};

  return (
    <>
      <h3 className="title">Holdings ({rows.length})</h3>
      <div className="order-table">
        <table>
          <thead>
            <tr><th>Instrument</th><th>Qty.</th><th>Avg. cost</th><th>LTP</th><th>Cur. val</th><th>P&L</th><th>Net chg.</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td>{r.name}</td>
                <td>{r.qty}</td>
                <td>{r.avg.toFixed(2)}</td>
                <td>{r.ltp.toFixed(2)}</td>
                <td>{r.cur.toFixed(2)}</td>
                <td className={r.pnl >= 0 ? "profit" : "loss"}>{r.pnl.toFixed(2)}</td>
                <td className={r.pnl >= 0 ? "profit" : "loss"}>{r.pct.toFixed(2)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row">
        <div className="col"><h5>{totalInv.toFixed(2)}</h5><p>Total investment</p></div>
        <div className="col"><h5>{totalCur.toFixed(2)}</h5><p>Current value</p></div>
        <div className="col">
          <h5>{totalPnl.toFixed(2)} ({totalInv ? ((totalPnl / totalInv) * 100).toFixed(2) : 0}%)</h5>
          <p>P&L</p>
        </div>
      </div>

     <div style={{ display: "flex", gap: "40px", flexWrap: "wrap", marginTop: "30px" }}>
  <div style={{ flex: 1, minWidth: "300px" }}>
    <VerticalGraph data={barData} />
  </div>
  <div style={{ flex: 1, minWidth: "300px", maxWidth: "400px" }}>
    <DoughnutChart data={pie} />
  </div>
</div>
    </>
  );
};

export default Holdings;