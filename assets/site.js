const menu = document.querySelector("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close ×" : "Menu ☰";
}
menu.onclick = () => toggle(menu.getAttribute("aria-expanded") === "false");
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggle(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) toggle(false);
});
const copy = document.querySelector("#copy");
if (copy) {
  const note = document.querySelector("#note"),
    topic = document.querySelector("#topic"),
    email = document.querySelector("#email");
  function update() {
    if (email)
      email.href =
        "mailto:" +
        email.textContent +
        "?subject=" +
        encodeURIComponent(topic.value) +
        "&body=" +
        encodeURIComponent(note.value);
  }
  note.oninput = topic.onchange = update;
  update();
  copy.onclick = async () => {
    const status = document.querySelector("#status");
    try {
      await navigator.clipboard.writeText(topic.value + "\n\n" + note.value);
      status.textContent = "Draft copied.";
    } catch {
      note.select();
      status.textContent = "Copy the selected message manually.";
    }
  };
}
