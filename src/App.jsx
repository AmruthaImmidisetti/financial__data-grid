import { useEffect, useState } from "react";
import VirtualGrid from "./VirtualGrid";

function App() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/transactions.json")
      .then(res => res.json())
      .then(setData);
  }, []);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#111",
        color: "white"
      }}
    >
      {/* ONLY HEADING */}
      <div
        style={{
          padding: "10px 20px",
          borderBottom: "1px solid #333"
        }}
      >
        <h2 style={{ margin: 0 }}>
          Financial Data Grid
        </h2>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        {data.length > 0 && <VirtualGrid data={data} />}
      </div>
    </div>
  );
}

export default App;