if (dark) {
  const options = $(".options");
  const fields = document.createElement("div");
  fields.append(...options.children);
  options.append(fields, $("#preview-template").content.cloneNode(true));
  function dimensions() {
    const [w, h] = orientedSize(sizes[select.value]).split(" × ").map(Number);
    $("#wide").textContent = w + " cm";
    $("#tall").textContent = h + " cm";
    $("#frame").style.setProperty("--ratio", w / h);
    $("#frame").classList.toggle("gloss", material === 0);
    $(".measure span").textContent = w + " × " + h + " cm";
    $(".scene").style.setProperty("--ratio", w / h);
    crop.fit(w / h);
  }
  const steps = $("#pedido .steps");
  steps.insertAdjacentElement(
    "afterend",
    $("#demo-template").content.firstElementChild.cloneNode(true),
  );
  const crop = createCropEditor();
  const formats = [...document.querySelectorAll(".formats button")];
  formats.forEach((button, index) => {
    button.onclick = () => {
      horizontal = index === 1;
      formats.forEach((control, i) =>
        control.setAttribute("aria-pressed", i === index),
      );
      sizes.forEach(
        (size, i) => (select.options[i].text = orientedSize(size) + " cm"),
      );
      update();
      dimensions();
    };
  });
  dimensions();
  select.addEventListener("change", dimensions);
  buttons.forEach((b) => b.addEventListener("click", dimensions));
  const file = $("#upload"),
    sample = $("#sample"),
    note = $("#note");
  const hint = note.textContent;
  let current,
    revision = 0;
  function setPhoto(url, sourceRatio = 3 / 4) {
    if (current) URL.revokeObjectURL(current);
    current = url;
    sample.src = url || "paisaje.svg";
    $(".card img").src = sample.src;
    crop.load(sourceRatio);
    $("#save-crop").hidden = !url;
    $("#clear").hidden = !url;
    $("#pick span").textContent = url ? "Cambiar foto" : "Probar con mi foto";
    note.textContent = url
      ? "Guarda el encuadre como referencia y envíalo junto con la foto original por WhatsApp."
      : hint;
  }
  $("#pick").onclick = () => file.click();
  $("#clear").onclick = () => {
    revision++;
    setPhoto(null);
  };
  file.onchange = async () => {
    const photo = file.files[0];
    if (!photo) return;
    file.value = "";
    const id = ++revision;
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      note.textContent = "Elige una imagen JPG, PNG o WebP.";
      return;
    }
    const url = URL.createObjectURL(photo);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
      if (id === revision) {
        setPhoto(url, img.naturalWidth / img.naturalHeight);
        return;
      }
    } catch {
      if (id === revision)
        note.textContent = "No pudimos abrir la foto. Prueba con otra imagen.";
    }
    URL.revokeObjectURL(url);
  };

  const rail = $("#works");
  function spacing() {
    if (rail.children.length < 2) return rail.clientWidth || 1;
    return rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  }
  function pageIndex() {
    return Math.round(rail.scrollLeft / spacing());
  }
  function limit() {
    return Math.round((rail.scrollWidth - rail.clientWidth) / spacing());
  }
  function scrollWorks(delta) {
    let next = pageIndex() + delta;
    if (next > limit()) next = 0;
    if (next < 0) next = limit();
    rail.scrollTo({
      left: spacing() * next,
      behavior: reduced.matches ? "instant" : "smooth",
    });
  }
  $("#earlier").onclick = () => scrollWorks(-1);
  $("#later").onclick = () => scrollWorks(1);
  function progress() {
    $(".rail-actions").hidden = limit() === 0;
    const i = pageIndex(),
      n = works.length - limit();
    $("#position").textContent =
      i + 1 + (n > 1 ? " – " + (i + n) : "") + " / " + works.length;
  }
  rail.addEventListener("scroll", progress);
  new ResizeObserver(() => {
    progress();
    scheduleGallery();
  }).observe(rail);
  progress();

  const railPlay = $("#rail-play");
  let railTimer,
    inView = false,
    hover = false,
    touching = false,
    autoplay = !reduced.matches;
  function scheduleGallery() {
    clearTimeout(railTimer);
    if (
      !autoplay ||
      limit() === 0 ||
      !inView ||
      hover ||
      touching ||
      document.hidden ||
      $("dialog[open]") ||
      rail.querySelector(":focus-visible")
    )
      return;
    railTimer = setTimeout(() => scrollWorks(1), 3000);
  }
  function playGallery(enabled) {
    autoplay = enabled;
    railPlay.setAttribute(
      "aria-label",
      enabled ? "Pausar galería" : "Reproducir galería",
    );
    railPlay
      .querySelector("path")
      .setAttribute("d", enabled ? "M9 6v12M15 6v12" : "M8 5v14l11-7z");
    scheduleGallery();
  }
  railPlay.onclick = () => playGallery(!autoplay);
  rail.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      hover = true;
      scheduleGallery();
    }
  });
  rail.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") {
      hover = false;
      scheduleGallery();
    }
  });
  rail.addEventListener(
    "touchstart",
    () => {
      touching = true;
      scheduleGallery();
    },
    { passive: true },
  );
  for (const end of ["touchend", "touchcancel"]) {
    rail.addEventListener(end, () => {
      touching = false;
      scheduleGallery();
    });
  }
  rail.addEventListener("scroll", scheduleGallery);
  rail.addEventListener("focusin", scheduleGallery);
  rail.addEventListener("focusout", () =>
    requestAnimationFrame(scheduleGallery),
  );
  document.addEventListener("visibilitychange", scheduleGallery);
  document
    .querySelectorAll("dialog")
    .forEach((d) => d.addEventListener("close", scheduleGallery));
  reduced.addEventListener("change", () => playGallery(!reduced.matches));
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      scheduleGallery();
    },
    { threshold: 0.25 },
  ).observe(rail);
  playGallery(autoplay);

  const articles = [...steps.children];
  const demo = $(".demo"),
    cycle = $("#cycle");
  let active = 0,
    timer,
    visible = false,
    playing = !reduced.matches;
  function scheduleSteps() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden)
      timer = setTimeout(() => showStep((active + 1) % 3), 3000);
  }
  function showStep(i) {
    active = i;
    articles.forEach((a, k) =>
      a.querySelector("button").setAttribute("aria-pressed", i === k),
    );
    demo.dataset.step = i;
    scheduleSteps();
  }
  function play(value) {
    playing = value;
    cycle.setAttribute(
      "aria-label",
      playing ? "Pausar pasos" : "Reproducir pasos",
    );
    cycle
      .querySelector("path")
      .setAttribute("d", playing ? "M9 6v12M15 6v12" : "M8 5v14l11-7z");
    scheduleSteps();
  }
  articles.forEach((a, i) => {
    const h = a.querySelector("h3"),
      b = document.createElement("button");
    b.append(...h.childNodes);
    h.append(b);
    b.onclick = () => {
      play(false);
      showStep(i);
    };
  });
  cycle.onclick = () => play(!playing);
  reduced.addEventListener("change", () => play(!reduced.matches));
  document.addEventListener("visibilitychange", scheduleSteps);
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      scheduleSteps();
    },
    { threshold: 0.25 },
  ).observe(demo);
  showStep(0);
  play(playing);
}
