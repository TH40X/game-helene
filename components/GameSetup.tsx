"use client";

import { useState, FormEvent } from "react";

interface GameSetupProps {
  onStart: (player1Name: string, player2Name: string) => void;
}

export default function GameSetup({ onStart }: GameSetupProps) {
  const [player1Name, setPlayer1Name] = useState("");
  const [player2Name, setPlayer2Name] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const name1 = player1Name.trim();
    const name2 = player2Name.trim();

    if (!name1 || !name2) {
      setError("Veuillez entrer les noms des deux joueurs");
      return;
    }

    if (name1.toLowerCase() === name2.toLowerCase()) {
      setError("Les deux joueurs doivent avoir des noms différents");
      return;
    }

    onStart(name1, name2);
  };

  return (
    <div className="game-setup">
      <div className="setup-header">
        <h1>🔤 Mots Glissés</h1>
        <p className="subtitle">Le jeu de mots qui glisse!</p>
      </div>

      <div className="game-rules">
        <h2>📜 Règles du jeu</h2>
        <ul>
          <li>
            Trouvez des mots sur le plateau en partant de la{" "}
            <strong>ligne du bas</strong>
          </li>
          <li>
            Les lettres peuvent être reliées vers le{" "}
            <strong>haut, gauche ou droite</strong>
          </li>
          <li>
            Les mots doivent avoir au moins <strong>2 lettres</strong>
          </li>
          <li>
            Une fois un mot validé, les lettres{" "}
            <strong>glissent vers le bas</strong>
          </li>
          <li>Le joueur avec le plus de points gagne!</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="setup-form">
        <div className="input-group">
          <label htmlFor="player1">Joueur 1</label>
          <input
            id="player1"
            type="text"
            value={player1Name}
            onChange={(e) => setPlayer1Name(e.target.value)}
            placeholder="Nom du joueur 1"
            maxLength={20}
          />
        </div>

        <div className="input-group">
          <label htmlFor="player2">Joueur 2</label>
          <input
            id="player2"
            type="text"
            value={player2Name}
            onChange={(e) => setPlayer2Name(e.target.value)}
            placeholder="Nom du joueur 2"
            maxLength={20}
          />
        </div>

        {error && <p className="error-message">{error}</p>}

        <button type="submit" className="start-btn">
          🎮 Commencer la partie
        </button>
      </form>
    </div>
  );
}
