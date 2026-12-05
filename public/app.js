// DzatAi Style Studio — frontend
// Talks to the server only. The Clothsy API key never reaches this code.
"use strict";

const U = (id, w = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

// Demo rack: real public garment photos (Unsplash). The Clothsy API accepts
// public HTTPS image URLs, so these work as live try-on garments too.
const GARMENTS = [
  { id: "leather-jacket", name: "Cropped leather jacket", price: "$89", cat: "Outerwear",
    title: "Cropped leather jacket", img: U("1551028719-00167b16eac5") },
  { id: "white-tee", name: "Classic white tee", price: "$25", cat: "Tops",
    title: "Classic white t-shirt", img: U("1521572163474-6864f9cf17ab") },
  { id: "hoodie", name: "Everyday hoodie", price: "$45", cat: "Tops",
    title: "Everyday hoodie", img: U("1556821840-3a63f95609a7") },
  { id: "summer-dress", name: "Floral summer dress", price: "$65", cat: "Dresses",
    title: "Floral summer dress", img: U("1595777457583-95e059d581b8") },
  { id: "blazer", name: "Tailored blazer", price: "$120", cat: "Outerwear",
    title: "Tailored blazer", img: U("1594938298603-c8148c4dae35") },
  { id: "jeans", name: "Slim-fit jeans", price: "$55", cat: "Bottoms",
    title: "Slim-fit jeans", img: U("1542272604-787c3835535d") },
  { id: "knit-sweater", name: "Knit sweater", price: "$48", cat: "Tops",
    title: "Knit sweater", img: U("1576871337622-98d48d1cf531") },
  { id: "oxford-shirt", name: "Oxford shirt", price: "$38", cat: "Tops",
    title: "Oxford shirt", img: U("1596755094514-f87e34085b2c") },
];

const MODELS = {
  woman: { img: U("1494790108377-be9c29b29330", 600), label: "Demo model · woman" },
  man: { img: U("1507003211169-0a1dd7228f2d", 600), label: "Demo model · man" },
};

const $ = (id) => document.getElementById(id);
const state = {
  personImage: null,      // data URL of the shopper's photo
  personLabel: "",
  ownGarment: null,       // { dataUrl, name } when the user uploads a garment
  currentGarment: null,   // garment object of the last try-on
  currentResult: null,    // { resultUrl, demo, tryonId }
  mode: "demo",
};

// ------------------------------------------------------------------ helpers ---

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error("Could not read that file"));
    r.readAsDataURL(file);
  });
}

function toast(msg) {
  alert(msg);
}

// ------------------------------------------------------------- size guidance ---

// Transparent heuristic — an estimate only, never presented as a measurement.
// Base size from build, shifted by fit preference.
function suggestedSize() {
  const build = $("quizBuild").value;
  const fit = $("quizFit").value;
  const height = $("quizHeight").value;
  if (!build || !fit || !height) return "";
  const base = { slim: 0, regular: 1, broad: 2 }[build];
  const shift = { fitted: -1, regular: 0, relaxed: 1 }[fit];
  const sizes = ["XS", "S", "M", "L", "XL"];
  const idx = Math.min(4, Math.max(0, base + 1 + shift));
  const tallNote = height === "tall" ? " (consider Tall fit)" : "";
  return sizes[idx] + tallNote;
}

function refreshSizeTags() {
  const size = suggestedSize();
  document.querySelectorAll(".size-tag").forEach((el) => {
    el.textContent = size ? `Suggested size: ${size}` : "";
  });
  $("sizeHint").textContent = size
    ? `Your suggested size is ${size}. This is an estimate — always check the brand's size chart.`
    : "Fill in the three fields and your suggested size appears on every garment.";
}

// -------------------------------------------------------------------- rack ---

