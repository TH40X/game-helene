"use client";

import { useState, useEffect, useCallback } from "react";
import GameSetup from "@/components/GameSetup";
import GameBoard from "@/components/GameBoard";
import PlayerPanel from "@/components/PlayerPanel";
import WordInput from "@/components/WordInput";
import { Jeu } from "@/lib/game/jeu";
import { GameState } from "@/lib/game/types";

export default function Home() {
  const [gamePhase, setGamePhase] = useState<
    "setup" | "loading" | "playing" | "finished"
  >("setup");
  const [game, setGame] = useState<Jeu | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [dictionaryLoaded, setDictionaryLoaded] = useState(false);
  const [letterConfigLoaded, setLetterConfigLoaded] = useState(false);
  const [dictionaryContent, setDictionaryContent] = useState<string>("");
  const [letterConfig, setLetterConfig] = useState<string>("");

  // Load game data files
  useEffect(() => {
    const loadGameData = async () => {
      try {
        // Load dictionary
        const dictResponse = await fetch("/Mots_Français.txt");
        const dictText = await dictResponse.text();
        setDictionaryContent(dictText);
        setDictionaryLoaded(true);

        // Load letter config
        const letterResponse = await fetch("/Lettre (3).txt");
        const letterText = await letterResponse.text();
        setLetterConfig(letterText);
        setLetterConfigLoaded(true);
      } catch (error) {
        console.error("Error loading game data:", error);
      }
    };

    loadGameData();
  }, []);

  const handleStartGame = useCallback(
    (player1Name: string, player2Name: string) => {
      if (!dictionaryLoaded || !letterConfigLoaded) {
        return;
      }

      setGamePhase("loading");

      // Create game instance
      const newGame = new Jeu(player1Name, player2Name);

      // Load dictionary
      newGame.loadDictionary(dictionaryContent);

      // Initialize board
      const configs = Jeu.parseLetterConfig(letterConfig);
      newGame.initializeBoardFromConfig(configs);

      setGame(newGame);
      setGameState(newGame.getState());
      setGamePhase("playing");
    },
    [dictionaryLoaded, letterConfigLoaded, dictionaryContent, letterConfig]
  );

  const handleSubmitWord = useCallback(
    (word: string) => {
      if (!game) return;

      game.submitWord(word);
      const newState = game.getState();
      setGameState(newState);

      if (newState.phase === "finished") {
        setGamePhase("finished");
      }

      // Clear highlight after a short delay
      setTimeout(() => {
        game.clearLastWordPath();
        setGameState(game.getState());
      }, 1500);
    },
    [game]
  );

  const handleSkipTurn = useCallback(() => {
    if (!game) return;

    game.skipTurn();
    setGameState(game.getState());
  }, [game]);

  const handleEndGame = useCallback(() => {
    if (!game) return;

    game.endGame();
    setGameState(game.getState());
    setGamePhase("finished");
  }, [game]);

  const handleNewGame = useCallback(() => {
    setGame(null);
    setGameState(null);
    setGamePhase("setup");
  }, []);

  if (gamePhase === "setup") {
    return (
      <div className="game-container">
        <GameSetup onStart={handleStartGame} />
        {(!dictionaryLoaded || !letterConfigLoaded) && (
          <p className="loading-data">Chargement des données du jeu...</p>
        )}
      </div>
    );
  }

  if (gamePhase === "loading" || !gameState) {
    return (
      <div className="game-container">
        <div className="loading">
          <h2>Préparation du jeu...</h2>
          <p>Chargement du dictionnaire et génération du plateau</p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <header className="game-header">
        <h1>🔤 Mots Glissés</h1>
        <button
          onClick={handleEndGame}
          className="end-game-btn"
          disabled={gamePhase === "finished"}
        >
          Terminer la partie
        </button>
      </header>

      <div className="game-layout">
        <PlayerPanel
          player={gameState.players[0]}
          isActive={
            gameState.currentPlayerIndex === 0 && gamePhase === "playing"
          }
          playerNumber={1}
        />

        <div className="game-center">
          <GameBoard
            grid={gameState.board}
            highlightedPositions={gameState.lastWordPath}
          />

          {gamePhase === "playing" ? (
            <WordInput
              onSubmit={handleSubmitWord}
              onSkip={handleSkipTurn}
              disabled={false}
              message={gameState.message}
            />
          ) : (
            <div className="game-over">
              <h2>🏆 Partie terminée!</h2>
              <p className="winner">{gameState.winner}</p>
              <div className="final-scores">
                <div className="final-score">
                  <span>{gameState.players[0].name}</span>
                  <strong>{gameState.players[0].score} pts</strong>
                </div>
                <div className="final-score">
                  <span>{gameState.players[1].name}</span>
                  <strong>{gameState.players[1].score} pts</strong>
                </div>
              </div>
              <button onClick={handleNewGame} className="new-game-btn">
                🎮 Nouvelle partie
              </button>
            </div>
          )}
        </div>

        <PlayerPanel
          player={gameState.players[1]}
          isActive={
            gameState.currentPlayerIndex === 1 && gamePhase === "playing"
          }
          playerNumber={2}
        />
      </div>
    </div>
  );
}
