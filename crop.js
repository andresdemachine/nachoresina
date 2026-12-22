// El centro y el recorte usan fracciones de la foto original para compartir el
// mismo encuadre en la vista previa, la animación y la descarga.
function createCropEditor() {
  const area = $(".print"),
    image = $("#sample"),
    slider = $("#zoom");
  const targets = [image, $(".card img")];
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let ratio = 1,
    sourceRatio = 3 / 4,
    zoom = 1,
    x = 0.5,
    y = 0.5,
    width = 1,
    height = 1;

  function draw() {
    width = Math.min(1, ratio / sourceRatio) / zoom;
    height = Math.min(1, sourceRatio / ratio) / zoom;
    x = clamp(x, width / 2, 1 - width / 2);
    y = clamp(y, height / 2, 1 - height / 2);
    for (const img of targets) {
      img.style.width = 100 / width + "%";
      img.style.height = 100 / height + "%";
      img.style.left = (0.5 - x / width) * 100 + "%";
      img.style.top = (0.5 - y / height) * 100 + "%";
    }
    slider.value = Math.round(zoom * 100);
    const label = slider.value + "%";
    slider.setAttribute("aria-valuetext", label);
    $("#magnification").textContent = label;
    $("#less").disabled = zoom <= 1;
    $("#more").disabled = zoom >= 4;
  }
  function reset() {
    x = y = 0.5;
    zoom = 1;
    draw();
  }
  function changeZoom(value) {
    zoom = clamp(value, 1, 4);
    draw();
  }
  $("#restore").onclick = reset;
  $("#less").onclick = () => changeZoom(zoom - 0.1);
  $("#more").onclick = () => changeZoom(zoom + 0.1);
  slider.oninput = () => changeZoom(slider.valueAsNumber / 100);
  area.onkeydown = (e) => {
    const dir = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (!dir) return;
    e.preventDefault();
    x -= dir[0] * width * 0.04;
    y -= dir[1] * height * 0.04;
    draw();
  };

  const fingers = new Map();
  function gesture() {
    const [a, b = a] = fingers.values();
    const rect = area.getBoundingClientRect();
    return {
      u: ((a.clientX + b.clientX) / 2 - rect.left) / rect.width - 0.5,
      v: ((a.clientY + b.clientY) / 2 - rect.top) / rect.height - 0.5,
      distance: Math.max(
        1,
        Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
      ),
    };
  }
  area.onpointerdown = (e) => {
    if (e.button !== 0 || fingers.size >= 2) return;
    area.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, e);
    area.classList.add("moving");
  };
  area.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return;
    const from = gesture();
    fingers.set(e.pointerId, e);
    const to = gesture();
    // El punto de la foto bajo los dedos permanece bajo ellos durante el zoom.
    const next = clamp((zoom * to.distance) / from.distance, 1, 4);
    x += width * (from.u - (to.u * zoom) / next);
    y += height * (from.v - (to.v * zoom) / next);
    zoom = next;
    draw();
  };
  area.onpointerup =
    area.onpointercancel =
    area.onlostpointercapture =
      (e) => {
        fingers.delete(e.pointerId);
        if (!fingers.size) area.classList.remove("moving");
      };

  $("#save-crop").onclick = () => {
    if (!image.complete || !image.naturalWidth) return;
    const w = image.naturalWidth,
      h = image.naturalHeight;
    const canvas = document.createElement("canvas");
    const factor = Math.min(1, 1800 / Math.max(w * width, h * height));
    canvas.width = Math.max(1, Math.round(w * width * factor));
    canvas.height = Math.max(1, Math.round(h * height * factor));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      image,
      w * (x - width / 2),
      h * (y - height / 2),
      w * width,
      h * height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const name =
      "encuadre-" +
      orientedSize(sizes[select.value]).replace(" × ", "x") +
      "cm.jpg";
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          $("#note").textContent = "No pudimos guardar el encuadre.";
          return;
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      },
      "image/jpeg",
      0.93,
    );
  };
  return {
    fit(value) {
      ratio = value;
      draw();
    },
    load(value) {
      sourceRatio = value;
      reset();
    },
  };
}
