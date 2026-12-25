import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API = "https://zerodha-backend-4i65.onrender.com";
const fmt = (n) =>
  Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Funds = () => {
  const [available, setAvailable] = useState(0);
  const [invested, setInvested] = useState(0);

  const load = useCallback(async () => {
    try {
      const [f, h] = await Promise.all([
        axios.get(`${API}/funds`),
        axios.get(`${API}/allholding`),
      ]);
      setAvailable(f.data.available);
      setInvested(h.data.reduce((a, s) => a + s.avg * s.qty, 0));
    } catch (e) {
      console.error("Funds error:", e.message);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("portfolio-updated", load);
    return () => window.removeEventListener("portfolio-updated", load);
  }, [load]);

  return (
    <>
      <div className="funds">
        <p>Instant, zero-cost fund transfers with UPI</p>
        <Link className="btn btn-green">Add funds</Link>
        <Link className="btn btn-blue">Withdraw</Link>
      </div>

      <div className="row">
        <div className="col">
          <span><p>Equity</p></span>
          <div className="table">
            <div className="data">
              <p>Available cash</p>
              <p className="imp colored">{fmt(available)}</p>
            </div>
            <div className="data">
              <p>Invested (holdings)</p>
              <p className="imp">{fmt(invested)}</p>
            </div>
            <hr />
            <div className="data">
              <p>Total (cash + invested)</p>
              <p>{fmt(available + invested)}</p>
            </div>
          </div>
        </div>

        <div className="col">
          <div className="commodity">
            <p>You don't have a commodity account</p>
            <Link className="btn btn-blue">Open account</Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Funds;