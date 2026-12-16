/* Staff layer: Admin scan + Dispatch Desk.
   Stock and staff session live in localStorage so a barcode scanner
   and a real API can replace these adapters later without rewriting the screens. */
const STOCK_KEY = "nizu-stock";
const STAFF_KEY = "nizu-staff";
const STAFF_USERS = [
  { email: "admin@nizusfashion.co.ke", name: "Shop Admin", role: "admin", pin: "8400", pass: digest("NizuAdmin840") },
  { email: "desk@nizusfashion.co.ke", name: "Dispatch Desk", role: "desk", pin: "2525", pass: digest("NizuDesk252") },
];
const DESK_STATUSES = [
  { id: "new", label: "New" },
  { id: "preparing", label: "Preparing" },
  { id: "ready", label: "Ready for dispatch" },
  { id: "dispatched", label: "Dispatched" },
  { id: "delivered", label: "Delivered" },
];
const SKU_CLUBS = ["man-utd", "chelsea", "liverpool", "arsenal", "man-city", "kenya", "kenya-rugby", "springboks", "all-blacks", "ireland-rugby", "leinster", "nizu-tee", "nizu-polo", "barcelona", "real-madrid"];
const SKU_SIZES = ["S", "M", "L", "XL"];

function ean13Check(d12) {
  let sum = 0;
  for (let i = 0; i < 12; i += 1) sum += Number(d12[i]) * (i % 2 ? 3 : 1);
  return String((10 - (sum % 10)) % 10);
}
function skuBarcode(productId, colorId, size) {
  let hash = 0;
  for (const ch of `${productId}|${colorId}|${size}`) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
  const body = `890${String(hash % 1e9).padStart(9, "0")}`;
  return body + ean13Check(body);
}
function skuImage(product, colorId) {
  if (!product) return "";
  const record = photoRecord(product, activeSeason(product), colorId || product.colors?.[0]?.id || "home", "front");
  if (record?.src) return assetUrl(record.src);
  if (product.image && typeof isInventedFile === "function" && !isInventedFile(product.image)) return assetUrl(product.image);
  return "";
}
function seedStock() {
  const rows = [];
  SKU_CLUBS.forEach((id) => {
    const product = findProduct(id);
    if (!product) return;
    (product.colors || []).slice(0, 2).forEach((color) => {
      SKU_SIZES.forEach((size, i) => {
        rows.push({
          id: `${id}-${color.id}-${size}`.toLowerCase(),
          barcode: skuBarcode(id, color.id, size),
          productId: id,
          name: `${product.team} ${product.kind === "gk" ? "GK kit" : "T-shirt"}`,
          category: product.kind === "gk" ? "Goalkeeper" : "Jersey",
          size,
          colour: color.label,
          colorId: color.id,
          price: product.price || BASE_PRICE,
          stock: 6 + ((i * 3 + color.id.length) % 18),
          image: skuImage(product, color.id),
          active: true,
        });
      });
    });
  });
  return rows;
}
function loadStock() {
  const saved = loadJson(STOCK_KEY, null);
  if (Array.isArray(saved) && saved.length) return saved;
  const rows = seedStock();
  localStorage.setItem(STOCK_KEY, JSON.stringify(rows));
  return rows;
}
function saveStock() {
  localStorage.setItem(STOCK_KEY, JSON.stringify(state.stock));
}
function loadStaff() {
  return loadJson(STAFF_KEY, null);
}
function saveStaff() {
  if (state.staff) localStorage.setItem(STAFF_KEY, JSON.stringify(state.staff));
  else localStorage.removeItem(STAFF_KEY);
}
state.stock = loadStock();
state.staff = loadStaff();
state.deskFilter = "all";
state.deskQuery = "";
state.deskOpen = "";
state.scanStatus = "";
state.scanHit = null;
state.editingSku = null;
state.stockQuery = "";

