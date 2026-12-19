import React, { useMemo, useState } from "react";

import {
  parseMatrix,
  multiply,
  determinant,
  multiplySteps,
  safeEquation,
} from "./engine/math.js";

import CanvasPlot from "./components/CanvasPlot.jsx";
import Scene3D from "./components/Scene3D.jsx";

const initial = "1 1; 0 1";

const modules = [
  {
    id: "Transformation",
    number: "01",
    icon: "↗",
    title: "Linear Transformation",
    description: "Explore how matrices transform vectors, grids, directions and geometric spaces.",
    tag: "2D / 3D VISUALIZATION",
  },
  {
    id: "Determinant",
    number: "02",
    icon: "▦",
    title: "Determinants",
    description: "Calculate determinants and understand their geometric meaning through area and volume.",
    tag: "2×2 / 3×3 MATRICES",
  },
  {
    id: "Matrix Multiplication",
    number: "03",
    icon: "×",
    title: "Matrix Multiplication",
    description: "Multiply matrices and understand every calculation through step-by-step solutions.",
    tag: "STEP-BY-STEP SOLUTIONS",
  },
  {
    id: "Equations",
    number: "04",
    icon: "ƒ",
    title: "System of Equations",
    description: "Explore mathematical equations and understand their graphical representation.",
    tag: "GRAPHICAL ANALYSIS",
  },
];

// ==========================================
// LEARNING CONTENT
// ==========================================

