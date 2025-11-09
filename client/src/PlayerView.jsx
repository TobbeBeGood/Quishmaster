// src/PlayerView.jsx
import { useState, useEffect } from "react";
import api from "./api";

const FullscreenOverlay = ({ src, type, onClose }) => (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      width: "100vw",
      height: "100vh",
      backgroundColor: "rgba(0,0,0,0.9)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
    }}
    onClick={onClose}
  >
    {type === "video" ? (
      <iframe
        src={src.includes("youtube") ? src.replace("watch?v=", "embed/") : src}
        style={{ width: "90%", height: "90%", borderRadius: "16px", border: "none" }}
        title="Video"
        allowFullScreen
      />
    ) : (
      <img src={src} alt="Media" style={{ maxWidth: "90%", maxHeight: "90%", borderRadius: "16px" }} />
    )}
  </div>
);

const PlayerView = ({ roundId }) => {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [fullscreenMedia, setFullscreenMedia] = useState(null);

  useEffect(() => {
    fetchQuestions();
  }, [roundId]);

  const fetchQuestions = async () => {
    try {
      const res = await api.get(`/questions/${roundId}`);
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const resetView = () => {
    setShowQuestion(false);
    setShowMedia(false);
    setShowAnswer(false);
  };

  const nextQuestion = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
    resetView();
  };

  const prevQuestion = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
    resetView();
  };

  if (questions.length === 0) {
    return (
      <div style={center}>
        <h2>No questions in this round yet.</h2>
        <button style={button} onClick={() => window.close()}>⬅ Close</button>
      </div>
    );
  }

  const question = questions[currentIndex];
  const hasMedia = !!question.media_url;

  return (
    <div style={container}>
      <h1 style={title}>
        Round {roundId} – Question {currentIndex + 1}/{questions.length}
      </h1>

      {showQuestion && (
        <div style={card}>
          <p style={text}>{question.text}</p>
          <button style={smallButton} onClick={() => setShowQuestion(false)}>Hide Question</button>
        </div>
      )}
      {!showQuestion && <button style={smallButton} onClick={() => setShowQuestion(true)}>Show Question</button>}

      {hasMedia && (
        <div style={{ margin: "1rem 0" }}>
          {showMedia ? (
            <>
              {question.media_url.includes("youtube") ? (
                <iframe
                  src={question.media_url.replace("watch?v=", "embed/")}
                  title="Video"
                  frameBorder="0"
                  style={{ width: "100%", height: "400px", borderRadius: "16px", cursor: "pointer" }}
                  onClick={() => setFullscreenMedia({ src: question.media_url, type: "video" })}
                />
              ) : (
                <img
                  src={question.media_url}
                  alt="Media"
                  style={{ width: "100%", maxHeight: "400px", objectFit: "contain", borderRadius: "16px", cursor: "pointer" }}
                  onClick={() => setFullscreenMedia({ src: question.media_url, type: "image" })}
                />
              )}
              <br />
              <button style={smallButton} onClick={() => setShowMedia(false)}>Hide Media</button>
            </>
          ) : (
            <button style={smallButton} onClick={() => setShowMedia(true)}>Show Media</button>
          )}
        </div>
      )}

      {showAnswer && (
        <div style={card}>
          <p style={answer}>Answer: {question.answer}</p>
          {question.additional_info && <p style={info}>{question.additional_info}</p>}
          <button style={smallButton} onClick={() => setShowAnswer(false)}>Hide Answer</button>
        </div>
      )}
      {!showAnswer && <button style={smallButton} onClick={() => setShowAnswer(true)}>Show Answer</button>}

      <div style={nav}>
        <button style={button} onClick={prevQuestion}>⬅ Previous</button>
        <button style={button} onClick={nextQuestion}>Next ➡</button>
        <button style={button} onClick={() => window.close()}>Exit Player View</button>
      </div>

      {fullscreenMedia && (
        <FullscreenOverlay
          src={fullscreenMedia.src}
          type={fullscreenMedia.type}
          onClose={() => setFullscreenMedia(null)}
        />
      )}
    </div>
  );
};

// --- Styles ---
const container = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "flex-start",
  minHeight: "100vh",
  padding: "2rem",
  background: "linear-gradient(to bottom, #fafafa, #e9ebee)",
  fontFamily: "'SF Pro Display', sans-serif",
  color: "#111",
};

const title = { fontSize: "2.2rem", marginBottom: "1.5rem" };
const card = { background: "rgba(255,255,255,0.9)", borderRadius: "16px", padding: "1.5rem", maxWidth: "800px", width: "90%", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", margin: "1rem 0" };
const text = { fontSize: "1.6rem" };
const answer = { fontSize: "1.5rem", color: "#007AFF" };
const info = { fontSize: "1.2rem", color: "#FF9500" };
const button = { padding: "0.8rem 1.4rem", fontSize: "1.1rem", borderRadius: "12px", background: "#007AFF", color: "#fff", border: "none", cursor: "pointer", margin: "0.3rem" };
const smallButton = { ...button, background: "#34C759", fontSize: "1rem", padding: "0.6rem 1.2rem" };
const nav = { display: "flex", justifyContent: "center", flexWrap: "wrap", marginTop: "2rem" };
const center = { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh" };

export default PlayerView;
