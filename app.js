const $ = (s) => document.querySelector(s);
if (document.documentElement.classList.contains("dark")) {
  $(".logo").src = "logo.png";
  $("h1").innerHTML = "Tus fotos,<br><em>hechas arte.</em>";
  $(".copy p").textContent =
    "En Miranda y Florida hacemos cuadros con tus fotos. Elige entre resina epóxica y vinilo HD.";
  $(".actions .btn").firstChild.textContent = "Cotiza el tuyo ";
  $(".actions .link").href = "#galeria";
  $(".actions .link").textContent = "Ver trabajos";
  $("#pedido").before($("#galeria"));
  $("#galeria h2").textContent = "Trabajos realizados";
  $("#catalogo h2").textContent = "Elige tu cuadro";
  $("#pedido h2").textContent = "De tu foto a tu pared";
  $("#pedido .steps")
    .querySelectorAll("h3")
    .forEach((heading, i) => {
      const number = document.createElement("span");
      number.textContent = "0" + (i + 1);
      heading.textContent = heading.textContent.slice(3);
      heading.prepend(number);
    });
}
const menu = $("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", open);
  $("nav").classList.toggle("open", open);
}
menu.onclick = () => toggle(menu.getAttribute("aria-expanded") === "false");
$("nav").onclick = () => toggle(false);
const prices = [
  [55, 85, 100, 130, 170, 200, 245],
  [35, 50, 65, 75, 115, 125, 150],
];
const sizes = [
  "20 × 30",
  "30 × 40",
  "35 × 50",
  "45 × 60",
  "50 × 70",
  "65 × 80",
  "60 × 100",
];
const select = $("#size");
sizes.forEach((s, i) => select.add(new Option(s + " cm", i)));
const buttons = [...document.querySelectorAll("#materials button")];
let material = 0;
let horizontal = false;
function orientedSize(size) {
  return horizontal ? size.split(" × ").reverse().join(" × ") : size;
}
function update() {
  buttons.forEach((b, i) => b.setAttribute("aria-pressed", material === i));
  $("#description").textContent = material
    ? "Impresión en alta definición para destacar los detalles de tu imagen."
    : "Una capa de resina aporta brillo y profundidad a los colores de tu foto.";
  const price = "$" + prices[material][select.value] + ".000";
  $("output").textContent = price + " COP";
  $("#summary").textContent =
    buttons[material].textContent +
    " · " +
    orientedSize(sizes[select.value]) +
    " cm · " +
    price +
    " COP" +
    (document.documentElement.classList.contains("dark")
      ? horizontal
        ? " · Horizontal"
        : " · Vertical"
      : "");
}
buttons.forEach(
  (b, i) =>
    (b.onclick = () => {
      material = i;
      update();
    }),
);
select.onchange = update;
update();
const dialog = $("dialog");
const branches = document.querySelectorAll('footer a[href^="https://wa.me/"]');
document.querySelectorAll('[aria-haspopup="dialog"]').forEach((trigger) => {
  trigger.onclick = () => {
    toggle(false);
    const quote = trigger.id === "order";
    $("#summary").hidden = !quote;
    const message = quote
      ? "Hola, Nacho Resina. Me interesa un cuadro de " +
        $("#summary").textContent +
        ". ¿Cómo puedo hacer mi pedido?"
      : "Hola, me interesa un cuadro personalizado.";
    dialog.querySelectorAll("a").forEach((link, index) => {
      link.href = branches[index].href + "?text=" + encodeURIComponent(message);
      link.onclick = () => dialog.close();
    });
    dialog.showModal();
  };
});
