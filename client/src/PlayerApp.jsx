import React from "react";
import ReactDOM from "react-dom/client";
import PlayerView from "./PlayerView";

// Get roundId from query parameter ?round=ID
const params = new URLSearchParams(window.location.search);
const roundId = params.get("round");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PlayerView roundId={roundId} goBack={() => window.close()} />
  </React.StrictMode>
);
