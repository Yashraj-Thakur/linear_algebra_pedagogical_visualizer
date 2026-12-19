// ==========================================
// 1. PARSE MATRIX
// ==========================================

export function parseMatrix(text) {
  const rows = text
    .trim()
    .split(/[;\n]+/)
    .map(row => row.trim())
    .filter(Boolean);

  const matrix = rows.map(row =>
    row
      .replace(/[\[\]]/g, "")
      .trim()
      .split(/[,\s]+/)
      .filter(Boolean)
      .map(Number)
  );

  if (
    !matrix.length ||
    matrix.some(row =>
      !row.length ||
      row.some(num => !Number.isFinite(num))
    )
  ) {
    throw new Error(
      "Enter numeric matrix rows, e.g. 1 2; 3 4"
    );
  }

  const columns = matrix[0].length;

  if (matrix.some(row => row.length !== columns)) {
    throw new Error(
      "Every matrix row must have the same number of columns."
    );
  }

  return matrix;
}


// ==========================================
// 2. MATRIX MULTIPLICATION
// ==========================================

export function multiply(A, B) {
  if (A[0].length !== B.length) {
    throw new Error(
      "Columns of A must equal rows of B."
    );
  }

  return A.map(row =>
    B[0].map((_, column) => {
      let sum = 0;

      for (let k = 0; k < row.length; k++) {
        sum += row[k] * B[k][column];
      }

      return sum;
    })
  );
}


// ==========================================
// 3. DETERMINANT
// ==========================================

export function determinant(A) {
  const size = A.length;

  if (size !== A[0].length) {
    throw new Error(
      "Determinant requires a square matrix."
    );
  }

  // 1x1 matrix
  if (size === 1) {
    return A[0][0];
  }

  // 2x2 matrix
  if (size === 2) {
    return (
      A[0][0] * A[1][1] -
      A[0][1] * A[1][0]
    );
  }

  // 3x3 matrix
  if (size === 3) {
    return (
      A[0][0] * (
        A[1][1] * A[2][2] -
        A[1][2] * A[2][1]
      ) -
      A[0][1] * (
        A[1][0] * A[2][2] -
        A[1][2] * A[2][0]
      ) +
      A[0][2] * (
        A[1][0] * A[2][1] -
        A[1][1] * A[2][0]
      )
    );
  }

  // Larger matrices: Gaussian elimination

  const M = A.map(row => [...row]);
  let det = 1;

  for (let i = 0; i < size; i++) {

    // Find the best pivot
    let pivot = i;

    for (let r = i + 1; r < size; r++) {
      if (
        Math.abs(M[r][i]) >
        Math.abs(M[pivot][i])
      ) {
        pivot = r;
      }
    }

    // Singular matrix
    if (Math.abs(M[pivot][i]) < 1e-12) {
      return 0;
    }

    // Swap rows
    if (pivot !== i) {
      [M[pivot], M[i]] = [M[i], M[pivot]];
      det *= -1;
    }

    const value = M[i][i];
    det *= value;

    // Eliminate lower rows
    for (let r = i + 1; r < size; r++) {
      const factor = M[r][i] / value;

      for (let c = i + 1; c < size; c++) {
        M[r][c] -= factor * M[i][c];
      }
    }
  }

  return det;
}


// ==========================================
// 4. 2D MATRIX TRANSFORMATION
// ==========================================

export function transform2D(A, [x, y]) {
  if (
    A.length !== 2 ||
    A[0].length !== 2
  ) {
    throw new Error(
      "Visualization requires a 2×2 matrix."
    );
  }

  const newX = A[0][0] * x + A[0][1] * y;
  const newY = A[1][0] * x + A[1][1] * y;

  return [newX, newY];
}


// ==========================================
// 5. MATRIX MULTIPLICATION STEPS
// ==========================================

export function multiplySteps(A, B) {
  if (A[0].length !== B.length) {
    throw new Error(
      "Matrix dimensions do not match."
    );
  }

  const steps = [];

  for (let i = 0; i < A.length; i++) {

    for (let j = 0; j < B[0].length; j++) {

      const terms = A[i]
        .map((value, k) => `${value} × ${B[k][j]}`)
        .join(" + ");

      const result = A[i].reduce(
        (sum, value, k) =>
          sum + value * B[k][j],
        0
      );

      steps.push(
        `C[${i + 1},${j + 1}] = ${terms} = ${result}`
      );
    }
  }

  return steps;
}


// ==========================================
// 6. SAFE EQUATION PARSER
// ==========================================

export function safeEquation(expr) {

  // Clean the equation
  const clean = expr
    .replace(/\s/g, "")
    .replace(/\*\*/g, "^");

  // Allow only mathematical characters
  if (!/^[0-9xX+\-*/().^%]+$/.test(clean)) {
    throw new Error(
      "Use x, numbers and + - * / ^ parentheses only."
    );
  }

  const js = clean
    .replace(/[xX]/g, "x")
    .replace(/\^/g, "**");

  // Split equation into tokens
  const tokens = js.match(
    /(?:\d+(?:\.\d*)?|\.\d+)|x|[()+\-*/%]|\*\*/g
  );

  if (!tokens || tokens.join("") !== js) {
    throw new Error("Invalid equation syntax.");
  }

  let position = 0;

  // Read numbers, x and parentheses
  function primary() {
    const token = tokens[position++];

    if (token === "(") {
      const value = add();

      if (tokens[position++] !== ")") {
        throw new Error("Missing closing parenthesis");
      }

      return value;
    }

    if (token === "x") {
      return x => x;
    }

    if (token === "-" || token === "+") {
      const value = primary();

      return x =>
        token === "-" ? -value(x) : value(x);
    }

    if (
      !token ||
      !Number.isFinite(Number(token))
    ) {
      throw new Error(
        "Expected a number, x or parenthesis"
      );
    }

    return () => Number(token);
  }

  // Handle powers
  function power() {
    let a = primary();

    if (tokens[position] === "**") {
      position++;

      const b = primary();
      const previous = a;

      a = x => previous(x) ** b(x);
    }

    return a;
  }

  // Handle multiplication and division
  function multiplyDivide() {
    let a = power();

    while (
      ["*", "/", "%"].includes(tokens[position])
    ) {
      const operator = tokens[position++];
      const b = power();
      const previous = a;

      a = x => {
        if (operator === "*") {
          return previous(x) * b(x);
        }

        if (operator === "/") {
          return previous(x) / b(x);
        }

        return previous(x) % b(x);
      };
    }

    return a;
  }

  // Handle addition and subtraction
  function add() {
    let a = multiplyDivide();

    while (
      ["+", "-"].includes(tokens[position])
    ) {
      const operator = tokens[position++];
      const b = multiplyDivide();
      const previous = a;

      a = x =>
        operator === "+"
          ? previous(x) + b(x)
          : previous(x) - b(x);
    }

    return a;
  }

  const equation = add();

  if (position !== tokens.length) {
    throw new Error("Unexpected expression token");
  }

  return equation;
}