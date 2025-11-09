import { useParams, useNavigate } from "react-router-dom";
import PlayerView from "./PlayerView";

const PlayerViewWrapper = () => {
  const { roundId } = useParams();
  const navigate = useNavigate();

  return <PlayerView roundId={roundId} goBack={() => navigate(-1)} />;
};

export default PlayerViewWrapper;