function isAdmin() {
  return state.staff?.role === "admin";
}
function isStaff() {
  return Boolean(state.staff?.role);
}
function findSku(barcode) {
  const code = String(barcode || "").replace(/\s/g, "");
  return state.stock.find((row) => row.barcode === code);
}
function staffGateHtml(which) {
  return `<form class="staff-login" data-staff-login="${which}" autocomplete="off">
    <h2>Staff sign in</h2>
    <p>Admin manages products and prices. Dispatch Desk prepares online orders. These areas are separate.</p>
    <label class="field">Email
      <input name="email" type="email" autocomplete="username" placeholder="admin@nizusfashion.co.ke">
    </label>
    <label class="field">Password
      <input name="password" type="password" autocomplete="current-password">
    </label>
    <p class="pdp-print-label">Or shop PIN</p>
    <div class="pin-row">
      <input name="pin" class="pin-input" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••">
    </div>
    <div class="pin-pad" data-pin-pad>
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9, "C", 0, "Go"].map((key) => `<button type="button" data-pin-key="${key}">${key}</button>`).join("")}
    </div>
    <button type="submit" class="btn dark">Enter</button>
    <p class="fine">Demo · Admin PIN 8400 · Dispatch PIN 2525<br>admin@nizusfashion.co.ke / NizuAdmin840<br>desk@nizusfashion.co.ke / NizuDesk252</p>
    <p class="fine" data-staff-err></p>
  </form>`;
}
function paintStaffWho() {
  $$("[data-staff-who]").forEach((el) => {
    el.textContent = state.staff ? `${state.staff.name} · ${state.staff.role === "admin" ? "Admin" : "Dispatch"}` : "";
  });
}
function signInStaff({ email, password, pin }) {
  const pinCode = String(pin || "").replace(/\D/g, "");
  const found = STAFF_USERS.find((row) => {
    if (pinCode.length === 4 && row.pin === pinCode) return true;
    return email && password && row.email === email.toLowerCase().trim() && row.pass === digest(password);
  });
  if (!found) return false;
  state.staff = { email: found.email, name: found.name, role: found.role };
  saveStaff();
  paintStaffWho();
  toast(`Signed in as ${found.name}`);
  return true;
}
function signOutStaff() {
  state.staff = null;
  saveStaff();
  paintStaffWho();
  toast("Staff signed out");
  if (state.view === "admin") renderAdmin();
  else if (state.view === "desk") renderDesk();
}
function skuPhotoHtml(sku) {
  if (sku?.image) return `<img class="sku-shot" src="${escapeXml(sku.image)}" alt="${escapeXml(sku.name)}">`;
  const product = findProduct(sku?.productId);
  if (product) return productShot(product, "sku-shot");
  return `<div class="no-photo sku-shot">No photo</div>`;
}
function renderScanResult(status, sku, extra = {}) {
  const host = $("#scan-result");
  const note = $("#scan-status");
  if (note) note.textContent = extra.message || "";
  if (!host) return;
  if (status === "loading") {
    host.innerHTML = `<article class="sku-card is-load"><p>Looking up barcode…</p></article>`;
    return;
  }
  if (status === "empty") {
    host.innerHTML = "";
    return;
  }
  if (status === "miss") {
    host.innerHTML = `<article class="sku-card is-miss">
      <h3>Product not found</h3>
      <p>No match for <strong>${escapeXml(extra.code || "")}</strong>.</p>
      ${isAdmin() ? `<button type="button" class="btn dark" data-sku-new="${escapeXml(extra.code || "")}">Add this barcode</button>` : `<p class="fine">Ask an admin to add this product.</p>`}
    </article>`;
    return;
  }
  const inactive = sku.active === false;
  host.innerHTML = `<article class="sku-card ${inactive ? "is-off" : "is-hit"}">
    ${skuPhotoHtml(sku)}
    <div>
      <p class="kicker">${escapeXml(sku.category || "Product")}${inactive ? " · Inactive" : ""}</p>
      <h3>${escapeXml(sku.name)}</h3>
      <dl class="sku-meta">
        <div><dt>Price</dt><dd>${money(Number(sku.price) || 0)}</dd></div>
        <div><dt>Size</dt><dd>${escapeXml(sku.size || "—")}</dd></div>
        <div><dt>Colour</dt><dd>${escapeXml(sku.colour || "—")}</dd></div>
        <div><dt>Barcode</dt><dd>${escapeXml(sku.barcode)}</dd></div>
        <div><dt>Stock</dt><dd>${sku.stock}</dd></div>
      </dl>
      ${isAdmin() ? `<div class="account-actions">
        <button type="button" class="btn dark" data-sku-edit="${escapeXml(sku.id)}">Edit</button>
        <button type="button" class="btn line" data-sku-off="${escapeXml(sku.id)}">${inactive ? "Reactivate" : "Deactivate"}</button>
      </div>` : `<p class="fine">View only. Product changes are restricted to admins.</p>`}
    </div>
  </article>`;
}
function lookupBarcode(raw) {
  const code = String(raw || "").replace(/\s/g, "");
  const input = $("#scan-input");
  if (input) input.value = code;
  if (!code) {
    renderScanResult("empty", null, { message: "Scan a barcode into the box." });
    return;
  }
  renderScanResult("loading");
  window.setTimeout(() => {
    const sku = findSku(code);
    state.scanHit = sku || null;
    if (!sku) {
      renderScanResult("miss", null, { code, message: "No product for that barcode." });
      toast("Product not found");
    } else {
      renderScanResult("hit", sku, { message: sku.active === false ? "Inactive product." : "Match found." });
      toast(sku.name);
    }
    focusScan();
  }, 160);
}
function focusScan() {
  if (state.view !== "admin" || !state.staff) return;
  const input = $("#scan-input");
  const ae = document.activeElement;
  if (ae && (ae.closest("#sku-editor") || ae.id === "stock-q" || ae.closest("select") || ae.closest("textarea"))) return;
  input?.focus({ preventScroll: true });
}
function renderScanChips() {
  const host = $("#scan-chips");
  if (!host) return;
  host.innerHTML = state.stock.filter((row) => row.active !== false).slice(0, 8).map((row) =>
    `<button type="button" class="chip" data-scan="${row.barcode}">${escapeXml(row.size)} ${escapeXml(row.name.split(" ")[0])} · ${row.barcode.slice(-4)}</button>`
  ).join("");
}
function renderStockList() {
  const host = $("#stock-list");
  const note = $("#stock-note");
  if (!host) return;
  const q = (state.stockQuery || "").trim().toLowerCase();
  const rows = state.stock.filter((row) => {
    if (!q) return true;
    return [row.name, row.barcode, row.size, row.colour, row.category].join(" ").toLowerCase().includes(q);
  });
  if (note) note.textContent = `${rows.length} product${rows.length === 1 ? "" : "s"} · ${isAdmin() ? "you can edit" : "view only"}`;
  if (!rows.length) {
    host.innerHTML = `<p class="empty">No products match that search.</p>`;
    return;
  }
  host.innerHTML = rows.slice(0, 80).map((row) => `
    <article class="stock-row ${row.active === false ? "is-off" : ""}">
      ${skuPhotoHtml(row)}
      <div>
        <strong>${escapeXml(row.name)}</strong>
        <p>${escapeXml(row.size || "—")} · ${escapeXml(row.colour || "—")} · ${escapeXml(row.barcode)}</p>
        <p>${money(Number(row.price) || 0)} · stock ${row.stock}${row.active === false ? " · inactive" : ""}</p>
      </div>
      <button type="button" class="btn line" data-scan="${row.barcode}">Scan</button>
      ${isAdmin() ? `<button type="button" class="btn dark" data-sku-edit="${escapeXml(row.id)}">Edit</button>` : ""}
    </article>`).join("");
}
function fillSkuForm(sku) {
  $("#sku-title").textContent = sku ? "Edit product" : "Add product";
  $("#sku-err").textContent = "";
  $("#sku-barcode").value = sku?.barcode || "";
  $("#sku-name").value = sku?.name || "";
  $("#sku-category").value = sku?.category || "Jersey";
  $("#sku-size").value = sku?.size || "M";
  $("#sku-colour").value = sku?.colour || "";
  $("#sku-price").value = sku?.price ?? BASE_PRICE;
  $("#sku-stock").value = sku?.stock ?? 0;
  $("#sku-image").value = sku?.image || "";
  $("#sku-file").value = "";
  $("#sku-active").checked = sku?.active !== false;
  $("#sku-deactivate").hidden = !sku;
  state.editingSku = sku?.id || null;
}
function openSkuEditor(sku) {
  if (!isAdmin()) return toast("Only admins can change products.");
  fillSkuForm(sku || null);
  $("#sku-editor")?.showModal();
}
function closeSkuEditor() {
  $("#sku-editor")?.close();
  state.editingSku = null;
  focusScan();
}
function readSkuForm() {
  const barcode = $("#sku-barcode").value.replace(/\s/g, "");
  const name = $("#sku-name").value.trim();
  const price = Number($("#sku-price").value);
  const stock = Number($("#sku-stock").value);
  if (!barcode || barcode.length < 6) return { err: "Add a barcode of at least 6 digits." };
  if (!name) return { err: "Add a product name." };
  if (!Number.isFinite(price) || price < 0) return { err: "Add a price in KES." };
  if (!Number.isFinite(stock) || stock < 0) return { err: "Add a stock quantity." };
  const dup = state.stock.find((row) => row.barcode === barcode && row.id !== state.editingSku);
  if (dup) return { err: "That barcode is already on another product." };
  return {
    sku: {
      id: state.editingSku || `sku-${Date.now()}`,
      barcode,
      productId: findSku(barcode)?.productId || "",
      name,
      category: $("#sku-category").value,
      size: $("#sku-size").value.trim(),
      colour: $("#sku-colour").value.trim(),
      price,
      stock,
      image: $("#sku-image").value.trim(),
      active: $("#sku-active").checked,
    },
  };
}
function saveSkuFromForm() {
  const read = readSkuForm();
  if (read.err) {
    $("#sku-err").textContent = read.err;
    return;
  }
  const i = state.stock.findIndex((row) => row.id === read.sku.id);
  if (i >= 0) state.stock[i] = { ...state.stock[i], ...read.sku };
  else state.stock.unshift(read.sku);
  saveStock();
  closeSkuEditor();
  renderStockList();
  renderScanChips();
  lookupBarcode(read.sku.barcode);
  toast("Product saved");
}
function toggleSku(id, on) {
  if (!isAdmin()) return toast("Only admins can change products.");
  const sku = state.stock.find((row) => row.id === id);
  if (!sku) return;
  sku.active = on;
  saveStock();
  renderStockList();
  if (state.scanHit?.id === id) renderScanResult("hit", sku);
  toast(on ? "Product reactivated" : "Product deactivated");
}
function renderAdmin() {
  const gate = $("#admin-gate");
  const app = $("#admin-app");
  if (!gate || !app) return;
  if (!isStaff()) {
    app.hidden = true;
    gate.hidden = false;
    gate.innerHTML = staffGateHtml("admin");
    return;
  }
  gate.hidden = true;
  gate.innerHTML = "";
  app.hidden = false;
  paintStaffWho();
  $("#stock-add").hidden = !isAdmin();
  renderScanChips();
  renderStockList();
  if (state.scanHit) renderScanResult("hit", state.scanHit);
  else renderScanResult("empty", null, { message: "Click the scan box, then scan." });
  requestAnimationFrame(focusScan);
}

