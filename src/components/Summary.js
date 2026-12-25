import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = "https://zerodha-backend-4i65.onrender.com";
const fmt = (n) =>
  Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Summary = () => {
  const [user, setUser] = useState("");
  const [funds, setFunds] = useState(0);
  const [holdings, setHoldings] = useState([]);
  const [prices, setPrices] = useState({});

  useEffect(() => {
    axios.post(`${API}/`, {}).then(({ data }) => setUser(data.user || ""));
  }, []);

  const load = useCallback(async () => {
    try {
      const [f, h] = await Promise.all([
        axios.get(`${API}/funds`),
        axios.get(`${API}/allholding`),
      ]);
      setFunds(f.data.available);
      setHoldings(h.data);
    } catch (e) {
      console.error("Summary error:", e.message);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("portfolio-updated", load);
    return () => window.removeEventListener("portfolio-updated", load);
  }, [load]);

  useEffect(() => {
    const poll = () =>
      axios.get(`${API}/prices`).then((r) => setPrices(r.data)).catch(() => {});
    poll();
    const id = setInterval(poll, 3000);
    return () => clearInterval(id);
  }, []);

  const invested = holdings.reduce((a, s) => a + s.avg * s.qty, 0);
  const current = holdings.reduce((a, s) => a + (prices[s.name] ?? s.price) * s.qty, 0);
  const pnl = current - invested;
  const pct = invested ? (pnl / invested) * 100 : 0;
  const cls = pnl >= 0 ? "profit" : "loss";

  return (
    <>
      <div className="username">
        <h6>Hi, {user || "User"}!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span><p>Equity</p></span>
        <div className="data">
          <div className="first">
            <h3>{fmt(funds)}</h3>
            <p>Margin available</p>
          </div>
          <hr />
          <div className="second">
            <p>Margins used <span>{fmt(invested)}</span></p>
            <p>Total (cash + invested) <span>{fmt(funds + invested)}</span></p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span><p>Holdings ({holdings.length})</p></span>
        <div className="data">
          <div className="first">
            <h3 className={cls}>
              {fmt(pnl)} <small>{pct.toFixed(2)}%</small>
            </h3>
            <p>P&L</p>
          </div>
          <hr />
          <div className="second">
            <p>Current Value <span>{fmt(current)}</span></p>
            <p>Investment <span>{fmt(invested)}</span></p>
          </div>
        </div>
        <hr className="divider" />
      </div>
    </>
  );
};

export default Summary;