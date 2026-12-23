"use strict";
const $ = id => document.getElementById(id);
const video = $("film"), list = $("list"), cover = $("cover");
const gallery = $("photos"), viewer = $("viewer");
const tabs = Array.from(document.querySelectorAll(".tabs button"));
const narrow = matchMedia("(max-width: 960px)");
const phone = matchMedia("(max-width: 740px)");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const icon = name => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
const two = value => String(value).padStart(2, "0");
const stamp = sec => {
  const seconds = Math.round(sec);
  return two(Math.floor(seconds/60)) + ":" + two(seconds%60);
};
const full = slug => "fotos/" + slug + ".webp";
const small = slug => "fotos/capas/" + slug + ".webp";
const media = slug => small(slug) + " 640w, " + full(slug) + " 1920w";
const category = i => i === 24 || i < 2 ? 0 : i < 9 ? 1 : i < 13 ? 2 : 3;
const reducedScroll = () => motion.matches ? "auto" : "smooth";

// Manter a seção indicada no menu em sincronia com a leitura.
const navLinks = Array.from(document.querySelectorAll("nav a"));
function navPosition() {
  const sections = navLinks.map(a => document.querySelector(a.hash));
  let current = 0;
  const line = Math.max(122, innerHeight * .28);
  sections.forEach((el, i) => { if (el.getBoundingClientRect().top <= line) current = i; });
  if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 3) current = sections.length - 1;
  navLinks.forEach((a, i) => {
    if (i === current) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", navPosition, {passive:true});
addEventListener("resize", navPosition);
const download = $("download");
document.addEventListener("click", e => {
  if (!download.contains(e.target) || e.target.closest("a")) download.open = false;
});
document.addEventListener("focusin", e => {
  if (!download.contains(e.target)) download.open = false;
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && download.open) {
    download.open = false;
    download.querySelector("summary").focus();
  }
});
let noticeTimer;
$("copyLink").onclick = async () => {
  const section = document.querySelector('nav a[aria-current]')?.hash;
  const [suffix, label] = section === "#versoes" ? [$("versoes").dataset.share, "das versões"] :
    section === "#plantas" ? ["#plantas", "das plantas"] : ["", "do passeio"];
  const url = document.querySelector('link[rel="canonical"]').href + suffix;
  try {
    await navigator.clipboard.writeText(url);
    $("notice").textContent = "Link " + label + " copiado";
    $("notice").hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => $("notice").hidden = true, 2350);
  } catch { window.prompt("Copie o link " + label,url); }
};

// Vídeo, seleção por capítulo e atalhos.
let active = -1;
const rows = chapters.map(([sec,title,slug], i) => {
  const b = document.createElement("button");
  b.innerHTML = '<span class="thumb"><img alt="" width="192" height="108" src="fotos/mini/' + slug + '.webp">' +
    icon("play") + '</span><span>' + title + '</span><time>' + stamp(sec) + '</time>';
  b.setAttribute("aria-label", title + " • " + stamp(sec));
  b.onclick = () => go(i);
  list.append(b);
  return b;
});
function follow(force = false) {
  if (list.classList.contains("all") || active < 0) return;
  const row = rows[active], box = row.getBoundingClientRect(), area = list.getBoundingClientRect();
  if (narrow.matches) {
    if (box.left < area.left - 1 || box.right > area.right + 1 || force) {
      list.scrollLeft += box.left - area.left;
    }
  } else if (box.top < area.top || box.bottom > area.bottom || force) {
    list.scrollTop += box.top - area.top - (force ? 0 : area.height * .32);
  }
}
function select(i, force = false) {
  if (i === active && !force) return;
  active = i;
  $("index").textContent = two(i+1) + " / " + chapters.length;
  $("name").textContent = chapters[i][1];
  $("note").textContent = chapters[i][3];
  $("prev").disabled = !i;
  $("next").disabled = i === rows.length-1;
  rows.forEach((el,n) => el.setAttribute("aria-current", n === i));
  tabs.forEach((el,j) => el.setAttribute("aria-pressed", j === category(i)));
  follow(force);
}
function expandChapters(open) {
  $("allChapters").setAttribute("aria-expanded",open);
  $("allChapters").querySelector("span").textContent = open ? "Recolher" : "Ver os 25";
  list.classList.toggle("all", open);
  if (!open) follow(true);
}
$("allChapters").onclick = () => expandChapters(!list.classList.contains("all"));
narrow.addEventListener("change", () => expandChapters(false));
// Manter linhas inteiras visíveis ao lado do vídeo.
new ResizeObserver(() => {
  if (narrow.matches) return;
  const height = list.clientHeight;
  if (!height) return;
  const ideal = Math.min(87,Math.max(62,innerWidth*.051));
  const lines = Math.max(1, Math.round((height+4)/ideal));
  list.style.setProperty("--row", ((height+4)/lines - 4) + "px");
  follow();
}).observe(list);
video.controls = false;
cover.hidden = false;
let pendingTime = null;
function start() {
  video.play().catch(err => {
    if (err.name !== "AbortError") {
      video.controls = true;
      cover.hidden = true;
    }
  });
}
function go(i, jump = false) {
  if (i < 0 || i >= rows.length) return;
  const collapsed = list.classList.contains("all");
  if (collapsed) expandChapters(false);
  select(i, jump || collapsed);
  pendingTime = video.readyState ? null : chapters[i][0];
  video.currentTime = chapters[i][0];
  start();
  const screen = video.getBoundingClientRect();
  if (jump || collapsed || screen.top < document.querySelector(".site-head").getBoundingClientRect().bottom - 5 || screen.bottom > innerHeight) {
    if (location.hash && location.hash !== "#passeio") history.replaceState(null,"","#passeio");
    $("passeio").scrollIntoView({block:"start"});
    if (jump || collapsed) video.focus({preventScroll:true});
  }
}
tabs.forEach(b => b.onclick = () => go(Number(b.dataset.i), true));
$("prev").onclick = () => go(active-1);
$("next").onclick = () => go(active+1);
cover.onclick = () => {
  if (innerHeight < 541 && innerWidth > innerHeight) video.scrollIntoView({block:"center"});
  start();
};
video.onloadedmetadata = () => {
  if (pendingTime !== null) { video.currentTime = pendingTime; pendingTime = null; }
};
video.onplaying = () => { cover.hidden = true; video.controls = true; };
video.ontimeupdate = () => {
  if (pendingTime !== null || video.seeking) return;
  let i = chapters.length-1;
  while (i > 0 && chapters[i][0] > video.currentTime + .007) i--;
  select(i);
};
video.onended = () => {
  video.controls = false; video.currentTime = 0;
  select(0,true); cover.hidden = false;
};
video.onerror = () => { $("err").hidden = false; };
if (video.error) video.onerror();
$("retry").onclick = () => { $("err").hidden = true; video.load(); go(active); };
select(0);