function deskStatusLabel(id) {
  return DESK_STATUSES.find((row) => row.id === id)?.label || "New";
}
function deskOrders() {
  ensureDeskOrders();
  const q = (state.deskQuery || "").trim().toLowerCase();
  return state.orders.filter((order) => {
    const status = order.deskStatus || (isPastOrder(order) ? "delivered" : "new");
    if (state.deskFilter !== "all" && status !== state.deskFilter) return false;
    if (!q) return true;
    const blob = [order.id, order.name, order.phone, order.pay, order.drop?.label, ...(order.items || []).map((item) => item.title)].join(" ").toLowerCase();
    return blob.includes(q);
  }).sort((a, b) => new Date(b.at) - new Date(a.at));
}
function ensureDeskOrders() {
  if (state.orders.some((order) => order.channel === "desk")) return;
  const samples = [
    { id: "NZ-D201", deskStatus: "new", hoursAgo: 0.2, name: "Amina Kilonzo", phone: "0712 440 118", drop: "Makutano", items: [{ title: "Kenya Harambee Stars T-shirt", qty: 2, size: "L", price: 1400, printName: "AMINA", number: "12", badge: "" }] },
    { id: "NZ-D202", deskStatus: "preparing", hoursAgo: 1.1, name: "Brian Gitonga", phone: "0792 556 018", drop: "pickup", items: [{ title: "Liverpool T-shirt", qty: 1, size: "M", price: 1400, printName: "", number: "8", badge: "" }] },
    { id: "NZ-D203", deskStatus: "ready", hoursAgo: 2.4, name: "Faith Kawira", phone: "0708 331 904", drop: "Kaaga", items: [{ title: "Arsenal T-shirt", qty: 1, size: "S", price: 1800, printName: "FAITH", number: "7", badge: "" }] },
    { id: "NZ-D204", deskStatus: "dispatched", hoursAgo: 3.5, name: "Peter Mutuma", phone: "0722 109 443", drop: "Nkubu", items: [{ title: "Manchester City T-shirt", qty: 1, size: "XL", price: 1400, printName: "", number: "", badge: "" }], courier: "Glovo Meru", tracking: "GLV-88421" },
    { id: "NZ-D205", deskStatus: "delivered", hoursAgo: 28, name: "Lucy Nkirote", phone: "0741 220 090", drop: "Gakoromone", items: [{ title: "Barcelona T-shirt", qty: 1, size: "M", price: 1400, printName: "LUCY", number: "10", badge: "" }], courier: "Nizu rider", tracking: "NZR-2201" },
  ];
  samples.forEach((row) => {
    const pickup = row.drop === "pickup";
    const place = pickup ? SHOP : (DROPS.find((spot) => spot.label.toLowerCase().includes(String(row.drop).toLowerCase())) || DROPS[0]);
    const quote = pickup ? { distanceKm: 0, fee: 0, minutes: 0 } : deliveryQuote(SHOP, place);
    const bag = row.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    state.orders.push({
      id: row.id,
      at: new Date(Date.now() - row.hoursAgo * 3600000).toISOString(),
      email: "",
      name: row.name,
      phone: row.phone,
      pay: "mpesa",
      payRef: `NL${row.id.replace(/\D/g, "")}`,
      payHint: row.phone,
      bag,
      delivery: quote.fee,
      total: bag + quote.fee,
      drop: pickup
        ? { mode: "pickup", label: SHOP.address, lat: SHOP.lat, lng: SHOP.lng, distanceKm: 0, fee: 0, minutes: 0 }
        : { mode: "delivery", label: place.label, lat: place.lat, lng: place.lng, distanceKm: quote.distanceKm, fee: quote.fee, minutes: quote.minutes },
      rider: pickRider(Number(row.id.replace(/\D/g, "")) || 3),
      deskStatus: row.deskStatus,
      channel: "desk",
      courier: row.courier || "",
      tracking: row.tracking || "",
      staffNote: row.deskStatus === "preparing" ? "Print name before bagging." : "",
      items: row.items,
    });
  });
  saveOrders();
}
function renderDeskFilters() {
  const host = $("#desk-filters");
  if (!host) return;
  const counts = { all: state.orders.length };
  DESK_STATUSES.forEach((row) => {
    counts[row.id] = state.orders.filter((order) => (order.deskStatus || "new") === row.id).length;
  });
  host.innerHTML = [`all`, ...DESK_STATUSES.map((row) => row.id)].map((id) => {
    const label = id === "all" ? "All" : deskStatusLabel(id);
    return `<button type="button" data-desk-filter="${id}" aria-pressed="${state.deskFilter === id}">${label} ${counts[id] || 0}</button>`;
  }).join("");
}
function renderDeskList() {
  const host = $("#desk-list");
  if (!host) return;
  const rows = deskOrders();
  if (!rows.length) {
    host.innerHTML = `<p class="empty">No orders in this filter.</p>`;
    return;
  }
  host.innerHTML = rows.map((order) => {
    const status = order.deskStatus || "new";
    const paid = order.pay === "card" ? "Card paid" : "M-Pesa paid";
    return `<button type="button" class="desk-row ${state.deskOpen === order.id ? "is-on" : ""}" data-desk-open="${order.id}">
      <header>
        <strong>${order.id}</strong>
        <span class="order-status is-${status}">${deskStatusLabel(status)}</span>
      </header>
      <p>${escapeXml(order.name)} · ${escapeXml(order.phone || "—")}</p>
      <p>${new Date(order.at).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · ${paid}</p>
      <p>${order.drop?.mode === "pickup" ? "Pickup · Shop B25" : `Deliver · ${escapeXml(order.drop?.label || "pin")}`}</p>
    </button>`;
  }).join("");
}
function renderDeskDetail() {
  const host = $("#desk-detail");
  if (!host) return;
  const order = findOrder(state.deskOpen);
  if (!order) {
    host.hidden = true;
    host.innerHTML = "";
    return;
  }
  const status = order.deskStatus || "new";
  host.hidden = false;
  host.innerHTML = `
    <header>
      <div>
        <p class="kicker">${order.id}</p>
        <h2>${escapeXml(order.name)}</h2>
      </div>
      <button type="button" class="text-btn" data-desk-close>Close</button>
    </header>
    <p>${new Date(order.at).toLocaleString("en-KE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
    <dl class="sku-meta">
      <div><dt>Contact</dt><dd>${escapeXml(order.phone || "—")}</dd></div>
      <div><dt>Payment</dt><dd>${order.pay === "card" ? "Card" : "M-Pesa"} · ${escapeXml(order.payRef || "paid")}</dd></div>
      <div><dt>Method</dt><dd>${order.drop?.mode === "pickup" ? "Pickup at Shop B25" : `Delivery · ${escapeXml(order.drop?.label || "")}`}</dd></div>
      <div><dt>Total</dt><dd>${money(order.total)}</dd></div>
    </dl>
    <p class="pdp-print-label">Items</p>
    <ul class="track-items">${order.items.map((item) => `<li>${item.qty} × ${escapeXml(item.title)}${item.size ? ` · ${escapeXml(item.size)}` : ""}${item.printName || item.number ? ` · ${escapeXml([item.printName, item.number ? "#" + item.number : ""].filter(Boolean).join(" "))}` : ""}</li>`).join("")}</ul>
    <p class="pdp-print-label">Status</p>
    <div class="seg wrap-seg" role="group" aria-label="Dispatch status">
      ${DESK_STATUSES.map((row) => `<button type="button" data-desk-status="${row.id}" aria-pressed="${status === row.id}">${row.label}</button>`).join("")}
    </div>
    <label class="field">Courier
      <input id="desk-courier" value="${escapeXml(order.courier || "")}" placeholder="Nizu rider, Glovo…">
    </label>
    <label class="field">Tracking number
      <input id="desk-tracking" value="${escapeXml(order.tracking || "")}" placeholder="Optional">
    </label>
    <label class="field">Staff notes
      <textarea id="desk-note" rows="3" maxlength="240" placeholder="Print, size check, gate…">${escapeXml(order.staffNote || "")}</textarea>
    </label>
    <button type="button" class="btn dark" data-desk-save>Save dispatch details</button>`;
}
function openDeskOrder(id) {
  state.deskOpen = id;
  renderDeskList();
  renderDeskDetail();
}
function setDeskStatus(id) {
  const order = findOrder(state.deskOpen);
  if (!order) return;
  order.deskStatus = id;
  if (id === "dispatched" && !order.courier) order.courier = order.rider?.name ? `Rider ${order.rider.name}` : "Nizu rider";
  saveOrders();
  renderDeskFilters();
  renderDeskList();
  renderDeskDetail();
  toast(`${order.id} · ${deskStatusLabel(id)}`);
}
function saveDeskDetails() {
  const order = findOrder(state.deskOpen);
  if (!order) return;
  order.courier = $("#desk-courier")?.value.trim() || "";
  order.tracking = $("#desk-tracking")?.value.trim() || "";
  order.staffNote = $("#desk-note")?.value.trim() || "";
  saveOrders();
  toast("Dispatch details saved");
}
function renderDesk() {
  const gate = $("#desk-gate");
  const app = $("#desk-app");
  if (!gate || !app) return;
  if (!isStaff()) {
    app.hidden = true;
    gate.hidden = false;
    gate.innerHTML = staffGateHtml("desk");
    return;
  }
  gate.hidden = true;
  gate.innerHTML = "";
  app.hidden = false;
  paintStaffWho();
  ensureDeskOrders();
  renderDeskFilters();
  renderDeskList();
  renderDeskDetail();
}