function renderRack() {
  $("rack").innerHTML = GARMENTS.map((g) => `
    <article class="garment" data-id="${g.id}">
      <img src="${g.img}" alt="${g.name}" loading="lazy">
      <div class="garment-body">
        <h3>${g.name}</h3>
        <p class="price">${g.price} · ${g.cat}</p>
        <span class="size-tag"></span>
        <button type="button" class="btn primary" data-try="${g.id}">Try it on</button>
      </div>
    </article>`).join("");
  document.querySelectorAll("[data-try]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = GARMENTS.find((x) => x.id === btn.dataset.try);
      runTryon({ garmentUrl: g.img, garmentName: g.name, title: g.title, garment: g });
    });
  });
  refreshSizeTags();
}

// -------------------------------------------------------------- photo step ---

function setPersonPhoto(dataUrl, label) {
  state.personImage = dataUrl;
  state.personLabel = label;
  $("photoPreview").innerHTML =
    `<img src="${dataUrl}" alt="Your photo"><p class="fineprint">${label}</p>`;
}

async function handlePhotoFile(file) {
  if (!file) return;
  if (!/^image\/(jpeg|png)$/.test(file.type)) return toast("Please use a JPEG or PNG photo.");
  if (file.size > 4 * 1024 * 1024) return toast("That photo is over the 4 MB limit.");
  setPersonPhoto(await fileToDataUrl(file), "Your uploaded photo");
}

function wirePhotoStep() {
  const dz = $("dropzone");
  const input = $("photoInput");
  dz.addEventListener("click", () => input.click());
  input.addEventListener("change", () => handlePhotoFile(input.files[0]));
  ["dragover", "dragenter"].forEach((ev) =>
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) =>
    dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
  dz.addEventListener("drop", (e) => handlePhotoFile(e.dataTransfer.files[0]));
  document.querySelectorAll(".model-pick").forEach((btn) => {
    btn.addEventListener("click", async () => {
      document.querySelectorAll(".model-pick").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      const m = MODELS[btn.dataset.model];
      // Fetch the stock photo and keep a local copy, so the try-on call
      // uploads real bytes instead of depending on the CDN at call time.
      const res = await fetch(m.img);
      const blob = await res.blob();
      setPersonPhoto(await fileToDataUrl(blob), m.label + " (stock photo)");
    });
  });
}

// --------------------------------------------------------------- try-on flow ---

function requireReady() {
  if (!state.personImage) { toast("Add your photo first (step 1)."); return false; }
  if (!$("consentBox").checked) {
    toast("Please tick the consent box in step 1 — the shopper must agree to photo processing.");
    $("consentBox").focus();
    return false;
  }
  return true;
}

async function runTryon({ garmentUrl, garmentImage, garmentName, title, garment }) {
  if (!requireReady()) return;
  state.currentGarment = garment || { name: garmentName, img: garmentUrl };
  $("resultEmpty").hidden = true;
  $("resultView").hidden = true;
  $("resultBusy").hidden = false;
  $("busyText").textContent = "Uploading your photo…";
  document.getElementById("step-result").scrollIntoView({ behavior: "smooth" });

  try {
    const res = await fetch("/api/tryon", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        personImage: state.personImage,
        garmentUrl: garmentUrl || undefined,
        garmentImage: garmentImage || undefined,
        title,
        consent: true,
      }),
    });
    $("busyText").textContent = "Generating your look…";
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Try-on failed");

    state.currentResult = data;
    $("imgBefore").src = state.personImage;
    $("imgAfter").src = data.resultUrl;
    $("demoBanner").hidden = !data.demo;
    $("resultMeta").innerHTML =
      `<strong>${garmentName}</strong> — ${data.demo
        ? "demo preview (no live API key)"
        : "live try-on via the Clothsy AI try-on API"}` +
      (data.tryonId ? ` · try-on ${data.tryonId}` : "");
    $("resultBusy").hidden = true;
    $("resultView").hidden = false;
    $("saveLookBox").hidden = true;
    $("saveMsg").textContent = "";
  } catch (err) {
    $("resultBusy").hidden = true;
    $("resultEmpty").hidden = false;
    toast("Try-on failed: " + err.message);
  }
}

