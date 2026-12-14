import de from "./de.json";
const phrases = new RegExp(
  Object.keys(de)
    .sort((a, b) => b.length - a.length)
    .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|"),
  "g",
);
export function language(preference) {
  document.documentElement.lang =
    preference ||
    (navigator.language.toLowerCase().startsWith("de") ? "de" : "en");
}
export function local(text) {
  return document.documentElement.lang === "de"
    ? text.replace(phrases, (key) => de[key])
    : text;
}
export function translateUI(root) {
  if (document.documentElement.lang !== "de") return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) walk.currentNode.data = local(walk.currentNode.data);
}
