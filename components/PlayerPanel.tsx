"use client";

import { Player } from "@/lib/game/types";

interface PlayerPanelProps {
  player: Player;
  isActive: boolean;
  playerNumber: 1 | 2;
}

export default function PlayerPanel({
  player,
  isActive,
  playerNumber,
}: PlayerPanelProps) {
  return (
    <div
      className={`player-panel ${
        isActive ? "active" : ""
      } player-${playerNumber}`}
    >
      <div className="player-header">
        <h2 className="player-name">{player.name}</h2>
        {isActive && <span className="active-indicator">🎯 Tour actuel</span>}
      </div>

      <div className="player-score">
        <span className="score-label">Score</span>
        <span className="score-value">{player.score}</span>
      </div>

      <div className="player-words">
        <h3>Mots trouvés ({player.foundWords.length})</h3>
        <div className="words-list">
          {player.foundWords.length === 0 ? (
            <p className="no-words">Aucun mot trouvé</p>
          ) : (
            player.foundWords.map((word, index) => (
              <span key={index} className="found-word">
                {word}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
