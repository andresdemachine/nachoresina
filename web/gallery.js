const dark = document.documentElement.classList.contains("dark");
function photo(n, title, ...categories) {
  const poster = "fotos/" + n + ".webp";
  const src = [2, 3, 21].includes(n)
    ? "fotos/full-" + n + ".webp"
    : "assets/" + n + ".jpeg";
  return { src, poster, title, categories };
}
function clip(n, title) {
  const poster = "fotos/" + n + ".webp";
  return { src: poster, poster, title, clip: n, categories: ["Videos"] };
}
function social(n, title, id, category) {
  return { src: "trabajos/" + n + ".webp", title, id, categories: [category] };
}
const birthday = {
  src: "assets/cuadro_1.jpeg",
  title: "Retrato de cumpleaños",
  categories: ["Personalizados"],
};
const wall = {
  src: "assets/cuadro_2.jpeg",
  title: "Arte religioso y retrato familiar",
};
const wedding = social(2, "Día de boda", "122200581680757904", "Familiares");
const baby = social(8, "Primeros meses", "122176163792757904", "Familiares");
const gala = social(7, "Noche de gala", "122176163798757904", "Personalizados");
const generations = social(
  10,
  "Generaciones",
  "122176163780757904",
  "Familiares",
);
const family = social(9, "Familia", "122176163786757904", "Familiares");
const pets = photo(1, "Familia y mascotas", "Familiares", "Mascotas");
const smiles = photo(5, "Sonrisas", "Familiares");
const portrait = photo(15, "Blanco y negro", "Familiares");
const toby = photo(17, "Toby", "Mascotas");
const dreams = photo(12, "Dulces sueños", "Familiares");
const portfolio = [
  wedding,
  pets,
  clip(26, "De foto a cuadro"),
  baby,
  portrait,
  gala,
  clip(25, "Diseño de billete"),
  generations,
  birthday,
  photo(2, "Cumpleaños a color", "Personalizados"),
  photo(3, "Cuadro de gran formato", "Personalizados"),
  photo(4, "Sagrado Corazón", "Religiosos"),
  smiles,
  photo(6, "En su memoria", "Conmemorativos"),
  photo(7, "El buen pastor", "Religiosos"),
  photo(8, "Arte en el caballete", "Religiosos"),
  photo(9, "Homenaje floral", "Conmemorativos"),
  photo(10, "Siempre presente", "Conmemorativos"),
  photo(11, "Placa conmemorativa", "Conmemorativos"),
  dreams,
  photo(13, "Recuerdo en familia", "Conmemorativos"),
  photo(14, "Retrato enmarcado", "Familiares"),
  photo(16, "Reloj decorativo", "Personalizados"),
  toby,
  photo(18, "Dos generaciones", "Familiares"),
  photo(19, "Ilustración a color", "Personalizados"),
  photo(20, "Retrato infantil", "Familiares"),
  photo(21, "Cuadro en el taller", "Familiares"),
  photo(22, "Cuadros en casa", "Religiosos", "Familiares"),
  photo(23, "Cine en la pared", "Personalizados"),
  photo(24, "Retrato de pareja", "Familiares"),
  family,
];
const works = [];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function carousel(element, items, prev, next, describe) {
  let index = 0,
    revision = 0;
  const show = async (position, direction = 0) => {
    const token = ++revision;
    index = (position + items.length) % items.length;
    const { src, title } = items[index];
    const loaded = new Image();
    loaded.src = src;
    try {
      await loaded.decode();
    } catch {
      return;
    }
    if (token !== revision) return;
    if (direction && !reduced.matches && !element.hidden) {
      const old = element.cloneNode();
      old.removeAttribute("id");
      old.className =
        element.id === "photo" ? "previous-photo" : "previous-view";
      old.setAttribute("aria-hidden", "true");
      element.before(old);
      const hero = element.id === "photo" && dark;
      const timing = {
        duration: hero ? 450 : 500,
        easing: "cubic-bezier(.22,.68,.25,1)",
      };
      const exit = hero
        ? [{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }]
        : [{ opacity: 1 }, { opacity: 0, translate: -direction * 7 + "% 0" }];
      const enter = hero
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, translate: direction * 9 + "% 0", scale: ".97" },
            { opacity: 1, translate: "0 0", scale: "1" },
          ];
      old.animate(exit, timing).finished.then(() => old.remove());
      element.animate(enter, timing);
    }
    element.src = src;
    element.alt = title;
    describe(index, items[index]);
  };
  prev.onclick = () => show(index - 1, -1);
  next.onclick = () => show(index + 1, 1);
  let start;
  element.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches[0];
    },
    { passive: true },
  );
  element.addEventListener("touchend", (e) => {
    if (!start) return;
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - start.clientY)))
      (dx > 0 ? prev : next).click();
    start = null;
  });
  return show;
}
const covers = dark
  ? [
      birthday,
      wedding,
      gala,
      baby,
      generations,
      family,
      wall,
      pets,
      smiles,
      portrait,
      toby,
      dreams,
    ]
  : [birthday, wall];
