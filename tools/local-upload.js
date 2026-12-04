// GitHub Pages has no server, so uploads are kept in this browser (localStorage).
(function () {
  const KEY = "formeLocalPosts";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // shrink the photo so it fits in browser storage
  function toSmallImage(file) {
    return new Promise((resolve) => {
      if (!file) return resolve(null);
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
  }

  function render() {
    const grid = document.querySelector(".gallery-grid");
    if (!grid) return;
    grid.innerHTML = load().map((p) => `
      <article class="post">
        <span class="date">${esc(p.date)}</span>
        ${p.image ? `<img src="${p.image}" alt="">` : ""}
        <div class="project-info">
          <p class="project-text">${esc(p.text)}</p>
          <span class="project-author">by ${esc(p.author || "Anonymous")}</span>
          <p class="project-desc">${esc(p.description || "No description yet.")}</p>
        </div>
      </article>`).join("");
  }

  document.querySelectorAll("form[data-local-upload]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const file = form.querySelector('input[type="file"]').files[0];
      const now = new Date();
      const post = { text: d.get("text"), author: d.get("author"), description: d.get("description"), date: now.toLocaleString(), timestamp: now.getTime(), image: await toSmallImage(file) };
      const posts = load(); posts.push(post);
      try { localStorage.setItem(KEY, JSON.stringify(posts)); }
      catch (err) { alert("This photo is too big to save. Try a smaller one."); return; }
      window.location.href = d.get("redirectTo") || "gallery.html";
    });
  });
  render();
})();
