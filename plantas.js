"use strict";
(() => {
  const plans = document.querySelector(".plans");
  const sheets = [...plans.querySelectorAll(".sheet")];
  const switches = document.querySelectorAll(".floor-switch button");
  const dialog = $("planViewer"), stage = $("planStage"), image = $("planImage");
  const link = dialog.querySelector(".plan-image-link");
  let level = 0, scale = 1, drag = null;
  const limit = 8;

  function position(nextScale, pointer) {
    if (!dialog.open) return;
    const bounds = stage.getBoundingClientRect(), old = image.getBoundingClientRect();
    const px = pointer ? pointer.clientX - bounds.left : stage.clientWidth / 2;
    const py = pointer ? pointer.clientY - bounds.top : stage.clientHeight / 2;
    const x = old.width ? (px + bounds.left - old.left) / old.width : .5;
    const y = old.height ? (py + bounds.top - old.top) / old.height : .5;
    const preview = sheets[level].querySelector("img");
    const aspect = Number(preview.getAttribute("width")) / Number(preview.getAttribute("height"));
    scale = Math.min(limit, Math.max(1, nextScale));
    const fit = Math.min(stage.clientWidth - 16, (stage.clientHeight - 16)*aspect);
    image.style.width = fit * scale + "px";
    image.style.height = fit * scale / aspect + "px";
    stage.scrollLeft = image.clientWidth * x - px;
    stage.scrollTop = image.clientHeight * y - py;
    stage.classList.toggle("magnified", scale > 1);
    $("zoomLevel").textContent = Math.round(scale * 100) + "%";
    $("zoomOut").disabled = scale === 1;
    $("zoomIn").disabled = scale === limit;
  }

  function chooseFloor(i) {
    level = i;
    plans.dataset.level = String(i);
    switches.forEach(b => b.setAttribute("aria-pressed",Number(b.dataset.floor) === i));
    if (!dialog.open) return;
    const sheet = sheets[i];
    image.alt = sheet.querySelector("img").alt;
    image.src = link.href = sheet.href;
    link.download = i ? "Casa-SV-G3-Superior.jpg" : "Casa-SV-G3-Terreo.jpg";
    position(1);
  }

  switches.forEach(b => b.addEventListener("click", () => chooseFloor(Number(b.dataset.floor))));
  plans.querySelectorAll("[data-chapter]").forEach(b => {
    b.addEventListener("click", () => go(Number(b.dataset.chapter), true));
  });
  sheets.forEach((sheet,i) => sheet.addEventListener("click", e => {
    if (e.ctrlKey || e.shiftKey || e.metaKey || !dialog.showModal) return;
    e.preventDefault();
    video.pause();
    dialog.showModal();
    chooseFloor(i);
  }));
  $("closePlan").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    if (phone.matches) sheets[level].focus({preventScroll:true});
  });
  $("zoomOut").onclick = () => position(scale / 1.5);
  $("zoomIn").onclick = () => position(scale * 1.5);
  $("fitPlan").onclick = () => position(1);
  dialog.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "+" || e.key === "=") position(scale * 1.5);
    if (e.key === "-") position(scale / 1.5);
    if (e.key === "0") position(1);
  });
  new ResizeObserver(() => position(scale)).observe(stage);

  // O navegador cuida do toque. Com o mouse, arraste a folha ampliada.
  image.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0 || scale === 1) return;
    image.setPointerCapture(e.pointerId);
    drag = {x:e.clientX + stage.scrollLeft, y:e.clientY + stage.scrollTop};
    stage.classList.add("drag");
  });
  image.addEventListener("pointermove", e => {
    if (!drag) return;
    stage.scrollLeft = drag.x - e.clientX;
    stage.scrollTop = drag.y - e.clientY;
  });
  image.addEventListener("lostpointercapture", () => {
    drag = null;
    stage.classList.remove("drag");
  });
  image.addEventListener("click", e => {
    if (scale === 1) position(2,e);
  });
  image.addEventListener("dblclick", () => position(1));
})();
