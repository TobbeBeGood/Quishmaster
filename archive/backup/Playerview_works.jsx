import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "./api";

const PlayerView = () => {
  const { roundId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showQuestion, setShowQuestion] = useState(false);
  const [showMedia, setShowMedia] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [background, setBackground] = useState("linear-gradient(to bottom, #1e1e2f, #3b3b5e)");
  const [fullscreenMedia, setFullscreenMedia] = useState(false);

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

  const nextQuestion = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
    resetView();
  };

  const prevQuestion = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
    resetView();
  };

  const resetView = () => {
    setShowQuestion(false);
    setShowMedia(false);
    setShowAnswer(false);
    setFullscreenMedia(false);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => console.log(err));
    } else {
      document.exitFullscreen();
    }
  };

  if (questions.length === 0) {
    return (
      <div style={centerStyle}>
        <div>
          <h2>No questions in this round yet.</h2>
          <button style={buttonStyle} onClick={() => navigate("/")}>⬅ Back</button>
        </div>
      </div>
    );
  }

  const question = questions[currentIndex];

  return (
    <div style={{ ...containerStyle, background }}>
      {/* Header */}
      <h1 style={titleStyle}>
        Round {roundId} - Question {currentIndex + 1}/{questions.length}
      </h1>

      <div style={contentContainer}>
        {/* Question Card */}
        {showQuestion && (
          <div style={cardStyle}>
            <p style={dynamicTextStyle}>{question.text}</p>
            <button style={smallButtonStyle} onClick={() => setShowQuestion(false)}>Hide Question</button>
          </div>
        )}
        {!showQuestion && <button style={smallButtonStyle} onClick={() => setShowQuestion(true)}>Show Question</button>}

        {/* Media */}
        {question.media_url && !fullscreenMedia && (
          <div style={mediaWrapper}>
            {showMedia && (
              <>
                <div style={mediaContainer} onClick={() => setFullscreenMedia(true)}>
                  {question.media_url.includes("youtube") ? (
                    <iframe
                      src={question.media_url.replace("watch?v=", "embed/")}
                      title="YouTube video"
                      frameBorder="0"
                      allowFullScreen
                      style={mediaStyle}
                    />
                  ) : (
                    <img
                      src={question.media_url}
                      alt="Question Media"
                      style={mediaStyle}
                    />
                  )}
                </div>
                <button style={smallButtonStyle} onClick={() => setShowMedia(false)}>Hide Media</button>
              </>
            )}
            {!showMedia && <button style={smallButtonStyle} onClick={() => setShowMedia(true)}>Show Media</button>}
          </div>
        )}

        {/* Fullscreen Media Overlay */}
        {fullscreenMedia && (
          <div style={fullscreenOverlay}>
            <div style={fullscreenContainer}>
              {question.media_url.includes("youtube") ? (
                <iframe
                  src={question.media_url.replace("watch?v=", "embed/")}
                  title="YouTube video"
                  frameBorder="0"
                  allowFullScreen
                  style={fullscreenMediaStyle}
                />
              ) : (
                <img
                  src={question.media_url}
                  alt="Fullscreen Media"
                  style={fullscreenMediaStyle}
                />
              )}
              <button style={closeButtonStyle} onClick={() => setFullscreenMedia(false)}>✕ Close</button>
            </div>
          </div>
        )}

        {/* Answer Card */}
        {showAnswer && (
          <div style={cardStyle}>
            <p style={dynamicTextStyle}>Answer: {question.answer}</p>
            {question.additional_info && (
              <p style={{ ...dynamicTextStyle, fontSize: "1.5rem", color: "#ffcc00" }}>{question.additional_info}</p>
            )}
            <button style={smallButtonStyle} onClick={() => setShowAnswer(false)}>Hide Answer</button>
          </div>
        )}
        {!showAnswer && <button style={smallButtonStyle} onClick={() => setShowAnswer(true)}>Show Answer</button>}
      </div>

      {/* Sticky Navigation */}
      <div style={stickyNav}>
        <button style={buttonStyle} onClick={prevQuestion}>⬅ Previous</button>
        <button style={buttonStyle} onClick={nextQuestion}>Next ➡</button>
        <button style={buttonStyle} onClick={() => navigate("/")}>Exit Player View</button>
        <button style={buttonStyle} onClick={toggleFullscreen}>⛶ Fullscreen</button>
      </div>

      {/* Background Selector */}
      <div style={{ marginTop: "1rem", textAlign: "center" }}>
        <label style={{ marginRight: "0.5rem" }}>Background:</label>
        <select
          value={background}
          onChange={(e) => setBackground(e.target.value)}
          style={inputStyle}
        >
          <option value="linear-gradient(to bottom, #1e1e2f, #3b3b5e)">Dark Gradient</option>
          <option value="#1e1e2f">Dark Solid</option>
          <option value="#003366">Blue Solid</option>
          <option value="#004d00">Green Solid</option>
          <option value="linear-gradient(to bottom, #ff9966, #ff5e62)">Warm Gradient</option>
        </select>
      </div>
    </div>
  );
};

// --- Styles ---
const containerStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-start",
  alignItems: "center",
  minHeight: "100vh",
  width: "100%",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
  padding: "1rem",
  boxSizing: "border-box",
};
const centerStyle = { display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", textAlign: "center" };
const titleStyle = { fontSize: "3rem", marginBottom: "1rem", textAlign: "center" };
const contentContainer = { display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", width: "100%", maxWidth: "1400px" };
const cardStyle = { backgroundColor: "rgba(0,0,0,0.7)", borderRadius: "15px", padding: "1.5rem", width: "100%", boxShadow: "0 10px 25px rgba(0,0,0,0.5)", textAlign: "center" };
const dynamicTextStyle = { fontSize: "clamp(1.5rem, 2vw + 1rem, 3rem)", margin: 0, lineHeight: "1.3" };
const mediaWrapper = { width: "100%", display: "flex", justifyContent: "center" };
const mediaContainer = { cursor: "pointer", width: "60%", maxWidth: "800px", aspectRatio: "16/9", position: "relative" };
const mediaStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "contain", borderRadius: "10px" };
const fullscreenOverlay = { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", backgroundColor: "rgba(0,0,0,0.9)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999 };
const fullscreenContainer = { position: "relative", width: "90%", maxWidth: "1200px", height: "80%", display: "flex", justifyContent: "center", alignItems: "center" };
const fullscreenMediaStyle = { width: "100%", height: "100%", objectFit: "contain", borderRadius: "10px" };
const closeButtonStyle = { position: "absolute", top: "10px", right: "10px", fontSize: "2rem", padding: "0.5rem 1rem", cursor: "pointer", borderRadius: "8px", border: "none", backgroundColor: "#ff4444", color: "#fff" };
const stickyNav = { position: "sticky", bottom: "0", display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap", padding: "1rem", backgroundColor: "rgba(0,0,0,0.3)" };
const buttonStyle = { padding: "1rem 2rem", fontSize: "1.5rem", cursor: "pointer", borderRadius: "12px", border: "none", backgroundColor: "#ff4444", color: "#fff", boxShadow: "0 5px 15px rgba(0,0,0,0.3)" };
const smallButtonStyle = { padding: "0.7rem 1.2rem", fontSize: "1.2rem", cursor: "pointer", borderRadius: "10px", border: "none", backgroundColor: "#44aa44", color: "#fff", margin: "0.5rem", boxShadow: "0 4px 10px rgba(0,0,0,0.3)" };
const inputStyle = { padding: "0.7rem", fontSize: "1.2rem", borderRadius: "8px", border: "none" };

export default PlayerView;
