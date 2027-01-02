// Local preview shim: hoist <helmet> into <head>, render <x-dc> as a block. Holes/loops stay literal.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("helmet").forEach(h => { while (h.firstChild) document.head.appendChild(h.firstChild); h.remove(); });
  document.querySelectorAll("x-dc").forEach(x => x.style.display = "block");
});
