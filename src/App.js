import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import Home from "./components/Home";

const BACKEND = "https://zerodha-backend-4i65.onrender.com";
const LOGIN_URL = "https://zerodha-frontend-lovat.vercel.app/login";

function App() {
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState("");

  useEffect(() => {
    axios
      .post(`${BACKEND}/`, {})
      .then(({ data }) => {
        if (data.status) {
          setUsername(data.user);
          setChecking(false);
        } else {
          window.location.href = LOGIN_URL;
        }
      })
      .catch(() => {
        window.location.href = LOGIN_URL;
      });
  }, []);

  if (checking) return <p style={{ padding: 40 }}>Loading...</p>;

  return <Home username={username} />;
}

export default App;