const topics = {
  Introduction: {
    category: "01 / GETTING STARTED",
    title: "Introduction to Linear Algebra",
    subtitle: "Understand the mathematical foundation behind vectors, matrices and transformations.",
    sections: [
      {
        heading: "What is Linear Algebra?",
        content: "Linear Algebra is a branch of mathematics that studies vectors, matrices, linear equations and linear transformations. It provides mathematical tools to represent and solve problems involving multiple variables.",
      },
      {
        heading: "Why do we study Linear Algebra?",
        content: "Linear Algebra helps us understand relationships between variables and solve complex mathematical problems. It is one of the fundamental subjects used in computer science, engineering, artificial intelligence and data science.",
      },
      {
        heading: "Where is it used?",
        content: "Linear Algebra is used in computer graphics, machine learning, robotics, image processing, physics, economics and scientific computing.",
      },
      {
        heading: "Core concepts",
        content: "The main concepts include scalars, vectors, matrices, matrix operations, determinants, inverse matrices, linear transformations, systems of equations and eigenvalues.",
      },
    ],
    formula: "Ax = b",
    example: "A system of equations can be represented as Ax = b. Here, A represents the coefficient matrix, x represents the unknown variables and b represents the constant values.",
    applications: "Linear Algebra is a mathematical foundation for machine learning, artificial intelligence, computer graphics and engineering simulations.",
  },

  Vectors: {
    category: "02 / VECTOR FUNDAMENTALS",
    title: "Scalars and Vectors",
    subtitle: "Understand magnitude, direction and the mathematical representation of vectors.",
    sections: [
      {
        heading: "What is a Scalar?",
        content: "A scalar is a quantity that has magnitude only. It does not have direction. Examples include temperature, mass, time and distance.",
      },
      {
        heading: "What is a Vector?",
        content: "A vector is a mathematical quantity that has both magnitude and direction. It can be represented as an ordered collection of components.",
      },
      {
        heading: "Vector Representation",
        content: "A two-dimensional vector contains two components: the horizontal component x and the vertical component y. A three-dimensional vector contains x, y and z components.",
      },
      {
        heading: "Magnitude of a Vector",
        content: "The magnitude represents the length of a vector. In two dimensions, it is calculated using the Pythagorean theorem.",
      },
      {
        heading: "Vector Addition",
        content: "Two vectors can be added by adding their corresponding components. The result is another vector.",
      },
    ],
    formula: "|v| = √(x² + y²)",
    example: "Consider v = [3, 4]. Its magnitude is √(3² + 4²) = √25 = 5 units.",
    applications: "Vectors are used in physics, navigation, velocity calculations, computer graphics and machine learning.",
  },

  Matrices: {
    category: "03 / MATRIX FUNDAMENTALS",
    title: "Matrices and Matrix Operations",
    subtitle: "Learn how mathematical information is organized into rows and columns.",
    sections: [
      {
        heading: "What is a Matrix?",
        content: "A matrix is a rectangular arrangement of numbers organized into rows and columns. Matrices help represent mathematical relationships and perform calculations efficiently.",
      },
      {
        heading: "Order of a Matrix",
        content: "The order of a matrix is determined by its number of rows and columns. A matrix with 2 rows and 3 columns has an order of 2 × 3.",
      },
      {
        heading: "Types of Matrices",
        content: "Common types include row matrices, column matrices, square matrices, rectangular matrices, diagonal matrices, identity matrices, zero matrices and symmetric matrices.",
      },
      {
        heading: "Matrix Addition",
        content: "Two matrices can be added only when they have the same dimensions. Corresponding elements are added together.",
      },
      {
        heading: "Matrix Subtraction",
        content: "Matrix subtraction follows the same dimensional rule as addition. Corresponding elements of the second matrix are subtracted from the first.",
      },
      {
        heading: "Transpose of a Matrix",
        content: "The transpose of a matrix is obtained by interchanging its rows and columns. Rows become columns and columns become rows.",
      },
    ],
    formula: "(Aᵀ)ᵢⱼ = Aⱼᵢ",
    example: "If A = [[1, 2], [3, 4]], its transpose is Aᵀ = [[1, 3], [2, 4]].",
    applications: "Matrices are used in machine learning datasets, image processing, computer graphics, engineering and scientific computing.",
  },

  Multiplication: {
    category: "04 / MATRIX OPERATIONS",
    title: "Matrix Multiplication",
    subtitle: "Understand row-column multiplication and how matrices combine operations.",
    sections: [
      {
        heading: "What is Matrix Multiplication?",
        content: "Matrix multiplication combines two matrices to produce another matrix. It involves multiplying rows of the first matrix with columns of the second matrix.",
      },
      {
        heading: "Condition for Multiplication",
        content: "The number of columns in the first matrix must equal the number of rows in the second matrix. If A is m × n and B is n × p, their product AB has order m × p.",
      },
      {
        heading: "Calculation Process",
        content: "To calculate an element of the resulting matrix, multiply corresponding elements from a row of the first matrix and a column of the second matrix, then add those products.",
      },
      {
        heading: "Order Matters",
        content: "Matrix multiplication is generally not commutative. This means AB is not necessarily equal to BA. The order of multiplication can change the result.",
      },
      {
        heading: "Identity Matrix",
        content: "Multiplying a matrix by an identity matrix of a compatible size leaves the original matrix unchanged.",
      },
    ],
    formula: "Cᵢⱼ = Σ Aᵢₖ × Bₖⱼ",
    example: "A = [[1, 2], [3, 4]] and B = [[2, 0], [1, 2]]. Their product AB = [[4, 4], [10, 8]].",
    applications: "Matrix multiplication is essential in neural networks, computer graphics, image transformations and scientific simulations.",
  },

  Transformations: {
    category: "05 / GEOMETRIC ALGEBRA",
    title: "Linear Transformations",
    subtitle: "Discover how matrices change vectors, coordinate systems and geometric spaces.",
    sections: [
      {
        heading: "What is a Linear Transformation?",
        content: "A linear transformation is a function between vector spaces that preserves vector addition and scalar multiplication.",
      },
      {
        heading: "Matrix Representation",
        content: "A linear transformation can be represented using a matrix. Multiplying the matrix by a vector produces the transformed vector.",
      },
      {
        heading: "Rotation",
        content: "A rotation changes the orientation of a vector or geometric object without changing its shape or size. In two dimensions, rotation matrices are constructed using sine and cosine values.",
      },
      {
        heading: "Scaling",
        content: "Scaling changes the size of a geometric object. A scaling matrix can stretch or compress coordinates along one or more axes.",
      },
      {
        heading: "Reflection and Shearing",
        content: "Reflection flips a geometric object across a line or plane. Shearing changes its shape by shifting one coordinate in proportion to another.",
      },
      {
        heading: "Geometric Interpretation",
        content: "When a transformation is applied to a coordinate grid, the grid changes shape, orientation or size. Observing these changes helps us understand the mathematical operation.",
      },
    ],
    formula: "T(v) = Av",
    example: "For A = [[2, 0], [0, 1]] and v = [3, 2], the transformed vector is Av = [6, 2]. The horizontal component is stretched by a factor of 2.",
    applications: "Linear transformations are used in animation, 2D and 3D graphics, robotics, computer vision and engineering.",
  },

  Determinants: {
    category: "06 / MATRIX PROPERTIES",
    title: "Determinants",
    subtitle: "Understand area scaling, volume, matrix invertibility and geometric meaning.",
    sections: [
      {
        heading: "What is a Determinant?",
        content: "A determinant is a scalar value calculated from a square matrix. It provides important information about the matrix and its corresponding linear transformation.",
      },
      {
        heading: "Determinant of a 2×2 Matrix",
        content: "For a matrix containing elements a, b, c and d, the determinant is calculated by multiplying the main diagonal elements and subtracting the product of the other diagonal elements.",
      },
      {
        heading: "Determinant of a 3×3 Matrix",
        content: "For a 3×3 matrix, the determinant can be calculated using cofactor expansion or other equivalent methods. It represents the signed volume scaling factor of the associated transformation.",
      },
      {
        heading: "Geometric Meaning",
        content: "The absolute value of a 2D determinant represents the area scaling factor. In three dimensions, the absolute value of a 3×3 determinant represents the volume scaling factor.",
      },
      {
        heading: "Important Properties",
        content: "A determinant of zero indicates that the matrix is singular. A negative determinant indicates orientation reversal, while a positive determinant indicates orientation preservation.",
      },
    ],
    formula: "det(A) = ad - bc",
    example: "For A = [[3, 2], [1, 4]], det(A) = (3 × 4) - (2 × 1) = 12 - 2 = 10.",
    applications: "Determinants are used to identify matrix invertibility, solve linear systems and understand geometric transformations.",
  },

  Inverse: {
    category: "07 / MATRIX PROPERTIES",
    title: "Inverse of a Matrix",
    subtitle: "Learn how matrix operations can be reversed using inverse matrices.",
    sections: [
      {
        heading: "What is an Inverse Matrix?",
        content: "The inverse of a square matrix A is another matrix that produces the identity matrix when multiplied by A. It is represented by A⁻¹.",
      },
      {
        heading: "Existence of an Inverse",
        content: "A square matrix has an inverse if and only if its determinant is non-zero. A matrix with a zero determinant is singular and has no inverse.",
      },
      {
        heading: "Inverse of a 2×2 Matrix",
        content: "To calculate the inverse, interchange the diagonal elements, change the signs of the other two elements and divide every element by the determinant.",
      },
      {
        heading: "Properties of Inverse Matrices",
        content: "The product of a matrix and its inverse is the identity matrix. The inverse of a product reverses the order of the individual inverses.",
      },
    ],
    formula: "A⁻¹ = 1/(ad-bc) [[d, -b], [-c, a]]",
    example: "For A = [[2, 1], [1, 1]], the determinant is 1. Therefore, A⁻¹ = [[1, -1], [-1, 2]].",
    applications: "Inverse matrices are used to solve systems of linear equations and in computer graphics, engineering and numerical computation.",
  },

  Equations: {
    category: "08 / LINEAR SYSTEMS",
    title: "Systems of Linear Equations",
    subtitle: "Understand how multiple linear equations can be solved simultaneously.",
    sections: [
      {
        heading: "What is a Linear Equation?",
        content: "A linear equation is an equation in which variables have a degree of one. Its graphical representation in two dimensions is a straight line.",
      },
      {
        heading: "System of Equations",
        content: "A system of linear equations consists of two or more equations involving common variables. The objective is to find values that satisfy all equations simultaneously.",
      },
      {
        heading: "Matrix Representation",
        content: "A system of linear equations can be represented in matrix form as Ax = b, where A is the coefficient matrix, x contains unknown variables and b contains constants.",
      },
      {
        heading: "Possible Solutions",
        content: "A system may have exactly one solution, infinitely many solutions or no solution, depending on the relationship between its equations.",
      },
      {
        heading: "Methods of Solving",
        content: "Common methods include substitution, elimination, Gaussian elimination, matrix inversion and Cramer's rule.",
      },
    ],
    formula: "Ax = b",
    example: "Consider x + y = 5 and x - y = 1. Adding the equations gives 2x = 6, so x = 3 and y = 2.",
    applications: "Systems of equations are used in engineering, economics, physics, optimization and scientific modelling.",
  },

  Eigenvalues: {
    category: "09 / ADVANCED CONCEPTS",
    title: "Eigenvalues and Eigenvectors",
    subtitle: "Discover special directions that remain unchanged under linear transformations.",
    sections: [
      {
        heading: "What is an Eigenvector?",
        content: "An eigenvector is a non-zero vector whose direction remains unchanged after a linear transformation. Its magnitude may change, but it remains on the same line through the origin.",
      },
      {
        heading: "What is an Eigenvalue?",
        content: "An eigenvalue is the scalar factor by which its corresponding eigenvector is scaled during the transformation.",
      },
      {
        heading: "Eigenvalue Equation",
        content: "The relationship between a matrix, eigenvector and eigenvalue is expressed as Av = λv, where A is the square matrix, v is the eigenvector and λ is the eigenvalue.",
      },
      {
        heading: "Characteristic Equation",
        content: "Eigenvalues of a square matrix are found by solving the characteristic equation det(A - λI) = 0, where I is the identity matrix.",
      },
      {
        heading: "Why are they important?",
        content: "Eigenvalues and eigenvectors help identify important directions and patterns in linear transformations. They are also useful for understanding stability and dimensionality reduction.",
      },
    ],
    formula: "Av = λv",
    example: "For A = [[2, 0], [0, 3]], the eigenvalues are 2 and 3. The corresponding eigenvectors can be chosen along the x-axis and y-axis respectively.",
    applications: "Eigenvalues and eigenvectors are important in principal component analysis, machine learning, quantum mechanics, vibration analysis and stability studies.",
  },
};