function wireResultStep() {
  $("compareSlider").addEventListener("input", (e) => {
    $("imgAfter").style.clipPath = `inset(0 0 0 ${e.target.value}%)`;
  });
  $("tryAnotherBtn").addEventListener("click", () => {
    document.getElementById("step-garment").scrollIntoView({ behavior: "smooth" });
  });
  $("downloadBtn").addEventListener("click", () => {
    if (!state.currentResult) return;
    const a = document.createElement("a");
    a.href = state.currentResult.resultUrl;
    a.download = `dzatai-look-${Date.now()}.jpg`;
    a.click();
  });
  $("saveLookBtn").addEventListener("click", () => {
    $("saveLookBox").hidden = false;
  });
  $("confirmSaveBtn").addEventListener("click", () => {
    if (!state.currentResult || !state.currentGarment) return;
    const looks = loadLooks();
    looks.unshift({
      id: Date.now(),
      garment: state.currentGarment.name,
      occasion: $("lookOccasion").value,
      resultUrl: state.currentResult.resultUrl,
      demo: state.currentResult.demo,
      savedAt: new Date().toISOString().slice(0, 10),
    });
    localStorage.setItem("dzatai-looks", JSON.stringify(looks));
    $("saveMsg").textContent = "Saved to your lookbook below.";
    renderLooks();
  });

  // Own-garment upload
  $("garmentInput").addEventListener("change", async () => {
    const file = $("garmentInput").files[0];
    if (!file) return;
    if (!/^image\/(jpeg|png)$/.test(file.type)) return toast("Please use a JPEG or PNG photo.");
    if (file.size > 4 * 1024 * 1024) return toast("That image is over the 4 MB limit.");
    const dataUrl = await fileToDataUrl(file);
    state.ownGarment = { dataUrl, name: file.name };
    $("ownGarmentName").textContent = `Ready: ${file.name} — press “Try it on” to use it.`;
    runTryon({
      garmentImage: dataUrl,
      garmentName: `Your garment (${file.name})`,
      title: "Garment from the shopper's own photo",
      garment: { name: `Your garment (${file.name})`, img: dataUrl },
    });
  });
}

// ------------------------------------------------------------------ lookbook ---

function loadLooks() {
  try { return JSON.parse(localStorage.getItem("dzatai-looks") || "[]"); }
  catch { return []; }
}

function renderLooks() {
  const looks = loadLooks();
  $("looksEmpty").hidden = looks.length > 0;
  $("looks").innerHTML = looks.map((l) => `
    <article class="look" data-id="${l.id}">
      <img src="${l.resultUrl}" alt="Saved look — ${l.garment}">
      <div class="look-body">
        <span class="occ">${l.occasion}</span>
        <p>${l.garment} · saved ${l.savedAt}${l.demo ? " · demo preview" : ""}</p>
        <button type="button" class="btn small ghost" data-del="${l.id}">Remove</button>
      </div>
    </article>`).join("");
  document.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kept = loadLooks().filter((l) => l.id !== Number(btn.dataset.del));
      localStorage.setItem("dzatai-looks", JSON.stringify(kept));
      renderLooks();
    });
  });
}

// ---------------------------------------------------------------------- init ---

async function init() {
  renderRack();
  wirePhotoStep();
  wireResultStep();
  renderLooks();
  ["quizHeight", "quizBuild", "quizFit"].forEach((id) =>
    $(id).addEventListener("change", refreshSizeTags));
  try {
    const res = await fetch("/api/status");
    const s = await res.json();
    state.mode = s.mode;
    const badge = $("modeBadge");
    badge.textContent = s.mode === "live" ? "● Live — Clothsy connected" : "● Demo mode — no API key";
    badge.className = "badge " + (s.mode === "live" ? "badge-live" : "badge-demo");
  } catch {
    $("modeBadge").textContent = "● Server unreachable";
  }
}

init();
