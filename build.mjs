import fs from "node:fs";
import { build } from "esbuild";
const js = await build({
  entryPoints: ["game.js"],
  bundle: true,
  write: false,
  minify: true,
  define: { TEST: JSON.stringify(process.argv.includes("--test")) },
});
let extra = fs.readFileSync("skin.css", "utf8");
for (const [family, slug, weight] of [
  ["Lilita", "lilita-one", 400],
  ["Fredoka", "fredoka", 600],
]) {
  const dir = "node_modules/@fontsource/" + slug;
  const font = fs.readFileSync(
    dir + "/files/" + slug + "-latin-" + weight + "-normal.woff2",
    "base64",
  );
  extra +=
    "/*" +
    fs.readFileSync(dir + "/LICENSE", "utf8") +
    "*/@font-face{font-family:" +
    family +
    ";src:url(data:font/woff2;base64," +
    font +
    ");font-weight:" +
    weight +
    "}";
}
const license = fs.readFileSync("node_modules/three/LICENSE", "utf8");
fs.writeFileSync(
  process.argv.includes("--test") ? "test.html" : "Bloomguard.html",
  fs
    .readFileSync("index.html", "utf8")
    .replace("</style>", () => extra + "</style>")
    .replace(
      "<!--game-->",
      () =>
        "<script>/*" +
        license +
        "*/\n" +
        js.outputFiles[0].text.replaceAll("</script", "<\\/script") +
        "</script>",
    ),
);
