"use client";

import { useState, FormEvent } from "react";

interface WordInputProps {
  onSubmit: (word: string) => void;
  onSkip: () => void;
  disabled: boolean;
  message: string;
}

export default function WordInput({
  onSubmit,
  onSkip,
  disabled,
  message,
}: WordInputProps) {
  const [word, setWord] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (word.trim()) {
      onSubmit(word.trim());
      setWord("");
    }
  };

  const isError =
    message.includes("n'est pas") ||
    message.includes("déjà") ||
    message.includes("doit avoir");
  const isSuccess = message.includes("Bravo") || message.includes("+");

  return (
    <div className="word-input-container">
      <div
        className={`message ${isError ? "error" : ""} ${
          isSuccess ? "success" : ""
        }`}
      >
        {message}
      </div>

      <form onSubmit={handleSubmit} className="word-form">
        <input
          type="text"
          value={word}
          onChange={(e) => setWord(e.target.value.toUpperCase())}
          placeholder="Entrez un mot..."
          disabled={disabled}
          className="word-input"
          autoFocus
        />
        <button
          type="submit"
          disabled={disabled || !word.trim()}
          className="submit-btn"
        >
          Valider
        </button>
        <button
          type="button"
          onClick={onSkip}
          disabled={disabled}
          className="skip-btn"
        >
          Passer
        </button>
      </form>
    </div>
  );
}