// A mesma seleção alimenta a faixa de fotos e o modo ampliado.
let expanded = false, shown = photos, currentPhoto = 0, slides = photos;
$("photoCount").textContent = photos.length + " fotos";
const categories = ["Todas","Fachada","Térreo","Quintal","Superior"];
const filters = categories.map((title, n) => {
  const b = document.createElement("button");
  b.textContent = title;
  b.onclick = () => renderPhotos(n-1);
  $("filters").append(b);
  return b;
});
function railLimits() {
  $("backPhotos").disabled = gallery.scrollLeft < 2;
  $("morePhotos").disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
}
function renderPhotos(group = -1) {
  shown = photos.filter(([,i]) => group < 0 || category(i) === group);
  filters.forEach((el,i) => el.setAttribute("aria-pressed", i-1 === group));
  $("photoCount").textContent = shown.length + " fotos";
  gallery.replaceChildren(...shown.map(([slug,chapter,title],n) => {
    const b = document.createElement("button");
    b.className = "shot";
    b.setAttribute("aria-label","Ampliar " + title);
    b.innerHTML = '<img width="640" height="360" loading="lazy" src="' + small(slug) +
      '" alt=""><span class="caption">' + title + '</span><span class="expand">' + icon("expand") + '</span>';
    b.onclick = () => showPhoto(n, shown);
    return b;
  }));
  gallery.scrollLeft = 0;
  railLimits();
  navPosition();
}
gallery.addEventListener("scroll",railLimits,{passive:true});
new ResizeObserver(railLimits).observe(gallery);
function stepGallery(dir) {
  const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
  gallery.scrollBy({left:dir * step * Math.max(1, Math.floor((gallery.clientWidth + 3) / step)),behavior:reducedScroll()});
}
$("backPhotos").onclick = () => stepGallery(-1);
$("morePhotos").onclick = () => stepGallery(1);
$("showAll").onclick = () => {
  expanded = !expanded;
  $("galeria").classList.toggle("open-grid", expanded);
  $("showAll").setAttribute("aria-expanded",expanded);
  $("showAll").innerHTML = icon(expanded ? "close" : "grid") + "<span>" + (expanded ? "Recolher" : "Ver todas") + "</span>";
  $("filters").hidden = !expanded;
  renderPhotos();
  $("galeria").scrollIntoView({block:"start"});
};
function showPhoto(n, group) {
  if (group) {
    slides = group;
    $("neighbors").replaceChildren(...group.map(([name, ,label], index) => {
      const b = document.createElement("button");
      b.innerHTML = '<img alt="" loading="lazy" src="'+ small(name) +'">';
      b.setAttribute("aria-label",label);
      b.onclick = () => showPhoto(index);
      return b;
    }));
  }
  currentPhoto = (n + slides.length) % slides.length;
  const [slug,i,title] = slides[currentPhoto];
  $("photoNumber").textContent = two(currentPhoto+1) + " / " + slides.length;
  $("photoTitle").textContent = title;
  $("caption").textContent = chapters[i][3];
  $("bigPhoto").src = full(slug);
  $("bigPhoto").alt = title + " da Casa SV";
  $("watchPhoto").querySelector("span").textContent = "Ver no vídeo · " + stamp(chapters[i][0]);
  if (!viewer.open) {
    video.pause();
    viewer.showModal();
  }
  centerStrip();
}
function centerStrip() {
  const strip = $("neighbors");
  Array.from(strip.children).forEach((b,i) => b.setAttribute("aria-pressed",currentPhoto === i));
  if (!viewer.open || !strip.offsetWidth) return;
  const thumb = strip.children[currentPhoto].getBoundingClientRect();
  strip.scrollLeft += thumb.left-strip.getBoundingClientRect().left+(thumb.width-strip.clientWidth)/2;
}
new ResizeObserver(centerStrip).observe($("neighbors"));
$("prevPhoto").onclick = () => showPhoto(currentPhoto-1);
$("nextPhoto").onclick = () => showPhoto(currentPhoto+1);
$("closePhoto").onclick = () => viewer.close();
$("watchPhoto").onclick = () => { viewer.close(); go(slides[currentPhoto][1],true); };
viewer.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") showPhoto(currentPhoto+1);
  if (e.key === "ArrowLeft") showPhoto(currentPhoto-1);
});
let touchStart;
$("bigPhoto").addEventListener("touchstart", e => { touchStart = e.touches.length === 1 ? e.touches[0].clientX : null; },{passive:true});
$("bigPhoto").addEventListener("touchend", e => {
  if (touchStart === null || e.touches.length) return;
  const delta = e.changedTouches[0].clientX - touchStart;
  if (Math.abs(delta)>45) showPhoto(currentPhoto - Math.sign(delta));
},{passive:true});
renderPhotos();

