# Linear Lab — Pedagogical Visualization Tool for Linear Algebra

React + Vite + JavaScript + HTML Canvas + Three.js mini-project based on the uploaded report.

## Included
- Landing/home and learning pages
- Interactive 2×2 linear transformation with grid visualization
- Determinant and area-scaling interpretation
- Matrix multiplication with computation steps and dimension validation
- Equation plotting with a restricted arithmetic parser (no `eval`)
- 2D Canvas and basic Three.js 3D scene
- JSON export

## Run on Windows
1. Install Node.js LTS from https://nodejs.org/
2. Extract this folder.
3. Open the folder in VS Code.
4. Open Terminal and run:
   ```bash
   npm install
   npm run dev
   ```
5. Open the localhost address printed by Vite (usually http://localhost:5173).
6. To build a production version: `npm run build`; output is in `dist/`.

This is a runnable frontend prototype. It uses browser-side computation and local state; the report's optional FastAPI/PostgreSQL/Redis backend, authentication, persistent user history, and advanced 3D volume rendering are not implemented in this starter.
