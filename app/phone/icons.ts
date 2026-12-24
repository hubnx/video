const paths = {
  play: "M8 5.2v13.6l11-6.8z",
  pause: "M9 6v12M15 6v12",
  undo: "M8 5 4 9l4 4M4 9h9a5 5 0 0 1 0 10H9",
  redo: "M16 5l4 4-4 4M20 9h-9a5 5 0 0 0 0 10h4",
  split: "M12 4v16M8 8l-4 4 4 4M16 8l4 4-4 4",
  cutLeft: "M12 4v16M12 8h8v8h-8",
  cutRight: "M12 4v16M12 8H4v8h8",
  deletePiece: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12",
  pauses: "M4 9v6M7 6v12M17 6v12M20 9v6M11 12h.01M13 12h.01",
  shape: "M9 4h6v16H9z",
  menu: "",
};
const dashed = { cutLeft: "M9 8H4v8h5", cutRight: "M15 8h5v8h-5", shape: "M6 7H3v10h3M18 7h3v10h-3" };

export function icon(name: keyof typeof paths) {
  const node = (tag: string) => document.createElementNS("http://www.w3.org/2000/svg", tag);
  const svg = node("svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  function path(d: string) {
    const line = node("path");
    line.setAttribute("d", d);
    svg.append(line);
    return line;
  }
  if (name === "menu") {
    for (const x of [5, 12, 19]) {
      const dot = node("circle");
      dot.setAttribute("cx", String(x));
      dot.setAttribute("cy", "12");
      dot.setAttribute("r", "1.6");
      svg.append(dot);
    }
  } else {
    const line = path(paths[name]);
    if (name === "play") line.setAttribute("fill", "currentColor");
    if (name === "pause") line.setAttribute("stroke-width", "3");
    if (name in dashed) path(dashed[name as keyof typeof dashed]).setAttribute("stroke-dasharray", "2 3");
  }
  return svg;
}
