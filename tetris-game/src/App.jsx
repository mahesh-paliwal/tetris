import { useState, useEffect } from "react";
import "./App.css";

const shapes = [
  [[1, 1, 1, 1]],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1, 0],
    [1, 1, 1],
  ],
  [
    [1, 0, 0],
    [1, 1, 1],
  ],
  [
    [0, 0, 1],
    [1, 1, 1],
  ],
];

const randomPiece = () => shapes[Math.floor(Math.random() * shapes.length)];

export default function App() {
  const [board, setBoard] = useState(
    Array.from({ length: 20 }, () => Array(10).fill(0)),
  );
  const [piece, setPiece] = useState(randomPiece());
  const [pos, setPos] = useState({ x: 3, y: 0 });
  const [score, setScore] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => move(0, 1), 500);
    return () => clearInterval(timer);
  });

  function move(dx, dy) {
    setPos((p) => {
      const nx = p.x + dx;
      const ny = p.y + dy;

      const collision = piece.some((row, y) =>
        row.some(
          (cell, x) =>
            cell &&
            (nx + x < 0 ||
              nx + x >= 10 ||
              ny + y >= 20 ||
              (ny + y >= 0 && board[ny + y][nx + x])),
        ),
      );

      if (collision) {
        if (dy) {
          const next = board.map((row) => [...row]);
          piece.forEach((row, y) =>
            row.forEach((cell, x) => {
              const boardY = pos.y + y;
              const boardX = pos.x + x;

              if (
                cell &&
                boardY >= 0 &&
                boardY < 20 &&
                boardX >= 0 &&
                boardX < 10
              ) {
                next[boardY][boardX] = 1;
              }
            }),
          );

          const cleared = next.filter((row) => row.some((cell) => !cell));
          setScore((s) => s + (20 - cleared.length) * 100);
          setBoard([
            ...Array.from({ length: 20 - cleared.length }, () =>
              Array(10).fill(0),
            ),
            ...cleared,
          ]);
          setPiece(randomPiece());
          return { x: 3, y: 0 };
        }
        return p;
      }

      return { x: nx, y: ny };
    });
  }

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") move(-1, 0);
      if (e.key === "ArrowRight") move(1, 0);
      if (e.key === "ArrowDown") move(0, 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <div className="game">
      <h1>TETRIS</h1>
      <h3>Score: {score}</h3>

      <div className="board">
        {board.map((row, y) =>
          row.map((cell, x) => {
            const active = piece.some((r, py) =>
              r.some((v, px) => v && pos.x + px === x && pos.y + py === y),
            );

            return (
              <div
                key={`${y}-${x}`}
                className={cell || active ? "filled" : "cell"}
              />
            );
          }),
        )}
      </div>

      <p>← → Move | ↓ Drop</p>
    </div>
  );
}
