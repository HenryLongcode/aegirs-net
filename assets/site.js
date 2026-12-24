const menu = document.querySelector("#menu");
function toggle(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close" : "Menu";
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
  const requested = new URLSearchParams(location.search).get("topic");
  // Keep old bait inquiry links useful without reopening a retail channel.
  if (requested === "bait") document.querySelector("#past-bait").hidden = false;
  if (Array.from(topic.options).some((o) => o.value === requested))
    topic.value = requested;
  function update() {
    const option = topic.selectedOptions[0];
    const address = option.dataset.email || email.dataset.default;
    document.querySelector("#prompt").textContent =
      option.dataset.prompt ||
      "Share a question or observation. Please omit precise trapping locations.";
    document.querySelector("#local").hidden = Boolean(address);
    email.hidden = !address;
    email.textContent = address ? "Open email draft to " + address : "";
    email.removeAttribute("href");
    if (address)
      email.href =
        "mailto:" +
        address +
        "?subject=" +
        encodeURIComponent(option.textContent) +
        "&body=" +
        encodeURIComponent(note.value);
    document.querySelector("#status").textContent = "";
  }
  note.oninput = topic.onchange = update;
  update();
  copy.onclick = async () => {
    const status = document.querySelector("#status");
    try {
      await navigator.clipboard.writeText(
        topic.selectedOptions[0].textContent + "\n\n" + note.value,
      );
      status.textContent = "Draft copied.";
    } catch {
      note.select();
      status.textContent = "Copy the selected message manually.";
    }
  };
}
