/* =====================================================
   EDIT THIS PART FOR YOUR SHOP
   ===================================================== */
const SHOP = {
  // Country code + number, digits only. Example: "60123456789"
  whatsapp: "",
  currency: "RM"
};

// To change a chocolate's name, price or description, edit it in index.html.
/* ================= END OF EDITING PART ================= */

const $ = id => document.getElementById(id);
const money = n => SHOP.currency + " " + n.toFixed(2);
const wa = text => "https://wa.me/" + SHOP.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text);

/* Hero bar */
const smile = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 22a11 11 0 0 0 22 0" fill="none" stroke="#4c2117" stroke-width="4" stroke-linecap="round"/><circle cx="13" cy="12" r="3" fill="#4c2117"/><circle cx="27" cy="12" r="3" fill="#4c2117"/></svg>';
let eaten = 0;
for (let i = 0; i < 12; i++) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "piece"; b.innerHTML = smile;
  b.setAttribute("aria-label", "Snap off piece " + (i + 1));
  b.style.setProperty("--r", (i % 2 ? 1 : -1) * (15 + i * 3) + "deg");
  b.onclick = () => {
    if (b.classList.contains("gone")) return;
    b.classList.add("gone"); eaten++;
    const left = document.querySelector(".piece:not(.gone)");
    if (left) left.focus({ preventScroll: true });
    else { $("underText").textContent = "All gone. Happy?"; $("newBar").hidden = false; $("newBar").focus({ preventScroll: true }); }
  };
  $("pieces").append(b);
}
$("newBar").onclick = () => {
  eaten = 0;
  document.querySelectorAll(".piece").forEach(p => p.classList.remove("gone"));
  $("underText").textContent = "Who ate that?"; $("newBar").hidden = true;
};

/* Products: read from the cards in index.html, so each price lives in one place */
const PRODUCTS = [...document.querySelectorAll(".product")].map(el => ({
  id: el.dataset.id,
  name: el.querySelector("h3").textContent.trim(),
  price: Number(el.querySelector(".price").textContent.replace(/[^\d.]/g, ""))
}));

/* Cart */
const cart = {};
try {
  const saved = JSON.parse(localStorage.getItem("happy-chocolate-cart")) || {};
  PRODUCTS.forEach(p => { if (Number.isInteger(saved[p.id]) && saved[p.id] > 0) cart[p.id] = saved[p.id]; });
} catch (e) {}
const lines = () => PRODUCTS.filter(p => cart[p.id]).map(p => ({ ...p, qty: cart[p.id], sum: cart[p.id] * p.price }));
const sumAll = () => lines().reduce((a, l) => a + l.sum, 0);
function change(id, by) {
  cart[id] = (cart[id] || 0) + by;
  if (cart[id] <= 0) delete cart[id];
  try { localStorage.setItem("happy-chocolate-cart", JSON.stringify(cart)); } catch (e) {}
  render();
}
function render() {
  const ls = lines();
  $("count").textContent = ls.reduce((a, l) => a + l.qty, 0);
  $("empty").hidden = ls.length > 0; $("checkout").hidden = !ls.length;
  $("total").textContent = money(sumAll());
  $("items").innerHTML = ls.map(l => `<div class="item"><div><strong>${l.name}</strong><br><small>${money(l.sum)}</small></div>
    <div class="qty"><button type="button" data-id="${l.id}" data-by="-1" aria-label="One less ${l.name}">&minus;</button><output>${l.qty}</output><button type="button" data-id="${l.id}" data-by="1" aria-label="One more ${l.name}">+</button></div></div>`).join("");
}
$("items").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const { id, by } = b.dataset;
  change(id, Number(by));
  ($("items").querySelector(`[data-id="${id}"][data-by="${by}"]`) || $("closeCart")).focus();
};
$("openCart").onclick = () => $("cart").showModal();
$("closeCart").onclick = () => $("cart").close();
$("cart").onclick = e => { if (e.target === $("cart")) $("cart").close(); };
$("checkout").onsubmit = e => {
  e.preventDefault();
  const text = ["Hi Happy Chocolate, I would like to order:", "",
    ...lines().map(l => `${l.qty} x ${l.name} (${money(l.sum)})`), "",
    "Total: " + money(sumAll()), "Name: " + $("name").value.trim(), $("method").value].join("\n");
  window.open(wa(text), "_blank", "noopener");
};
/* Every "Add to cart" button, on the product cards and the featured bar */
document.querySelectorAll("[data-add]").forEach(b => {
  const p = PRODUCTS.find(x => x.id === b.dataset.add); if (!p) return;
  let t;
  b.setAttribute("aria-label", "Add " + p.name + " to cart");
  b.onclick = () => {
    change(p.id, 1); $("status").textContent = p.name + " added to cart";
    b.textContent = "Added"; clearTimeout(t); t = setTimeout(() => b.textContent = "Add to cart", 1200);
  };
});

$("chat").href = wa("Hi Happy Chocolate, I have a question.");
$("eventChat").href = wa("Hi Happy Chocolate, I would like to ask about an event or gift order.");
$("year").textContent = new Date().getFullYear();
render();
