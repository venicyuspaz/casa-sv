"use strict";
(() => {
  // Ordem de evolução da planta. A última etapa é a atual. Ver VERSOES.md.
  const stages = [
    {
      id: "G", title: "Leitura e visitas",
      change: "O canto de leitura se abria para a sala e podia receber hóspedes. Havia uma segunda mesa entre a lavanderia e a ilha.",
      day: "Canto de leitura com sofá e mesa de centro",
      guests: "Quarto de visitas com cama e painéis fechados"
    },
    {
      id: "G2", title: "Brinquedoteca",
      change: "O quarto e o banheiro ficaram menores. O sofá-cama deixou o centro livre para brincar e os painéis dão privacidade às visitas.",
      day: "Brinquedoteca aberta para a sala, ao lado do banheiro compacto",
      guests: "Sofá-cama aberto e painéis fechados ao lado do banheiro compacto"
    },
    {
      id: "G3", title: "Lavanderia e depósito",
      change: "A lavanderia ganhou espaço com a retirada da segunda mesa. A bancada e o depósito ficam frente a frente, com passagem para a lateral.",
      day: "Brinquedoteca aberta e lavanderia ampliada junto à cozinha com ilha",
      guests: "Sofá-cama aberto, painéis fechados e lavanderia ampliada junto à ilha"
    }
  ];
  const current = stages.at(-1);
  document.querySelectorAll("[data-current]").forEach(el => el.textContent = current.id);
  const params = new URLSearchParams(location.search);
  let selected = stages.find(stage => stage.id === params.get("versao")) || current;
  let guests = params.get("uso") === "visitas";
  const dialog = $("versionViewer");
  const switches = document.querySelectorAll(".version-switch");
  const modes = document.querySelectorAll(".use-switch");

  function showPlan(img, stage) {
    const file = stage.id.toLowerCase() + (guests ? "-visitas" : "");
    const src = "versoes/" + file + ".webp";
    if (img.getAttribute("src") !== src) img.src = src;
    img.alt = stage.id + " · " + (guests ? stage.guests : stage.day) + ".";
  }

  function update() {
    const query = new URLSearchParams();
    if (selected !== current) query.set("versao", selected.id);
    if (guests) query.set("uso", "visitas");
    $("versoes").dataset.share = (query.toString() ? "?" + query : "") + "#versoes";
    modes.forEach(group => {
      group.children[0].setAttribute("aria-pressed", !guests);
      group.children[1].setAttribute("aria-pressed", guests);
    });
    stages.forEach((stage, i) => {
      switches.forEach(group => group.children[i].setAttribute("aria-pressed", stage === selected));
      const article = $("versionGrid").children[i];
      article.classList.toggle("selected", stage === selected);
      showPlan(article.querySelector("img"), stage);
    });
    if (dialog.open) {
      showPlan($("versionImage"), selected);
      $("versionName").textContent = selected.id + " · " + selected.title;
    }
  }

  stages.forEach(stage => {
    switches.forEach(group => {
      const button = document.createElement("button");
      button.textContent = stage.id + (stage === current ? " · Atual" : "");
      button.onclick = () => { selected = stage; update(); };
      group.append(button);
    });
    const article = document.createElement("article");
    article.innerHTML = `
      <h3><span>${stage.id}</span>${stage.title}${stage === current ? "<small>Atual</small>" : ""}</h3>
      <button class="version-plan" aria-haspopup="dialog" aria-label="Ampliar ${stage.id} · ${stage.title}">
        <img width="1120" height="896" loading="lazy" alt="">
        <span class="expand">${icon("expand")}</span>
      </button>
      <p>${stage.change}</p>`;
    article.querySelector("button").onclick = () => {
      selected = stage;
      video.pause();
      dialog.showModal();
      update();
    };
    $("versionGrid").append(article);
  });
  modes.forEach(group => {
    group.children[0].onclick = () => { guests = false; update(); };
    group.children[1].onclick = () => { guests = true; update(); };
  });
  $("closeVersion").onclick = () => dialog.close();
  // Manter a mesma área em foco ao trocar de planta durante a ampliação.
  const zoom = $("versionZoom"), stage = $("versionStage");
  zoom.onclick = event => {
    const before = zoom.getBoundingClientRect();
    const x = event.detail ? (event.clientX - before.left) / before.width : .5;
    const y = event.detail ? (event.clientY - before.top) / before.height : .5;
    zoom.setAttribute("aria-pressed", zoom.getAttribute("aria-pressed") !== "true");
    stage.scrollLeft = zoom.clientWidth * x - stage.clientWidth / 2;
    stage.scrollTop = zoom.clientHeight * y - stage.clientHeight / 2;
  };
  dialog.addEventListener("close", () => {
    zoom.setAttribute("aria-pressed", "false");
    if (matchMedia("(max-width: 900px)").matches)
      $("versionGrid").querySelector(".selected button").focus({preventScroll:true});
  });
  dialog.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const offset = e.key === "ArrowRight" ? 1 : -1;
    selected = stages[(stages.indexOf(selected) + offset + stages.length) % stages.length];
    update();
  });
  update();
  navPosition();
})();
