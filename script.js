/* =====================================================
   EDIT THIS PART FOR YOUR SHOP
   ===================================================== */
const SHOP = {
  // Country code + number, digits only. Example: "60123456789"
  whatsapp: "",
  currency: "RM"
};

// To use a real photo, put it in the images folder and
// change image, for example: image: "images/milk.jpg"
// id must be different for every product.
const PRODUCTS = [
  { id:"milk",      name:"Classic Milk",      price:15, text:"Smooth, creamy milk chocolate.",          color:"#e2394f", tint:"#ffd9e3", image:"images/milk.svg" },
  { id:"dark",      name:"Deep Dark",         price:18, text:"Dark chocolate with a bitter edge.",      color:"#1f4f8f", tint:"#d5e6f7", image:"images/dark.svg", choc:"#351a12" },
  { id:"hazelnut",  name:"Hazelnut Crunch",   price:20, text:"Milk chocolate with roasted hazelnuts.",  color:"#f08a24", tint:"#ffe6c4", image:"images/hazelnut.svg" },
  { id:"seasalt",   name:"Sea Salt Caramel",  price:20, text:"Caramel, with a pinch of sea salt.",      color:"#13877f", tint:"#cfeee8", image:"images/seasalt.svg" },
  { id:"matcha",    name:"Matcha White",      price:22, text:"White chocolate blended with matcha.",    color:"#4f7a26", tint:"#e3efc6", image:"images/matcha.svg", choc:"#a3b565" },
  { id:"strawberry",name:"Strawberry White",  price:22, text:"White chocolate with strawberry.",        color:"#8d3fa0", tint:"#f0dcf5", image:"images/strawberry.svg", choc:"#ee9db0" }
];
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

/* Products */
function drawBar(p) {
  const c = p.choc || "#6b3322";
  let sq = "";
  for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++)
    sq += `<rect x="${46 + x * 37}" y="${16 + y * 37}" width="33" height="33" rx="4" fill="#fff" opacity=".14"/>`;
  return `<svg viewBox="0 0 200 260" aria-hidden="true"><rect x="42" y="12" width="115" height="130" rx="7" fill="${c}"/>${sq}
  <path d="M36 98l11-9 11 9 11-9 11 9 11-9 11 9 11-9 11 9 11-9 11 9 11-9 7 6v20H36z" fill="#e9e4e2"/>
  <path d="M36 108h128v134a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8z" fill="${p.color}"/>
  <circle cx="100" cy="178" r="38" fill="#fff"/><circle cx="87" cy="168" r="5" fill="${p.color}"/><circle cx="113" cy="168" r="5" fill="${p.color}"/>
  <path d="M80 183a20 20 0 0 0 40 0" fill="none" stroke="${p.color}" stroke-width="7" stroke-linecap="round"/></svg>`;
}
PRODUCTS.forEach(p => {
  const el = document.createElement("article");
  el.className = "product"; el.style.setProperty("--tint", p.tint);
  el.innerHTML = `<div class="pic">${p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : drawBar(p)}</div>
    <div class="row"><h3>${p.name}</h3><span>${money(p.price)}</span></div><p>${p.text}</p>
    <button class="btn" type="button" aria-label="Add ${p.name} to cart">Add to cart</button>`;
  const b = el.querySelector("button"); let t;
  b.onclick = () => {
    change(p.id, 1); $("status").textContent = p.name + " added to cart";
    b.textContent = "Added"; clearTimeout(t); t = setTimeout(() => b.textContent = "Add to cart", 1200);
  };
  $("grid").append(el);
});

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
/* "Add to cart" buttons outside the product grid (e.g. the featured bar) */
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