// ==========================================
// MATRIX DISPLAY
// ==========================================

function MatrixText({ value }) {
  if (!value) return null;

  return (
    <pre className="matrix">
      {value
        .map((row) =>
          row.map((n) => Number(n.toFixed(3))).join("   ")
        )
        .join("\n")}
    </pre>
  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

export default function App() {
  const [page, setPage] = useState("Home");

  const [matrixText, setMatrixText] = useState(initial);
  const [aText, setAText] = useState("1 2; 3 4");
  const [bText, setBText] = useState("2 0; 1 2");

  const [eq, setEq] = useState("x^2 - 2");
  const [mode, setMode] = useState("2D");
  const [step, setStep] = useState(true);
  const [error, setError] = useState("");

  const [learnTopic, setLearnTopic] = useState("Introduction");

  // MATRIX PARSING

  const matrixResult = useMemo(() => {
    try {
      return {
        matrix: parseMatrix(matrixText),
        error: "",
      };
    } catch (e) {
      return {
        matrix: [[1, 1], [0, 1]],
        error: e.message,
      };
    }
  }, [matrixText]);

  const A = matrixResult.matrix;

  // EQUATION PARSING

  const equationResult = useMemo(() => {
    try {
      return {
        equation: safeEquation(eq),
        error: "",
      };
    } catch (e) {
      return {
        equation: (x) => x * x - 2,
        error: e.message,
      };
    }
  }, [eq]);

  // DETERMINANT

  const determinantResult = useMemo(() => {
    try {
      return {
        value: determinant(A),
        error: "",
      };
    } catch (e) {
      return {
        value: null,
        error: e.message,
      };
    }
  }, [A]);

  // MATRIX MULTIPLICATION

  const multiplicationResult = useMemo(() => {
    try {
      const matrixA = parseMatrix(aText);
      const matrixB = parseMatrix(bText);

      return {
        result: multiply(matrixA, matrixB),
        steps: multiplySteps(matrixA, matrixB),
        error: "",
      };
    } catch (e) {
      return {
        result: null,
        steps: [],
        error: e.message,
      };
    }
  }, [aText, bText]);

  // NAVIGATION

  const goTo = (destination) => {
    setPage(destination);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    goTo("Modules");
  };

  // EXPORT

  const exportData = () => {
    try {
      const data = {
        matrix: A,
        determinant: determinantResult.value,
      };

      const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "linear-algebra-result.json";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  // ========================================
  // SHARED HEADER
  // ========================================

  const Header = () => (
    <header className="app-header">
      <div
        className="brand"
        onClick={() => goTo("Home")}
        style={{ cursor: "pointer" }}
      >
        <span className="brand-icon">∑</span>
        <span>LINEAR LAB</span>
      </div>

      <nav className="main-nav">
        <button
          className={page === "Home" ? "active" : ""}
          onClick={() => goTo("Home")}
        >
          Home
        </button>

        <button
          className={page === "Modules" ? "active" : ""}
          onClick={() => goTo("Modules")}
        >
          Operations
        </button>

        <button
          className={page === "Learn" ? "active" : ""}
          onClick={() => goTo("Learn")}
        >
          Learn
        </button>
      </nav>

      <button
        className="header-action"
        onClick={() => goTo("Modules")}
      >
        Open Workspace ↗
      </button>
    </header>
  );

  // ========================================
  // HOME PAGE
  // ========================================

  const HomePage = () => (
    <section className="home-page">
      <div className="home-content">
        <div className="eyebrow">
          INTERACTIVE MATHEMATICS PLATFORM
        </div>

        <h1>
          Understand Linear Algebra.
          <br />
          <span>Visualize Every Dimension.</span>
        </h1>

        <p className="home-description">
          Move beyond equations and explore mathematics
          through interactive visualizations, real-time
          transformations and step-by-step calculations.
        </p>

        <div className="home-actions">
          <button
            className="primary"
            onClick={() => goTo("Modules")}
          >
            Explore Operations →
          </button>

          <button
            className="secondary"
            onClick={() => goTo("Learn")}
          >
            Start Learning
          </button>
        </div>

        <div className="home-features">
          <div>
            <strong>04</strong>
            <span>Core Operations</span>
          </div>

          <div>
            <strong>2D / 3D</strong>
            <span>Visual Exploration</span>
          </div>

          <div>
            <strong>09</strong>
            <span>Learning Topics</span>
          </div>
        </div>
      </div>

      <div className="home-visual">
        <div className="visual-orbit orbit-one"></div>
        <div className="visual-orbit orbit-two"></div>

        <div className="visual-center">
          <span>∑</span>
          <small>LINEAR ALGEBRA</small>
        </div>

        <div className="floating-math math-one">A × B</div>
        <div className="floating-math math-two">det(A)</div>
        <div className="floating-math math-three">v → Av</div>
      </div>
    </section>
  );

  // ========================================
  // MODULE SELECTION PAGE
  // ========================================

  const ModulesPage = () => (
    <section className="modules-page">
      <div className="page-heading">
        <p className="eyebrow">YOUR LEARNING WORKSPACE</p>

        <h1>Choose an operation.</h1>

        <p>
          Select a mathematical concept to enter its
          dedicated interactive workspace.
        </p>
      </div>

      <div className="module-grid">
        {modules.map((module) => (
          <article
            className="module-card"
            key={module.id}
          >
            <div className="module-card-top">
              <span className="module-icon">
                {module.icon}
              </span>

              <span className="module-number">
                {module.number}
              </span>
            </div>

            <div className="module-card-content">
              <span className="module-tag">
                {module.tag}
              </span>

              <h2>{module.title}</h2>
              <p>{module.description}</p>
            </div>

            <button
              className="module-explore"
              onClick={() => goTo(module.id)}
            >
              Open Workspace <span>↗</span>
            </button>
          </article>
        ))}
      </div>
    </section>
  );

  // ========================================
  // SHARED WORKSPACE HEADER
  // ========================================

  const WorkspaceHeader = ({ title, subtitle }) => (
    <div className="workspace-heading">
      <button
        className="back-button"
        onClick={goBack}
      >
        ← All Operations
      </button>

      <div>
        <p className="eyebrow">LINEAR LAB / WORKSPACE</p>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <span className="badge">● INTERACTIVE</span>
    </div>
  );

  // ========================================
  // TRANSFORMATION PAGE
  // ========================================

  const TransformationPage = () => (
    <section className="operation-page">
      {WorkspaceHeader({
        title: "Linear Transformation",
        subtitle: "Explore how matrices transform vectors and coordinate spaces.",
      })}

      {error && <div className="error">{error}</div>}

      {matrixResult.error && (
        <div className="error">{matrixResult.error}</div>
      )}

      <div className="workspace-grid">
        <div className="controls">
          <h2>Transformation Controls</h2>

          <label>
            Transformation Matrix (2×2)

            <textarea
              value={matrixText}
              onChange={(e) => {
                setMatrixText(e.target.value);
                setError("");
              }}
            />
          </label>

          <p className="hint">Format: a b; c d</p>

          <h3>Quick Presets</h3>

          <div className="presets">
            {[
              "1 1; 0 1",
              "0 -1; 1 0",
              "2 0; 0 1",
              "1 0; 0 -1",
            ].map((v) => (
              <button
                key={v}
                onClick={() => {
                  setMatrixText(v);
                  setError("");
                }}
              >
                {v.replace(";", " / ")}
              </button>
            ))}
          </div>

          <label>
            Visualization Mode

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
            >
              <option>2D</option>
              <option>3D</option>
            </select>
          </label>

          <label className="check">
            <input
              type="checkbox"
              checked={step}
              onChange={(e) => setStep(e.target.checked)}
            />
            Show computation summary
          </label>

          <button className="primary" onClick={exportData}>
            Export Results ↓
          </button>

          {step && (
            <div className="result">
              <h3>Matrix Details</h3>

              <MatrixText value={A} />

              <b>
                Determinant:{" "}
                {determinantResult.value === null
                  ? "Unable to calculate"
                  : Number(determinantResult.value.toFixed(3))}
              </b>

              <p>
                {determinantResult.value === null
                  ? "Enter a valid square matrix."
                  : determinantResult.value === 0
                  ? "The transformation collapses area."
                  : `Area scale factor: ${Math.abs(
                      determinantResult.value
                    ).toFixed(3)}`}
              </p>
            </div>
          )}
        </div>

        <div className="visualization-panel">
          <div className="visualization-title">
            <h2>Live Visualization</h2>
            <span>{mode} VIEW</span>
          </div>

          {A.length !== 2 || A[0]?.length !== 2 ? (
            <p className="error">
              A 2×2 matrix is required for this visualization.
            </p>
          ) : mode === "2D" ? (
            <CanvasPlot matrix={A} />
          ) : (
            <Scene3D matrix={A} />
          )}

          <div className="legend">
            <span>■ Original Grid</span>
            <span>■ Transformed Grid</span>
          </div>
        </div>
      </div>
    </section>
  );

  // ========================================
  // DETERMINANT PAGE
  // ========================================

  const DeterminantPage = () => (
    <section className="operation-page">
      {WorkspaceHeader({
        title: "Determinants",
        subtitle: "Calculate determinants and understand their geometric significance.",
      })}

      {matrixResult.error && (
        <div className="error">{matrixResult.error}</div>
      )}

      <div className="workspace-grid">
        <div className="controls">
          <h2>Matrix Input</h2>

          <label>
            Enter a square matrix

            <textarea
              value={matrixText}
              onChange={(e) => {
                setMatrixText(e.target.value);
                setError("");
              }}
            />
          </label>

          <p className="hint">
            Example 2×2: 1 2; 3 4
            <br />
            Example 3×3: 1 2 3; 4 5 6; 7 8 9
          </p>

          <h3>Determinant Result</h3>

          <div className="result">
            <MatrixText value={A} />

            <h2>
              det(A) ={" "}
              {determinantResult.value === null
                ? "—"
                : Number(determinantResult.value.toFixed(3))}
            </h2>

            {determinantResult.value !== null && (
              <p>
                {determinantResult.value === 0
                  ? "The matrix is singular. Its transformation collapses the space."
                  : determinantResult.value < 0
                  ? "Negative determinant: orientation is reversed."
                  : "Positive determinant: orientation is preserved."}
              </p>
            )}
          </div>

          <button className="primary" onClick={exportData}>
            Export Result ↓
          </button>
        </div>

        <div className="visualization-panel">
          <div className="visualization-title">
            <h2>Geometric Interpretation</h2>
          </div>

          {A.length === 2 && A[0]?.length === 2 ? (
            <CanvasPlot matrix={A} />
          ) : (
            <div className="mathnote">
              <h3>3D Determinant</h3>

              <p>
                For a 3×3 matrix, the absolute value
                of the determinant represents the
                volume scaling factor of the transformation.
              </p>

              <MatrixText value={A} />

              <p>
                A zero determinant means the transformed
                volume collapses.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  // ========================================
  // MATRIX MULTIPLICATION PAGE
  // ========================================

  const MultiplicationPage = () => (
    <section className="operation-page">
      {WorkspaceHeader({
        title: "Matrix Multiplication",
        subtitle: "Multiply matrices and explore the calculation process.",
      })}

      <div className="workspace-grid">
        <div className="controls">
          <h2>Input Matrices</h2>

          <label>
            Matrix A

            <textarea
              value={aText}
              onChange={(e) => setAText(e.target.value)}
            />
          </label>

          <label>
            Matrix B

            <textarea
              value={bText}
              onChange={(e) => setBText(e.target.value)}
            />
          </label>

          <label className="check">
            <input
              type="checkbox"
              checked={step}
              onChange={(e) => setStep(e.target.checked)}
            />
            Show calculation steps
          </label>

          <div className="result">
            {multiplicationResult.error ? (
              <p className="error">
                {multiplicationResult.error}
              </p>
            ) : (
              <>
                <h3>Result: A × B</h3>

                <MatrixText value={multiplicationResult.result} />

                {step && (
                  <>
                    <h3>Calculation Steps</h3>

                    {multiplicationResult.steps.map((s, index) => (
                      <p key={index}>{s}</p>
                    ))}
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <div className="visualization-panel">
          <div className="visualization-title">
            <h2>Mathematical Concept</h2>
          </div>

          <div className="mathnote">
            <h2>Matrix Multiplication</h2>

            <p>
              Each element of the result matrix
              is obtained by multiplying a row
              of Matrix A with a column of Matrix B.
            </p>

            <div className="formula">
              Cᵢⱼ = Σ Aᵢₖ × Bₖⱼ
            </div>

            <p>
              Matrix multiplication is generally
              not commutative. This means:
            </p>

            <div className="formula">
              A × B ≠ B × A
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  // ========================================
  // EQUATIONS PAGE
  // ========================================

  const EquationsPage = () => (
    <section className="operation-page">
      {WorkspaceHeader({
        title: "System of Equations",
        subtitle: "Explore mathematical expressions through graphical representation.",
      })}

      {equationResult.error && (
        <div className="error">{equationResult.error}</div>
      )}

      <div className="workspace-grid">
        <div className="controls">
          <h2>Equation Input</h2>

          <label>
            Enter expression y =

            <input
              value={eq}
              onChange={(e) => {
                setEq(e.target.value);
                setError("");
              }}
            />
          </label>

          <p className="hint">
            Example: x^2 - 2
            <br />
            Use x, numbers, +, -, *, /,
            powers and parentheses.
          </p>

          <h3>Try Examples</h3>

          <div className="presets">
            {[
              "x^2 - 2",
              "x^2",
              "2*x + 1",
              "x^3 - x",
            ].map((v) => (
              <button
                key={v}
                onClick={() => setEq(v)}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="result">
            <h3>Graph Information</h3>

            <p>
              The graph updates as you change
              the mathematical expression.
            </p>
          </div>
        </div>

        <div className="visualization-panel">
          <div className="visualization-title">
            <h2>Equation Graph</h2>
            <span>LIVE GRAPH</span>
          </div>

          <CanvasPlot
            matrix={A}
            equation={equationResult.equation}
            mode="equation"
          />
        </div>
      </div>
    </section>
  );

  // ========================================
  // LEARNING PAGE
  // ========================================

  const LearnPage = () => {
    const current = topics[learnTopic];
    const topicNames = Object.keys(topics);
    const currentIndex = topicNames.indexOf(learnTopic);

    return (
      <section className="learning-page">
        <div className="learning-intro">
          <div>
            <p className="eyebrow">
              LINEAR LAB / LEARNING CENTRE
            </p>

            <h1>Learn Linear Algebra.</h1>

            <p>
              Build your understanding from fundamental concepts
              to advanced mathematical applications.
            </p>
          </div>

          <div className="learning-count">
            <strong>09</strong>
            <span>Learning Modules</span>
          </div>
        </div>

        <div className="learning-layout">
          <aside className="learning-sidebar">
            <p className="sidebar-heading">COURSE CONTENT</p>

            <div className="topic-progress">
              <div
                style={{
                  width: `${((currentIndex + 1) / topicNames.length) * 100}%`,
                }}
              />
            </div>

            <p className="progress-label">
              Topic {currentIndex + 1} of {topicNames.length}
            </p>

            {topicNames.map((topic, index) => (
              <button
                key={topic}
                className={
                  learnTopic === topic
                    ? "learning-topic active-topic"
                    : "learning-topic"
                }
                onClick={() => {
                  setLearnTopic(topic);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <span className="topic-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="topic-name">{topic}</span>

                {learnTopic === topic && (
                  <span className="topic-arrow">→</span>
                )}
              </button>
            ))}
          </aside>

          <article className="learning-content">
            <div className="lesson-header">
              <span className="module-tag">
                {current.category}
              </span>

              <h1>{current.title}</h1>
              <p>{current.subtitle}</p>
            </div>

            <div className="lesson-body">
              {current.sections.map((section, index) => (
                <section
                  className="concept-section"
                  key={section.heading}
                >
                  <div className="concept-heading">
                    <span>
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h2>{section.heading}</h2>
                  </div>

                  <p>{section.content}</p>
                </section>
              ))}

              <div className="concept-formula">
                <span>IMPORTANT FORMULA</span>
                <div>{current.formula}</div>
              </div>

              <div className="example-box">
                <span>SOLVED EXAMPLE</span>

                <h2>Let's understand with an example</h2>

                <p>{current.example}</p>
              </div>

              {current.applications && (
                <div className="application-box">
                  <span>REAL-WORLD APPLICATIONS</span>
                  <p>{current.applications}</p>
                </div>
              )}
            </div>

            <div className="lesson-navigation">
              <button
                onClick={() => {
                  if (currentIndex > 0) {
                    setLearnTopic(topicNames[currentIndex - 1]);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                disabled={currentIndex === 0}
              >
                ← Previous Topic
              </button>

              <span>
                {currentIndex + 1} / {topicNames.length}
              </span>

              <button
                onClick={() => {
                  if (currentIndex < topicNames.length - 1) {
                    setLearnTopic(topicNames[currentIndex + 1]);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                disabled={currentIndex === topicNames.length - 1}
              >
                Next Topic →
              </button>
            </div>
          </article>
        </div>
      </section>
    );
  };

  // ========================================
  // MAIN APPLICATION
  // ========================================

  return (
    <div className="app">
      {Header()}

      <main>
        {page === "Home" && HomePage()}

        {page === "Modules" && ModulesPage()}

        {page === "Learn" && LearnPage()}

        {page === "Transformation" && TransformationPage()}

        {page === "Determinant" && DeterminantPage()}

        {page === "Matrix Multiplication" && MultiplicationPage()}

        {page === "Equations" && EquationsPage()}
      </main>

      <footer className="app-footer">
        <span>∑ LINEAR LAB</span>

        <span>
          Pedagogical Visualization Tool for Linear Algebra
        </span>

        <span>Interactive Learning Experience</span>
      </footer>
    </div>
  );
}