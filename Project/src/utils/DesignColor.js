export const DesignColor = "#84b7e6 ";
export const whitetext = "#F9F9F9";
export const blacktext = "#454545";
export const BoxColor = "#FFBEBC";

//--------------- primary color

export const StorPrimColor = (color) => {
  localStorage.setItem("primarycolor", color);
};

export const getPrimColor = () => {
  return localStorage.getItem("primarycolor");
};
export function lightenColor(hex, percent) {
  // Remove "#" if present
  hex = hex.replace(/^#/, "");

  // Parse R, G, B components
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Blend each channel with white
  const newR = Math.min(255, Math.round(r + (255 - r) * (percent / 100)));
  const newG = Math.min(255, Math.round(g + (255 - g) * (percent / 100)));
  const newB = Math.min(255, Math.round(b + (255 - b) * (percent / 100)));

  // Convert back to hex and return
  const toHex = (c) => c.toString(16).padStart(2, "0");
  return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
}