function handleStaffLogin(form) {
  const data = new FormData(form);
  const err = form.querySelector("[data-staff-err]");
  const ok = signInStaff({
    email: String(data.get("email") || ""),
    password: String(data.get("password") || ""),
    pin: String(data.get("pin") || ""),
  });
  if (!ok) {
    if (err) err.textContent = "Check the staff email, password or PIN.";
    return;
  }
  if (form.dataset.staffLogin === "desk") renderDesk();
  else renderAdmin();
}

function bindStaff() {
  document.addEventListener("submit", (event) => {
    const login = event.target.closest("[data-staff-login]");
    if (login) {
      event.preventDefault();
      handleStaffLogin(login);
      return;
    }
    if (event.target.id === "scan-form") {
      event.preventDefault();
      lookupBarcode($("#scan-input")?.value);
      return;
    }
    if (event.target.id === "sku-form") {
      event.preventDefault();
      saveSkuFromForm();
    }
  });
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-staff-out]")) {
      signOutStaff();
      return;
    }
    const pinKey = target.closest("[data-pin-key]");
    if (pinKey) {
      const form = pinKey.closest("form");
      const input = form?.querySelector("[name=pin]");
      if (!input) return;
      const key = pinKey.dataset.pinKey;
      if (key === "C") input.value = "";
      else if (key === "Go") handleStaffLogin(form);
      else if (input.value.length < 4) input.value += key;
      return;
    }
    const scan = target.closest("[data-scan]");
    if (scan) {
      lookupBarcode(scan.dataset.scan);
      return;
    }
    if (target.id === "stock-add") {
      openSkuEditor(null);
      return;
    }
    const addCode = target.closest("[data-sku-new]");
    if (addCode) {
      openSkuEditor({ barcode: addCode.dataset.skuNew, name: "", category: "Jersey", size: "M", colour: "", price: BASE_PRICE, stock: 0, image: "", active: true });
      $("#sku-barcode").value = addCode.dataset.skuNew;
      return;
    }
    const edit = target.closest("[data-sku-edit]");
    if (edit) {
      openSkuEditor(state.stock.find((row) => row.id === edit.dataset.skuEdit));
      return;
    }
    const off = target.closest("[data-sku-off]");
    if (off) {
      const sku = state.stock.find((row) => row.id === off.dataset.skuOff);
      toggleSku(off.dataset.skuOff, sku?.active === false);
      return;
    }
    if (target.id === "sku-close") {
      closeSkuEditor();
      return;
    }
    if (target.id === "sku-deactivate") {
      const read = readSkuForm();
      if (read.sku) {
        read.sku.active = false;
        $("#sku-active").checked = false;
        saveSkuFromForm();
      }
      return;
    }
    const filter = target.closest("[data-desk-filter]");
    if (filter) {
      state.deskFilter = filter.dataset.deskFilter;
      renderDeskFilters();
      renderDeskList();
      return;
    }
    const open = target.closest("[data-desk-open]");
    if (open) {
      openDeskOrder(open.dataset.deskOpen);
      return;
    }
    if (target.closest("[data-desk-close]")) {
      state.deskOpen = "";
      renderDeskList();
      renderDeskDetail();
      return;
    }
    const st = target.closest("[data-desk-status]");
    if (st) {
      setDeskStatus(st.dataset.deskStatus);
      return;
    }
    if (target.closest("[data-desk-save]")) {
      saveDeskDetails();
    }
  });
  $("#stock-q")?.addEventListener("input", () => {
    state.stockQuery = $("#stock-q").value;
    renderStockList();
  });
  $("#desk-q")?.addEventListener("input", () => {
    state.deskQuery = $("#desk-q").value;
    renderDeskList();
  });
  $("#sku-file")?.addEventListener("change", () => {
    const file = $("#sku-file").files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { $("#sku-image").value = String(reader.result || ""); };
    reader.readAsDataURL(file);
  });
  $("#sku-editor")?.addEventListener("close", () => { state.editingSku = null; });
  document.addEventListener("keydown", (event) => {
    if (state.view !== "admin" || !state.staff) return;
    if (event.key === "Escape") return;
    const ae = document.activeElement;
    if (ae && (ae.closest("#sku-editor") || ae.id === "stock-q")) return;
    if (ae !== $("#scan-input") && event.key.length === 1) focusScan();
  });
}

bindStaff();
ensureDeskOrders();
