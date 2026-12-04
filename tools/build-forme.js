// Build a static copy of Forme for GitHub Pages.
// Usage: node build-forme.js <networked-media dir> <output dir>
const fs = require("fs"), path = require("path");
const [src, out] = process.argv.slice(2);
const ejs = require(path.join(src, "node_modules/ejs"));
const views = path.join(src, "views"), pub = path.join(src, "public");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// 1. pages
const pages = { landing: "index", gallery: "gallery", "pattern-detail": "pattern-detail", profile: "profile", about: "about" };
const fixLinks = (html) => html
  .replace(/(href|src|action)="\/pattern-detail\?id=/g, '$1="pattern-detail.html?id=')
  .replace(/(href|value)="\/(about|gallery|profile|pattern-detail)"/g, '$1="$2.html"')
  .replace(/href="\/"/g, 'href="index.html"')
  .replace(/(href|src)="\/([\w.-]+\.(css|js))"/g, '$1="$2"')
  .replace(/src="\/images\//g, 'src="images/')
  // uploads are saved on this device (no server on GitHub Pages)
  .replace(/<form class="upload-card" method="POST" action="\/upload" enctype="multipart\/form-data">/g, '<form class="upload-card" data-local-upload>')
  .replace(/<\/form>/g, '</form>\n  <p class="upload-copy upload-note" data-i18n="upload.localNote">Uploads are saved on this device only.</p>')
  .replace(/<script src="pattern.js"><\/script>|<script src="translations.js"><\/script>/, (m) => m) // keep order
  .replace(/<head>/, "<head>\n  <meta charset=\"utf-8\" />")
  .replace(/<\/body>/, '  <script src="local-upload.js"></script>\n</body>');
for (const [view, name] of Object.entries(pages)) {
  const html = ejs.render(fs.readFileSync(path.join(views, view + ".ejs"), "utf8"), { clientPosts: [] }, { filename: path.join(views, view + ".ejs") });
  fs.writeFileSync(path.join(out, name + ".html"), fixLinks(html));
}

// 2. scripts and styles
for (const f of fs.readdirSync(pub)) {
  if (!/\.(js|css)$/.test(f)) continue;
  let s = fs.readFileSync(path.join(pub, f), "utf8");
  s = s.replace(/"\/models\//g, '"models/').replace(/window\.location\.href = '\/'/g, "window.location.href = 'index.html'");
  if (f === "style.css") s = s.replace(/\.gallery-page \.upload-section \{\s*margin-left:\s*900px;\s*\}/, ".gallery-page .upload-section {\n  margin: 0 auto;\n}");
  if (f === "translations.js") {
    s = s.replace("galleryBody: 'Add your finished projects or other crochet experiments to the gallery.',",
      "galleryBody: 'Add your finished projects or other crochet experiments to the gallery.',\n      localNote: 'Uploads are saved on this device only.',");
    s = s.replace("galleryBody: '把你的完成作品或其他钩针项目加入图库。',", "galleryBody: '把你的完成作品或其他钩针项目加入图库。',\n      localNote: '上传的作品只保存在这台设备上。',");
  }
  fs.writeFileSync(path.join(out, f), s);
}
fs.cpSync(path.join(pub, "models"), path.join(out, "models"), { recursive: true });
fs.writeFileSync(path.join(out, "local-upload.js"), fs.readFileSync(path.join(__dirname, "local-upload.js")));
console.log("built", fs.readdirSync(out).join(" "));
