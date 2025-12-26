"use client";

import { Cell, Position } from "@/lib/game/types";

interface GameBoardProps {
  grid: (Cell | null)[][];
  highlightedPositions: Position[] | null;
}

export default function GameBoard({
  grid,
  highlightedPositions,
}: GameBoardProps) {
  const highlightSet = new Set(
    highlightedPositions?.map((p) => `${p.row},${p.col}`) || []
  );

  return (
    <div className="game-board">
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} className="board-row">
          {row.map((cell, colIndex) => {
            const isHighlighted = highlightSet.has(`${rowIndex},${colIndex}`);
            const isBottomRow = rowIndex === grid.length - 1;

            return (
              <div
                key={colIndex}
                className={`board-cell ${isHighlighted ? "highlighted" : ""} ${
                  isBottomRow ? "bottom-row" : ""
                } ${!cell ? "empty" : ""}`}
              >
                {cell?.letter || ""}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
