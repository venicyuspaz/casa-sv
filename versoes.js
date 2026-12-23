"use strict";
(() => {
  // Ordem de publicação. A versão mais recente sempre ocupa a raiz do site.
  const versions = ["G3"];
  const latest = versions.at(-1);
  const root = new URL(".", document.currentScript.src);
  const folder = id => id === latest ? "" : "versoes/" + id.toLowerCase() + "/";
  const here = new URL(".", location.href).href;
  const current = versions.find(id => new URL(folder(id), root).href === here) || latest;
  const selector = document.getElementById("version");

  for (const id of versions.slice().reverse()) {
    selector.add(new Option(id === latest ? id + " · Latest" : id, id, id === current, id === current));
  }
  document.querySelector("[data-current]").textContent = current;
  window.addEventListener("pageshow", () => { selector.value = current; });
  selector.addEventListener("change", () => {
    if (selector.value === current) return;
    const target = new URL(folder(selector.value), root);
    if (target.protocol === "file:") target.pathname += "index.html";
    target.hash = document.querySelector("nav a[aria-current]")?.hash || "";
    location.assign(target);
  });
})();