// No celular, a foto acompanha o texto da decisão aberta.
const choicePhoto = document.querySelector(".dec-photo");
let choice = 0;
const topics = decisions.map(([chapter,slug,title,description],i) => {
  const article = document.createElement("article");
  article.innerHTML = '<h3><button aria-controls="choice-' + i + '"><span>' + two(i+1) +
    '</span>' + title + icon("plus") + '</button></h3><div id="choice-' + i + '"><p>' +
    description + '</p></div>';
  article.querySelector("button").onclick = () => choose(i,true);
  $("choices").append(article);
  return article;
});
function placePhoto() {
  if (phone.matches) $("choice-" + choice).append(choicePhoto);
  else $("choices").before(choicePhoto);
}
function choose(n, userClick = false) {
  if (choice === n && userClick && !$("choice-"+n).hidden) {
    topics[n].querySelector("button").setAttribute("aria-expanded",false);
    $("choice-"+n).hidden = true;
    return;
  }
  choice = n;
  topics.forEach((node,i) => {
    node.querySelector("button").setAttribute("aria-expanded",i===n);
    $("choice-"+i).hidden = i !== n;
  });
  const [i,slug,,,related] = decisions[n];
  const series = [slug, ...related].map(key => photos.find(p => p[0] === key));
  $("viewChoice").onclick = () => showPhoto(0,series);
  $("detailsPhotos").replaceChildren(...series.slice(1).map(([key, ,alt],k) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label","Ampliar " + alt);
    b.innerHTML = '<img width="640" height="360" alt="" loading="lazy" src="' + small(key) + '">';
    b.onclick = () => showPhoto(k+1,series);
    return b;
  }));
  placePhoto();
  $("choiceImage").sizes = phone.matches ? "92vw" : "47vw";
  $("choiceImage").srcset = media(slug);
  $("choiceImage").src = small(slug);
  $("choiceImage").alt = photos.find(p => p[0]===slug)[2];
  $("watchChoice").querySelector("span").textContent = "Ver no vídeo · " + stamp(chapters[i][0]);
  if (userClick) {
    const pos = topics[n].getBoundingClientRect();
    const head = document.querySelector(".site-head").getBoundingClientRect().bottom;
    if (pos.top < head || pos.bottom > innerHeight) {
      topics[n].scrollIntoView({block:"nearest",behavior:reducedScroll()});
      if (pos.top < head) topics[n].scrollIntoView({block:"start"});
    }
  }
}
$("watchChoice").onclick = () => go(decisions[choice][0],true);
phone.addEventListener("change", placePhoto);
choose(0);
navPosition();
