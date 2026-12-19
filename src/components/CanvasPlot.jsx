import React, { useEffect, useRef } from "react";
import { transform2D } from "../engine/math.js";

export default function CanvasPlot({
  matrix,
  equation,
  mode = "transform",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const scale = 35;
    const centerX = width / 2;
    const centerY = height / 2;

    const colors = {
      background: "#ffffff",
      grid: "#edf1f5",
      majorGrid: "#dce4ed",
      axis: "#7890a8",
      original: "#a5b4c5",
      transformed: "#3978d5",
      equation: "#8064d9",
      point: "#e99b42",
      text: "#52677e",
      origin: "#344967",
    };

    // BACKGROUND
    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, width, height);

    // COORDINATE CONVERSION
    const toCanvas = (x, y) => [
      centerX + x * scale,
      centerY - y * scale,
    ];

    // BACKGROUND GRID
    for (let x = 0; x <= width; x += scale) {
      const major =
        Math.round((x - centerX) / scale) % 5 === 0;

      ctx.beginPath();
      ctx.strokeStyle = major
        ? colors.majorGrid
        : colors.grid;

      ctx.lineWidth = major ? 1.2 : 0.7;

      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    for (let y = 0; y <= height; y += scale) {
      const major =
        Math.round((centerY - y) / scale) % 5 === 0;

      ctx.beginPath();
      ctx.strokeStyle = major
        ? colors.majorGrid
        : colors.grid;

      ctx.lineWidth = major ? 1.2 : 0.7;

      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // COORDINATE AXES
    ctx.strokeStyle = colors.axis;
    ctx.lineWidth = 1.8;

    ctx.beginPath();

    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);

    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);

    ctx.stroke();

    // AXIS LABELS
    ctx.fillStyle = colors.text;
    ctx.font = "12px Arial";

    ctx.fillText("X", width - 20, centerY - 12);
    ctx.fillText("Y", centerX + 12, 18);
    ctx.fillText("O", centerX + 10, centerY + 16);

    // DRAW COORDINATE GRID
    const drawGrid = (transform, color, lineWidth = 1.5) => {
      ctx.save();

      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;

      for (let k = -8; k <= 8; k++) {

        // HORIZONTAL LINES
        ctx.beginPath();

        for (let i = -8; i <= 8; i++) {
          const result = transform(i, k);

          if (
            !result ||
            !Number.isFinite(result[0]) ||
            !Number.isFinite(result[1])
          ) continue;

          const [px, py] = toCanvas(
            result[0],
            result[1]
          );

          if (i === -8) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }

        ctx.stroke();

        // VERTICAL LINES
        ctx.beginPath();

        for (let i = -8; i <= 8; i++) {
          const result = transform(k, i);

          if (
            !result ||
            !Number.isFinite(result[0]) ||
            !Number.isFinite(result[1])
          ) continue;

          const [px, py] = toCanvas(
            result[0],
            result[1]
          );

          if (i === -8) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }

        ctx.stroke();
      }

      ctx.restore();
    };

    // HIGHLIGHT POINTS
    const drawPoint = (x, y, color) => {
      const [px, py] = toCanvas(x, y);

      ctx.save();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    };

    // TRANSFORMATION VISUALIZATION
    if (mode === "transform") {

      // ORIGINAL GRID
      drawGrid(
        (x, y) => [x, y],
        colors.original,
        1.2
      );

      try {
        if (
          !matrix ||
          matrix.length !== 2 ||
          matrix[0].length !== 2 ||
          matrix[1].length !== 2
        ) {
          throw new Error("A valid 2x2 matrix is required.");
        }

        // TRANSFORMED GRID
        drawGrid(
          (x, y) => transform2D(matrix, [x, y]),
          colors.transformed,
          1.8
        );

        // TRANSFORMED BASIS VECTORS
        const vectorX = transform2D(matrix, [1, 0]);
        const vectorY = transform2D(matrix, [0, 1]);

        drawPoint(
          vectorX[0],
          vectorX[1],
          colors.point
        );

        drawPoint(
          vectorY[0],
          vectorY[1],
          colors.point
        );

      } catch (error) {
        console.error("Matrix visualization error:", error);
      }
    }

    // EQUATION GRAPH
    else {
      ctx.save();

      ctx.strokeStyle = colors.equation;
      ctx.lineWidth = 2.5;

      ctx.beginPath();

      let drawing = false;

      for (let x = -9; x <= 9; x += 0.04) {
        try {
          if (typeof equation !== "function") continue;

          const y = equation(x);

          if (!Number.isFinite(y) || Math.abs(y) > 50) {
            drawing = false;
            continue;
          }

          const [px, py] = toCanvas(x, y);

          if (!drawing) {
            ctx.moveTo(px, py);
            drawing = true;
          } else {
            ctx.lineTo(px, py);
          }

        } catch {
          drawing = false;
        }
      }

      ctx.stroke();
      ctx.restore();
    }

    // ORIGIN MARKER
    ctx.beginPath();

    ctx.fillStyle = colors.origin;

    ctx.arc(
      centerX,
      centerY,
      3,
      0,
      Math.PI * 2
    );

    ctx.fill();

  }, [matrix, equation, mode]);

  return (
    <canvas
      ref={canvasRef}
      width={720}
      height={460}
      className="plot"
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        background: "#ffffff",
        borderRadius: "8px",
      }}
    />
  );
}