const cover = carousel($("#photo"), covers, $("#prev"), $("#next"), (i) => {
  $("#count").textContent =
    String(i + 1).padStart(2, "0") +
    (dark ? " / " : "　/　") +
    String(covers.length).padStart(2, "0");
  if (dark) $("#caption").textContent = covers[i].title;
});
cover(0);
if (dark) {
  const gallery = $(".gallery");
  let timer,
    paused = false,
    hovered = gallery.matches(":hover") && matchMedia("(hover: hover)").matches;
  const pause = $("#pause");
  pause.onclick = () => {
    paused = !paused;
    pause.setAttribute(
      "aria-label",
      paused ? "Reanudar presentación" : "Pausar presentación",
    );
    pause
      .querySelector("path")
      .setAttribute("d", paused ? "M8 5v14l11-7z" : "M9 6v12M15 6v12");
    schedule();
  };
  function schedule() {
    clearTimeout(timer);
    if (!paused && !hovered && !document.hidden && !reduced.matches) {
      timer = setTimeout(() => $("#next").click(), 3000);
    }
  }
  gallery.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      hovered = true;
      schedule();
    }
  });
  gallery.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") {
      hovered = false;
      schedule();
    }
  });
  $("#prev").addEventListener("click", schedule);
  $("#next").addEventListener("click", schedule);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  schedule();
  const viewer = $("#viewer");
  const video = $(".stage video");
  function stopVideo() {
    if (video.hidden) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
    $(".stage img").hidden = false;
  }
  viewer.addEventListener("close", stopVideo);
  const display = carousel(
    $(".stage img"),
    works,
    $("#back"),
    $("#forward"),
    (index, { title, id, poster, clip }) => {
      stopVideo();
      viewer.setAttribute("aria-label", title);
      if (clip) {
        $(".stage img").hidden = true;
        video.hidden = false;
        video.poster = poster;
        video.src = video.canPlayType('video/mp4; codecs="avc1.42E01E"')
          ? "assets/" + clip + ".mp4"
          : "fotos/" + clip + ".webm";
        video.play().catch(() => {});
      }
      $("#viewer strong").textContent = title;
      const source = $("#viewer a");
      source.hidden = !id;
      if (id) source.href = "https://www.facebook.com/photo/?fbid=" + id;
    },
  );
  viewer.addEventListener("keydown", (e) => {
    if (e.target === video) return;
    if (e.key === "ArrowLeft") $("#back").click();
    if (e.key === "ArrowRight") $("#forward").click();
  });
  viewer.onclick = (e) => {
    if (e.target === viewer) viewer.close();
  };
  function render(filter) {
    const rail = $("#works");
    const matches =
      filter === "Todos"
        ? portfolio
        : portfolio.filter((item) => item.categories.includes(filter));
    works.splice(0, works.length, ...matches);
    rail.replaceChildren();
    works.forEach(({ src, title, poster, clip }, index) => {
      const button = document.createElement("button");
      button.setAttribute(
        "aria-label",
        (clip ? "Reproducir video " : "Ampliar ") + title,
      );
      if (clip) button.className = "movie";
      button.innerHTML =
        '<img loading="lazy" src="' +
        (poster || src) +
        '" alt=""><span>' +
        title +
        '</span><b aria-hidden="true">' +
        (clip ? "▶" : "↗") +
        "</b>";
      button.onclick = async () => {
        await display(index);
        viewer.showModal();
      };
      $("#works").append(button);
    });
    rail.scrollLeft = 0;
    rail.dispatchEvent(new Event("scroll"));
  }
  const filters = [...document.querySelectorAll("#filters button")];
  filters.forEach(
    (button, i) =>
      (button.onclick = () => {
        filters.forEach((entry, k) =>
          entry.setAttribute("aria-pressed", k === i),
        );
        render(button.textContent);
      }),
  );
  render("Todos");
}
