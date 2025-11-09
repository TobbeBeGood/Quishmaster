// src/RoundEditor.jsx
import { useState, useEffect } from "react";
import api from "./api";

export default function RoundEditor({ round, onBack }) {
  const [questions, setQuestions] = useState([]);
  const [newQ, setNewQ] = useState({ text: "", answer: "", media_url: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (round?.id) fetchQuestions();
  }, [round]);

  async function fetchQuestions() {
    try {
      setLoading(true);
      const res = await api.get(`/questions/${round.id}`);
      setQuestions(res.data || []);
    } catch (err) {
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  }

  async function addQuestion(e) {
    e.preventDefault();
    if (!newQ.text.trim() || !newQ.answer.trim()) return;
    try {
      const res = await api.post("/questions", {
        round_id: round.id,
        text: newQ.text.trim(),
        answer: newQ.answer.trim(),
        media_url: newQ.media_url.trim() || null,
      });
      setQuestions([...questions, { id: res.data.id, ...newQ }]);
      setNewQ({ text: "", answer: "", media_url: "" });
    } catch (err) {
      console.error("Error adding question:", err);
    }
  }

  async function deleteQuestion(id) {
    if (!window.confirm("Delete this question?")) return;
    try {
      await api.delete(`/questions/${id}`);
      setQuestions(questions.filter((q) => q.id !== id));
    } catch (err) {
      console.error("Error deleting question:", err);
    }
  }

  async function saveEdit(id, updated) {
    try {
      await api.put(`/questions/${id}`, {
        text: updated.text,
        answer: updated.answer,
        media_url: updated.media_url,
      });
      setQuestions(
        questions.map((q) => (q.id === id ? { ...q, ...updated } : q))
      );
      setEditingId(null);
    } catch (err) {
      console.error("Error updating question:", err);
    }
  }

  const handleEditChange = (id, field, value) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id ? { ...q, [field]: value } : q
      )
    );
  };

  return (
    <div style={container}>
      <div style={glassBox}>
        <h2 style={title}>Editing: {round.title || `Round ${round.id}`}</h2>

        {/* === New Question Form === */}
        <form onSubmit={addQuestion} style={form}>
          <input
            type="text"
            placeholder="Question text"
            value={newQ.text}
            onChange={(e) => setNewQ({ ...newQ, text: e.target.value })}
            style={input}
          />
          <input
            type="text"
            placeholder="Answer"
            value={newQ.answer}
            onChange={(e) => setNewQ({ ...newQ, answer: e.target.value })}
            style={input}
          />
          <input
            type="text"
            placeholder="Media URL (optional)"
            value={newQ.media_url}
            onChange={(e) => setNewQ({ ...newQ, media_url: e.target.value })}
            style={input}
          />
          {newQ.media_url && (
            newQ.media_url.includes("youtube") ? (
              <iframe
                src={newQ.media_url}
                width="100%"
                height="220"
                style={preview}
                allowFullScreen
              />
            ) : (
              <img src={newQ.media_url} alt="preview" style={preview} />
            )
          )}
          <button type="submit" style={addBtn}>➕ Add Question</button>
        </form>

        {/* === Question List === */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#ccc" }}>Loading...</p>
        ) : questions.length === 0 ? (
          <p style={{ textAlign: "center", color: "#ccc" }}>No questions yet.</p>
        ) : (
          <div style={list}>
            {questions.map((q) => (
              <div key={q.id} style={card}>
                {editingId === q.id ? (
                  <>
                    <input
                      type="text"
                      value={q.text}
                      onChange={(e) =>
                        handleEditChange(q.id, "text", e.target.value)
                      }
                      style={input}
                    />
                    <input
                      type="text"
                      value={q.answer}
                      onChange={(e) =>
                        handleEditChange(q.id, "answer", e.target.value)
                      }
                      style={input}
                    />
                    <input
                      type="text"
                      value={q.media_url || ""}
                      onChange={(e) =>
                        handleEditChange(q.id, "media_url", e.target.value)
                      }
                      style={input}
                    />
                    {q.media_url && (
                      q.media_url.includes("youtube") ? (
                        <iframe
                          src={q.media_url}
                          width="100%"
                          height="200"
                          style={preview}
                          allowFullScreen
                        />
                      ) : (
                        <img
                          src={q.media_url}
                          alt="media"
                          style={preview}
                        />
                      )
                    )}
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        style={saveBtn}
                        onClick={() => saveEdit(q.id, q)}
                      >
                        💾 Save
                      </button>
                      <button
                        style={cancelBtn}
                        onClick={() => setEditingId(null)}
                      >
                        ✖ Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p><strong>Q:</strong> {q.text}</p>
                    <p><strong>A:</strong> {q.answer}</p>
                    {q.media_url && (
                      q.media_url.includes("youtube") ? (
                        <iframe
                          src={q.media_url}
                          width="100%"
                          height="200"
                          style={preview}
                          allowFullScreen
                        />
                      ) : (
                        <img
                          src={q.media_url}
                          alt="media"
                          style={preview}
                        />
                      )
                    )}
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        style={editBtn}
                        onClick={() => setEditingId(q.id)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        style={deleteBtn}
                        onClick={() => deleteQuestion(q.id)}
                      >
                        🗑 Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        <button style={backBtn} onClick={onBack}>
          ⬅ Back
        </button>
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
  maxWidth: "800px",
  boxShadow: "0 4px 30px rgba(0,0,0,0.3)",
};

const title = { textAlign: "center", fontSize: "2rem", marginBottom: "1.5rem" };
const form = { display: "flex", flexDirection: "column", gap: "0.8rem" };
const input = {
  padding: "0.8rem",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.2)",
  background: "rgba(255,255,255,0.15)",
  color: "white",
  fontSize: "1rem",
};
const preview = {
  marginTop: "0.5rem",
  maxWidth: "100%",
  borderRadius: "10px",
  border: "1px solid rgba(255,255,255,0.3)",
};
const addBtn = {
  marginTop: "0.5rem",
  background: "linear-gradient(135deg,#34c759,#2eb94d)",
  border: "none",
  borderRadius: "10px",
  padding: "0.7rem",
  fontWeight: "bold",
  color: "#fff",
  cursor: "pointer",
};
const editBtn = { ...addBtn, background: "linear-gradient(135deg,#007aff,#0056d2)" };
const saveBtn = { ...addBtn, background: "linear-gradient(135deg,#5ac8fa,#007aff)" };
const cancelBtn = { ...addBtn, background: "linear-gradient(135deg,#ffcc00,#ff9500)" };
const deleteBtn = { ...addBtn, background: "linear-gradient(135deg,#ff3b30,#c1271b)" };
const backBtn = {
  marginTop: "2rem",
  width: "100%",
  background: "rgba(255,255,255,0.1)",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: "10px",
  padding: "0.8rem",
  color: "white",
  cursor: "pointer",
  fontWeight: "bold",
};
const list = { display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.5rem" };
const card = {
  background: "rgba(255,255,255,0.15)",
  borderRadius: "12px",
  padding: "1rem",
  boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
};
