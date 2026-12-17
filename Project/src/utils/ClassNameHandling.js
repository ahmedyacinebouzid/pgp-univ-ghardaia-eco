// Fixed mapping for letters and numbers
const fixedMap = {
  a: "X7fT3kL1",
  b: "Q2wR8eY9",
  c: "M4nB6vC0",
  d: "A9sD1fG3",
  e: "H2jK5lP8",
  f: "Z0xC3vB7",
  g: "R1tY6uI2",
  h: "E8wQ4rT5",
  i: "O9pL2kJ6",
  j: "N3mB7vH0",
  k: "U6yT1rE4",
  l: "S8dF2gH9",
  m: "C5vB0nM3",
  n: "K2jH6lG1",
  o: "P7oI3uY8",
  p: "Q1wE5rT3",
  q: "L9kJ2hG7",
  r: "T4yU8iO2",
  s: "V3cB6nM9",
  t: "F2dG5hJ8",
  u: "G7hJ1kL8",
  v: "B0nM3vC5",
  w: "Y8uI2oP6",
  x: "H1gF4dS7",
  y: "J9kL2pO5",
  z: "M3nB6vC0",
  A: "Q1wE5rT2",
  B: "R2tY6uI3",
  C: "S3dF7gH4",
  D: "T4yU8iO1",
  E: "U5iO9pL2",
  F: "V6oP3uY7",
  G: "W7pL1kJ6",
  H: "X8kJ2hG5",
  I: "Y9uI2oP6",
  J: "Z0oP3uY7",
  K: "A1sD5fG2",
  L: "B2dF6hJ3",
  M: "C3vB7nM0",
  N: "D4nM8vC1",
  O: "E5mB9vH2",
  P: "F6bN0mM3",
  Q: "G7hJ1kL4",
  R: "H8jK2lG5",
  S: "I9kL3pO6",
  T: "J0pO4uY7",
  U: "K1jH5lG2",
  V: "L2kJ6hG3",
  W: "M3nB7vC0",
  X: "N4mB8vH1",
  Y: "O5pL9kJ2",
  Z: "P6oI0uY3",
  0: "A1B2C3D4",
  1: "E5F6G7H8",
  2: "I9J0K1L2",
  3: "M3N4O5P6",
  4: "Q7R8S9T0",
  5: "U1V2W3X4",
  6: "Y5Z6A7B8",
  7: "C9D0E1F2",
  8: "G3H4I5J6",
  9: "K7L8M9N0",
};

// Reverse mapping for decryption
const reverseMap = {};
for (const [k, v] of Object.entries(fixedMap)) {
  reverseMap[v] = k;
}

// Encrypt with separator
export function encrypt(text) {
  return text
    .split("")
    .map((c) => (fixedMap[c] ? fixedMap[c] : c))
    .join("chh");
}

// Decrypt using separator
export function decrypt(text) {
  return text
    .split("chh")
    .map((chunk) => (reverseMap[chunk] ? reverseMap[chunk] : chunk))
    .join("");
}

//-S8dF2gH9chhX7fT3kL1chhQ2wR8eY9chhP7oI3uY8chhI9J0K1L2
