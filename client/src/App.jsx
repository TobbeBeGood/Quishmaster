// src/App.jsx
import React, { useState, useEffect } from "react";
import api from "./api";
import RoundEditor from "./RoundEditor";

export default function App() {
  const [rounds, setRounds] = useState([]);
  const [selectedRound, setSelectedRound] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    fetchRounds();
  }, []);

  async function fetchRounds() {
    try {
      const res = await api.get("/rounds");
      setRounds(res.data);
    } catch (err) {
      console.error("Error fetching rounds:", err);
    }
  }

  async function addRound() {
    if (!newTitle.trim()) return;
    try {
      const res = await api.post("/rounds", { title: newTitle });
      setRounds([...rounds, res.data]);
      setNewTitle("");
    } catch (err) {
      console.error("Error adding round:", err);
    }
  }

  async function deleteRound(id) {
    if (!window.confirm("Delete this round?")) return;
    try {
      await api.delete(`/rounds/${id}`);
      setRounds(rounds.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Error deleting round:", err);
    }
  }

  if (selectedRound) {
    return (
      <RoundEditor
        round={selectedRound}
        onBack={() => {
          setSelectedRound(null);
          fetchRounds();
        }}
      />
    );
  }

  return (
    <div style={container}>
      <div style={glassBox}>
        <h1 style={title}>🎯 Quiz Rounds</h1>

        <div style={addSection}>
          <input
            type="text"
            placeholder="Enter new round title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={input}
          />
          <button onClick={addRound} style={addBtn}>
            ➕ Add Round
          </button>
        </div>

        <div style={list}>
          {rounds.length === 0 ? (
            <p style={{ textAlign: "center", color: "#ccc" }}>No rounds yet.</p>
          ) : (
            rounds.map((round) => (
              <div key={round.id} style={card}>
                <span style={{ fontSize: "1.1rem", fontWeight: "500" }}>
                  {round.title || `Round ${round.id}`}
                </span>
                <div style={actions}>
                  <button
                    onClick={() => setSelectedRound(round)}
                    style={editBtn}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() =>
                      window.open(`/player.html?round=${round.id}`, "_blank")
                    }
                    style={playBtn}
                  >
                    ▶️ Player View
                  </button>
                  <button
                    onClick={() => deleteRound(round.id)}
                    style={deleteBtn}
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

/* ====== STYLES ====== */
const container = {
  minHeight: "100vh",
  background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontFamily: "'SF Pro Display', 'Inter', sans-serif",
  padding: "2rem",
  color: "white",
};

const glassBox = {
  background: "rgba(255,255,255,0.1)",
  backdropFilter: "blur(15px)",
  borderRadius: "20px",
  padding: "2rem",
  width: "90%",
  maxWidth: "700px",
  boxShadow: "0 4px 30px rgba(0,0,0,0.3)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
};

const title = {
  fontSize: "2.2rem",
  fontWeight: "600",
  textAlign: "center",
  marginBottom: "1.5rem",
};

const addSection = {
  display: "flex",
  gap: "0.8rem",
  marginBottom: "1.5rem",
  width: "100%",
  justifyContent: "center",
};

const input = {
  flex: 1,
  padding: "0.8rem",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.2)",
  background: "rgba(255,255,255,0.15)",
  color: "white",
  fontSize: "1rem",
};

const addBtn = {
  background: "linear-gradient(135deg,#34c759,#2eb94d)",
  border: "none",
  borderRadius: "10px",
  padding: "0.8rem 1.2rem",
  fontWeight: "bold",
  color: "#fff",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const list = {
  display: "flex",
  flexDirection: "column",
  gap: "1rem",
  width: "100%",
};

const card = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  background: "rgba(255,255,255,0.15)",
  borderRadius: "12px",
  padding: "1rem",
  boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
};

const actions = {
  display: "flex",
  gap: "0.5rem",
};

const btnBase = {
  border: "none",
  borderRadius: "10px",
  padding: "0.6rem 1rem",
  fontWeight: "bold",
  color: "#fff",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const editBtn = { ...btnBase, background: "linear-gradient(135deg,#007aff,#0056d2)" };
const playBtn = { ...btnBase, background: "linear-gradient(135deg,#5ac8fa,#007aff)" };
const deleteBtn = { ...btnBase, background: "linear-gradient(135deg,#ff3b30,#c1271b)" };
