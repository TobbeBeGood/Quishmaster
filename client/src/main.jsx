import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import PlayerView from "./PlayerView.jsx";

const urlParams = new URLSearchParams(window.location.search);
const roundId = urlParams.get("round");

if (window.location.pathname.endsWith("player.html")) {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <PlayerView roundId={roundId} />
    </React.StrictMode>
  );
} else {
  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
