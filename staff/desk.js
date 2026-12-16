const STOCK_KEY = "nizu-stock";
const STAFF_KEY = "nizu-staff";
const DESK_STATUSES = [
  { id: "new", label: "New" },
  { id: "preparing", label: "Packing" },
  { id: "ready", label: "Ready" },
  { id: "dispatched", label: "Dispatched" },
  { id: "delivered", label: "Delivered" },
];
const LIVE_STATUSES = new Set(["new", "preparing"]);
const ADMIN_PANELS = new Set(["scan", "products", "sales", "users", "discounts"]);
const PANEL_TITLES = { scan: "Checkout", products: "Products", sales: "Sales", users: "Customer database", discounts: "Discounts", orders: "Orders", archives: "Archives", upload: "Jerseys" };
const SALES_KEY = "nizu-sales";
const TILL_KEY = "nizu-till";
const EAN_L = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const EAN_G = ["0100111", "0110011", "0011011", "0100001", "0011101", "0111001", "0000101", "0010001", "0001001", "0010111"];
const EAN_R = ["1110010", "1100110", "1101100", "1000010", "1011100", "1001110", "1010000", "1000100", "1001000", "1110100"];
const EAN_PARITY = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
const KIT_LABEL = { home: "Home", away: "Away", third: "Third" };
const SKU_CLUBS = ["man-utd", "chelsea", "liverpool", "arsenal", "man-city", "kenya", "kenya-rugby", "springboks", "all-blacks", "ireland-rugby", "leinster", "nizu-tee", "nizu-polo", "barcelona", "real-madrid"];
const SKU_SIZES = ["S", "M", "L", "XL"];
const KIT_SEASONS = ["26/27", "25/26", "24/25", "23/24", "22/23", "21/22", "20/21", "19/20", "18/19"];
const SITE = document.body.dataset.desk;
const desk = {
  panel: SITE === "admin" ? "scan" : "orders",
  open: "",
  stockQuery: "",
  orderQuery: "",
  archiveQuery: "",
  scanHit: null,
  scanHits: [],
  giftScan: null,
  miss: "",
  editingSku: null,
  kitFront: "",
  kitBack: "",
  basket: loadJson(TILL_KEY, []) || [],
  pay: "cash",
  tender: "",
  customer: { name: "", phone: "" },
  lastSale: null,
  holds: [],
  stkPin: "",
  customLine: "",
  cardTimers: [],
  dealQuery: "",
  dealSeason: "all",
  riderForm: false,
};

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
  return null;
}
function saveStaff() {
  try { localStorage.removeItem(STAFF_KEY); } catch (err) { /* ignore */ }
}

state.stock = loadStock();
state.staff = loadStaff();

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
function loadSales() {
  const rows = loadJson(SALES_KEY, []);
  return Array.isArray(rows) ? rows : [];
}
function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(state.sales || []));
}
function saveTill() {
  localStorage.setItem(TILL_KEY, JSON.stringify(desk.basket));
}
state.sales = loadSales();

function newBarcode() {
  for (let n = 0; n < 50; n += 1) {
    const body = `890${String((Date.now() + n) % 1e9).padStart(9, "0")}`;
    const code = body + ean13Check(body);
    if (!findSku(code)) return code;
  }
  return `890${String(Date.now() % 1e9).padStart(9, "0")}0`;
}
function ean13Svg(raw) {
  const digits = String(raw || "").replace(/\D/g, "").padStart(13, "0").slice(0, 13);
  const bits = ["101"];
  const parity = EAN_PARITY[Number(digits[0])] || EAN_PARITY[0];
  for (let i = 1; i <= 6; i += 1) bits.push((parity[i - 1] === "L" ? EAN_L : EAN_G)[Number(digits[i])]);
  bits.push("01010");
  for (let i = 7; i <= 12; i += 1) bits.push(EAN_R[Number(digits[i])]);
  bits.push("101");
  const pattern = bits.join("");
  const rects = [...pattern].map((b, i) => (b === "1" ? `<rect x="${i}" y="0" width="1" height="48"/>` : "")).join("");
  return `<svg class="barcode" viewBox="0 0 ${pattern.length} 62" xmlns="http://www.w3.org/2000/svg">${rects}<text x="${pattern.length / 2}" y="60" text-anchor="middle" font-size="9" font-family="ui-monospace,monospace">${digits}</text></svg>`;
}
function printHtml(title, inner) {
  const frame = $("#print-frame");
  if (!frame) return window.print();
  const doc = frame.contentDocument;
  doc.open();
  doc.write(`<!DOCTYPE html><html><head><title>${escapeXml(title)}</title>
    <style>
      @page { margin: 10mm; }
      body { font-family: Inter, Arial, sans-serif; color: #111; padding: 0; font-size: 12px; }
      .slip { width: 320px; margin: 0 auto; }
      header { text-align: center; padding: 8px 0 4px; }
      header h1 { font-size: 18px; letter-spacing: .16em; margin: 8px 0 0; }
      header p { margin: 2px 0 0; color: #666; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; font-size: 10px; }
      .addr { text-align: center; color: #444; font-size: 11px; line-height: 1.45; margin: 8px 0 12px; }
      .banner { background: #111; color: #fff; text-align: center; font-weight: 800; letter-spacing: .18em; font-size: 11px; padding: 8px; border-radius: 4px; }
      table { width: 100%; border-collapse: collapse; }
      .meta { margin: 12px 0; }
      .meta td { padding: 3px 0; color: #333; }
      .meta td:last-child { text-align: right; font-weight: 700; }
      .lines td { padding: 6px 0; border-bottom: 1px dashed #ddd; vertical-align: top; }
      .lines small { display: block; color: #666; font-size: 10px; margin-top: 2px; }
      .r { text-align: right; }
      .tot td { border-top: 2px solid #111; border-bottom: none; font-size: 15px; font-weight: 800; padding-top: 10px; }
      .note { border: 2px solid #111; padding: 10px; margin: 12px 0; font-size: 12px; }
      footer { text-align: center; margin-top: 16px; border-top: 2px solid #111; padding-top: 10px; }
      footer p { margin: 3px 0; }
      svg.barcode { width: 180px; height: 56px; display: block; margin: 8px auto; }
      .label { width: 240px; text-align: center; }
      .nizu-mark { display: block; margin: 0 auto; }
      @media print { body { padding: 0; } }
    </style></head><body>${inner}</body></html>`);
  doc.close();
  frame.contentWindow.focus();
  frame.contentWindow.print();
}
function lineBadges(line) {
  return Array.isArray(line?.badgeIds) ? line.badgeIds.filter((id) => id && id !== "none") : [];
}
function lineBadgeFee(line) {
  const ids = lineBadges(line);
  if (!ids.length) return 0;
  if (typeof badgeFeeOf === "function") return badgeFeeOf(ids);
  return ids.reduce((sum, id) => sum + (typeof badgePriceOf === "function" ? badgePriceOf(id) : 0), 0);
}
function linePrint(line) {
  const print = typeof printCost === "function" ? printCost(line.printName, line.number) : 0;
  return (print + lineBadgeFee(line)) * (line.qty || 1);
}
function lineCustomLabel(line) {
  const bits = [];
  if (line.printName) bits.push(line.printName);
  if (line.number) bits.push(`#${line.number}`);
  lineBadges(line).forEach((id) => {
    const badge = typeof badgeById === "function" ? badgeById(id) : null;
    if (badge?.name) bits.push(badge.name);
  });
  return bits.join(" · ");
}
function lineTotal(line) {
  return (Number(line.price) || 0) * (line.qty || 1) + linePrint(line);
}
function basketTotals() {
  return desk.basket.reduce((sum, line) => {
    sum.units += line.qty || 0;
    sum.goods += (Number(line.price) || 0) * (line.qty || 1);
    sum.custom += linePrint(line);
    sum.total = sum.goods + sum.custom;
    return sum;
  }, { units: 0, goods: 0, custom: 0, total: 0 });
}
function nextSaleId() {
  const n = (state.sales.length + 1);
  return `NZ-T${String(1000 + n)}`;
}
function todayStamp(iso) {
  return new Date(iso).toDateString() === new Date().toDateString();
}
function weekAgo(iso) {
  return Date.now() - new Date(iso).getTime() < 7 * 86400000;
}
function siteOf(panel) {
  return ADMIN_PANELS.has(panel) ? "admin" : "dispatch";
}
function waitLabel(iso) {
  const ms = Math.max(0, Date.now() - new Date(iso).getTime());
  const m = Math.floor(ms / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  return `${Math.floor(h / 24)}d ${h % 24}h`;
}
function clockLabel(iso) {
  return new Date(iso).toLocaleString("en-KE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}
function nowClock() {
  return new Date().toLocaleString("en-KE", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
function orderStatus(order) {
  return order.deskStatus || (typeof isPastOrder === "function" && isPastOrder(order) ? "delivered" : "new");
}
function isArchived(order) {
  const status = orderStatus(order);
  return status === "dispatched" || status === "delivered" || status === "ready";
}
function deskStatusLabel(id) {
  return (DESK_STATUSES.find((row) => row.id === id) || { label: id }).label;
}
function qtyOf(order) {
  return (order.items || []).reduce((sum, item) => sum + (item.qty || 1), 0);
}
function dropLabel(order) {
  if (order.drop?.mode === "pickup") return "Pickup · B25";
  return [order.drop?.label, order.drop?.address, order.drop?.note].filter(Boolean).filter((part, i, arr) => arr.indexOf(part) === i).join(" · ") || "Delivery";
}

function paintWho() {
  const el = $("[data-who]");
  if (!el || !state.staff) return;
  el.textContent = `${state.staff.name} · ${state.staff.role === "admin" ? "Admin" : "Dispatch"}`;
}
function staffAllowed(user) {
  if (!user) return false;
  if (SITE === "admin") return user.role === "admin";
  return user.role === "admin" || user.role === "desk";
}
function applyStaff(user) {
  if (!staffAllowed(user)) {
    state.staff = null;
    saveStaff();
    return false;
  }
  state.staff = { id: user.id, email: user.email, name: user.name, role: user.role, phone: user.phone || "" };
  saveStaff();
  return true;
}
function signOutStaff() {
  void (async () => {
    try { await payFetch("/api/auth/logout", { method: "POST" }); } catch (err) { /* ignore */ }
    setAuthToken("");
    state.staff = null;
    saveStaff();
    paint();
  })();
}

function gateHtml() {
  const label = SITE === "admin" ? "Admin" : "Dispatch";
  const hint = SITE === "admin"
    ? "Email <strong>admin@nizusfashion.co.ke</strong> · password <strong>Admin123!</strong>"
    : "Email <strong>desk@nizusfashion.co.ke</strong> · password <strong>Desk123!</strong>";
  return `<form class="login" data-login autocomplete="off">
    <h1>NIZU</h1>
    <p class="site">${label}</p>
    <label>Email<input name="email" type="email" value="${SITE === "admin" ? "admin@nizusfashion.co.ke" : "desk@nizusfashion.co.ke"}" autocomplete="username" required></label>
    <label>Password<span class="secret-field">
      <input name="password" type="password" autocomplete="current-password" required>
      <button type="button" class="peek-pass" data-peek-pass aria-label="Hold to view password">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>
      </button>
    </span></label>
    <button type="submit" class="btn">Sign in</button>
    <p class="hint">${hint}</p>
    <p class="err" data-err></p>
  </form>`;
}

function skuPhotoHtml(sku) {
  const src = sku?.image && typeof assetUrl === "function" ? assetUrl(sku.image) : sku?.image;
  if (src) return `<img class="sku-shot" src="${escapeXml(src)}" alt="">`;
  const product = findProduct(sku?.productId);
  if (product) {
    const colorId = sku.colorId || product.colors?.[0]?.id || "home";
    const record = photoRecord(product, activeSeason(product), colorId, "front");
    if (record?.src) return `<img class="sku-shot" src="${escapeXml(assetUrl(record.src))}" alt="">`;
    if (product.image && typeof isInventedFile === "function" && !isInventedFile(product.image)) {
      return `<img class="sku-shot" src="${escapeXml(assetUrl(product.image))}" alt="">`;
    }
  }
  return `<div class="no-photo sku-shot"></div>`;
}
function addToBasket(sku) {
  if (!sku) return;
  if (sku.active === false) return toast("Inactive");
  const same = desk.basket.find((line) => line.skuId === sku.id && !line.printName && !line.number && !lineBadges(line).length);
  if (same) same.qty += 1;
  else {
    desk.basket.push({
      id: `ln-${Date.now()}`,
      skuId: sku.id,
      productId: sku.productId || "",
      colorId: sku.colorId || "",
      barcode: sku.barcode,
      name: sku.name,
      size: sku.size || "",
      colour: sku.colour || "",
      price: Number(sku.price) || 0,
      qty: 1,
      printName: "",
      number: "",
      badgeIds: [],
      badgeId: "none",
    });
  }
  desk.scanHit = sku;
  desk.scanHits = [];
  desk.giftScan = null;
  desk.miss = "";
  saveTill();
  renderPos();
  toast(sku.name);
}
async function lookupGiftQr(code) {
  desk.miss = "";
  desk.scanHit = null;
  desk.scanHits = [];
  try {
    const data = await payFetch("/api/gift/scan", { method: "POST", body: { payload: code } });
    desk.giftScan = data || { ok: false, error: "Could not read that gift QR." };
    renderPos();
    toast(data?.ok ? data.message : (data?.error || "Gift QR not valid"));
  } catch {
    desk.giftScan = { ok: false, error: "Could not reach the shop to check this QR." };
    renderPos();
    toast("Could not reach the shop to check this QR.");
  }
}
function lookupBarcode(raw) {
  const code = String(raw || "").trim();
  const input = $("#scan-input");
  if (input) input.value = "";
  if (!code) {
    desk.miss = "";
    desk.scanHits = [];
    desk.giftScan = null;
    renderPos();
    return;
  }
  if (/^NG1\|/.test(code) || /^NIZUG\|/.test(code)) {
    void lookupGiftQr(code);
    return;
  }
  const sku = findSku(code.replace(/\s/g, ""));
  if (sku) {
    addToBasket(sku);
    return;
  }
  const q = code.toLowerCase();
  const hits = state.stock.filter((row) => row.active !== false && [row.name, row.size, row.colour, row.barcode].join(" ").toLowerCase().includes(q));
  if (hits.length === 1) {
    addToBasket(hits[0]);
    return;
  }
  if (hits.length > 1) {
    desk.scanHits = hits.slice(0, 10);
    desk.scanHit = null;
    desk.miss = "";
    renderPos();
    return;
  }
  desk.scanHit = null;
  desk.scanHits = [];
  desk.miss = code.replace(/\s/g, "");
  renderPos();
  toast("Not found");
}
function renderPos() {
  const host = $("#pos-root");
  if (!host) return;
  const sku = desk.scanHit;
  const tot = basketTotals();
  const change = desk.pay === "cash" ? Math.max(0, (Number(desk.tender) || 0) - tot.total) : 0;
  host.innerHTML = `
    <div class="pos-lane">
      <form id="scan-form" class="scan-bar" autocomplete="off">
        <input id="scan-input" name="barcode" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Scan barcode or gift QR">
        <button type="submit" class="btn">Add</button>
      </form>
      ${desk.giftScan ? `<div class="pos-hit${desk.giftScan.ok ? "" : " is-bad"}">
        <div>
          <h3>${desk.giftScan.ok ? "Gift card" : "Gift QR"}</h3>
          <p>${escapeXml(desk.giftScan.ok
            ? `${desk.giftScan.card?.holder || "Owner"} · ${desk.giftScan.card?.ownerEmail || ""}`
            : (desk.giftScan.error || "Not valid"))}</p>
          ${desk.giftScan.ok ? `<p>Balance ${money(Number(desk.giftScan.card?.balance) || 0)} · ${escapeXml(desk.giftScan.message || "Valid for this owner.")}</p>` : ""}
        </div>
        <strong>${desk.giftScan.ok ? money(Number(desk.giftScan.card?.balance) || 0) : "No"}</strong>
      </div>` : ""}
      ${sku ? `<div class="pos-hit">
        ${skuPhotoHtml(sku)}
        <div>
          <h3>${escapeXml(sku.name)}</h3>
          <p>${escapeXml(sku.size || "—")} · ${escapeXml(sku.colour || "—")}</p>
          <p>${escapeXml(sku.barcode)} · stock ${sku.stock}</p>
        </div>
        <strong>${money(Number(sku.price) || 0)}</strong>
      </div>` : ""}
      ${desk.miss ? `<div class="pos-miss">
        <h3>${escapeXml(desk.miss)}</h3>
        ${isAdmin() ? `<button type="button" class="btn" data-sku-new="${escapeXml(desk.miss)}">Add product</button>` : ""}
      </div>` : ""}
      ${desk.scanHits.length ? `<div class="hits">${desk.scanHits.map((row) =>
        `<button type="button" data-scan="${row.barcode}">${escapeXml(row.name)} · ${escapeXml(row.size || "")} · ${escapeXml(row.colour || "")}<br>${money(Number(row.price) || 0)}</button>`
      ).join("")}</div>` : ""}
    </div>
    <aside class="pos-till">
      <div class="till-head">
        <h2>Sale</h2>
        <span>${tot.units} item${tot.units === 1 ? "" : "s"}</span>
      </div>
      <div class="till-lines">
        ${desk.basket.map((line) => {
          const custom = lineCustomLabel(line);
          const sku = state.stock.find((row) => row.id === line.skuId) || line;
          return `<div class="till-line" data-line="${line.id}">
            <div class="till-thumb">${skuPhotoHtml(sku)}</div>
            <div class="till-copy">
              <div class="till-title">
                <strong>${escapeXml(line.name)}</strong>
                <span class="sum">${money(lineTotal(line))}</span>
              </div>
              <p class="meta">${escapeXml(line.size || "—")} · ${escapeXml(line.colour || "—")}</p>
              <div class="qty-row">
                <button type="button" data-qty="-1">−</button>
                <span>${line.qty}</span>
                <button type="button" data-qty="1">+</button>
                <button type="button" class="icon-x" data-void>×</button>
              </div>
              <button type="button" class="btn-customize${custom ? " is-on" : ""}" data-customize-line="${line.id}">${custom ? "Edit customize" : "Customize"}</button>
              ${custom ? `<p class="custom-chip">${escapeXml(custom)}</p>` : ""}
            </div>
          </div>`;
        }).join("") || `<div class="till-empty">Scan a tag</div>`}
      </div>
      <div class="cust-row">
        <input id="till-name" placeholder="Customer" value="${escapeXml(desk.customer.name)}">
        <input id="till-phone" placeholder="Phone" value="${escapeXml(desk.customer.phone)}">
      </div>
      <div class="till-totals">
        <div><span>Jerseys</span><span>${money(tot.goods)}</span></div>
        <div><span>Name / number / badges</span><span>${money(tot.custom)}</span></div>
        <div class="grand"><span>Total</span><span>${money(tot.total)}</span></div>
      </div>
      <div class="pay-row">
        <button type="button" data-pay="cash" class="pay-cash ${desk.pay === "cash" ? "is-on" : ""}">Cash</button>
        <button type="button" data-pay="mpesa" class="pay-mpesa ${desk.pay === "mpesa" ? "is-on" : ""}" aria-label="M-PESA">${mpesaLogo()}</button>
        <button type="button" data-pay="card" class="pay-card ${desk.pay === "card" ? "is-on" : ""}">Card</button>
      </div>
      ${desk.pay === "cash" ? `<div class="tender-row">
        <input id="till-tender" inputmode="numeric" placeholder="Cash in" value="${escapeXml(desk.tender)}">
        <strong>${money(change)}</strong>
      </div>` : ""}
      ${desk.pay === "mpesa" ? `<div class="stk-box">
        <input id="stk-phone" placeholder="07xx xxx xxx" value="${escapeXml(desk.customer.phone)}">
        <button type="button" class="btn mpesa" data-stk>${mpesaLogo("mpesa-sm")} Send STK</button>
      </div>` : ""}
      <div class="till-actions">
        <button type="button" class="btn ghost" data-hold>Hold</button>
        <button type="button" class="btn ghost" data-clear>Clear</button>
        <button type="button" class="btn ghost" data-print-draft>Print</button>
        <button type="button" class="btn ${desk.pay === "mpesa" ? "mpesa" : ""}" data-pay-now>${desk.pay === "mpesa" ? `${mpesaLogo("mpesa-sm")} Send STK` : desk.pay === "card" ? "Tap card" : "Pay"}</button>
        ${desk.lastSale ? `<button type="button" class="btn live wide" data-reprint>Print receipt</button>` : ""}
      </div>
    </aside>`;
  requestAnimationFrame(() => $("#scan-input")?.focus());
}
function nizuMark(size = 48) {
  return `<svg class="nizu-mark" width="${size}" height="${size}" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" rx="12" fill="#111"/><text x="32" y="46" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="34" fill="#fff">N</text></svg>`;
}
function receiptInner(sale, draft) {
  const tot = sale.totals || basketTotals();
  const items = sale.items || desk.basket;
  const customLines = items.filter((line) => line.printName || line.number || lineBadges(line).length);
  const pay = sale.pay || desk.pay;
  const customer = sale.customer || desk.customer || {};
  const cashier = sale.cashier || state.staff?.name || "";
  return `
    <div class="slip">
      <header>
        ${nizuMark(56)}
        <h1>NIZU'S FASHION</h1>
        <p>Jerseys · Meru</p>
      </header>
      <p class="addr">Shop B25, Tashmara Mall, Meru<br>+254 711 392 840 · care@nizusfashion.co.ke<br>@nizusfashion</p>
      <div class="banner">${draft ? "QUOTE" : "OFFICIAL RECEIPT"}</div>
      <table class="meta">
        <tr><td>Receipt</td><td>${escapeXml(sale.id || "—")}</td></tr>
        <tr><td>Date</td><td>${clockLabel(sale.at || new Date().toISOString())}</td></tr>
        <tr><td>Cashier</td><td>${escapeXml(cashier || "—")}</td></tr>
        <tr><td>Customer</td><td>${escapeXml(customer.name || "Walk-in")}</td></tr>
        <tr><td>Phone</td><td>${escapeXml(customer.phone || "—")}</td></tr>
        <tr><td>Pay</td><td>${escapeXml(pay.toUpperCase())}${sale.ref ? ` · ${escapeXml(sale.ref)}` : ""}</td></tr>
      </table>
      <table class="lines">
        ${items.map((line) => `<tr>
          <td>${line.qty} × ${escapeXml(line.name)}<small>${escapeXml(line.size || "")} ${escapeXml(line.colour || "")}${lineCustomLabel(line) ? ` · ${escapeXml(lineCustomLabel(line))}` : ""}</small></td>
          <td class="r">${money(lineTotal(line))}</td>
        </tr>`).join("")}
        <tr><td>Jerseys</td><td class="r">${money(tot.goods)}</td></tr>
        <tr><td>Name / number / badges</td><td class="r">${money(tot.custom)}</td></tr>
        <tr class="tot"><td>Total</td><td class="r">${money(tot.total)}</td></tr>
        ${pay === "cash" ? `<tr><td>Cash</td><td class="r">${money(sale.tender || 0)}</td></tr><tr><td>Change</td><td class="r">${money(sale.change || 0)}</td></tr>` : ""}
      </table>
      ${customLines.length ? `<div class="note"><b>CUSTOMIZE</b><br>${customLines.map((line) => `${escapeXml(line.name)} ${escapeXml(line.size || "")} · ${escapeXml(lineCustomLabel(line))}`).join("<br>")}<br>Take this receipt to the print desk.</div>` : ""}
      <footer>
        <p>Thank you for shopping at Nizu's Fashion</p>
        <p>Name and number printed in-house</p>
      </footer>
    </div>`;
}
function printReceipt(sale, draft) {
  printHtml(draft ? "Quote" : sale.id, receiptInner(sale, draft));
}
function printLabel(sku) {
  if (!sku?.barcode) return toast("Barcode");
  printHtml("Label", `<div class="label">
    <h2>NIZU</h2>
    <p>${escapeXml(sku.name || "")}</p>
    <p>${escapeXml(sku.size || "")} · ${escapeXml(sku.colour || sku.kit || "")}</p>
    <p><strong>${money(Number(sku.price) || 0)}</strong></p>
    ${ean13Svg(sku.barcode)}
  </div>`);
}
function completeSale(method) {
  if (!desk.basket.length) return toast("Empty");
  const pay = method || desk.pay;
  desk.pay = pay;
  const tot = basketTotals();
  const tender = Number(desk.tender) || 0;
  if (pay === "cash" && tender < tot.total) return toast("Cash");
  const sale = {
    id: nextSaleId(),
    at: new Date().toISOString(),
    cashier: state.staff?.name || "",
    pay,
    tender: desk.pay === "cash" ? tender : 0,
    change: desk.pay === "cash" ? Math.max(0, tender - tot.total) : 0,
    ref: desk.pay === "mpesa" ? prettyPhone(desk.customer.phone) : desk.pay === "card" ? "CARD" : "",
    customer: { ...desk.customer },
    items: desk.basket.map((line) => ({ ...line })),
    totals: tot,
    units: tot.units,
    total: tot.total,
  };
  desk.basket.forEach((line) => {
    const sku = state.stock.find((row) => row.id === line.skuId);
    if (sku) sku.stock = Math.max(0, (Number(sku.stock) || 0) - line.qty);
  });
  saveStock();
  state.sales.unshift(sale);
  saveSales();
  desk.lastSale = sale;
  desk.basket = [];
  desk.tender = "";
  desk.customer = { name: "", phone: "" };
  saveTill();
  renderPos();
  renderSales();
  toast(sale.id);
}
function holdSale() {
  if (!desk.basket.length) return;
  desk.holds.push({ at: Date.now(), basket: desk.basket.map((line) => ({ ...line })) });
  desk.basket = [];
  saveTill();
  renderPos();
  toast("Held");
}
function closePayStage() {
  const stage = $("#pay-stage");
  (desk.cardTimers || []).forEach((id) => window.clearTimeout(id));
  desk.cardTimers = [];
  if (!stage) return;
  stage.hidden = true;
  stage.classList.remove("is-tapped", "is-stk", "is-card", "is-tapping");
  stage.innerHTML = "";
  desk.stkPin = "";
}
function tillPhone() {
  return kenyaPhone($("#stk-phone")?.value || desk.customer.phone || $("#till-phone")?.value || "");
}
function startPay() {
  if (!desk.basket.length) return toast("Empty");
  if (desk.pay === "mpesa") return openStk();
  if (desk.pay === "card") return openCardTap();
  completeSale();
}
function openStk() {
  if (!desk.basket.length) return toast("Empty");
  const phone = tillPhone();
  if (!phone) return toast("Phone");
  desk.customer.phone = prettyPhone(phone);
  desk.stkPin = "";
  const tot = basketTotals();
  const stage = $("#pay-stage");
  stage.hidden = false;
  stage.classList.add("is-stk");
  stage.innerHTML = `
    <div class="stk-scene">
      <button type="button" class="close-x" data-pay-close>×</button>
      <div class="stk-send">
        <span class="stk-pulse"></span>
        <strong>Sending M-Pesa prompt…</strong>
        <p>Lipa na M-Pesa to ${prettyPhone(phone)} for ${money(tot.total)}</p>
      </div>
      <div class="stk" id="stk-ui">
        <div class="stk-phone">
          <div class="stk-island"></div>
          <div class="stk-status">
            <span>Safaricom</span>
            <span class="stk-clock">${new Date().toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}</span>
            <span>4G</span>
          </div>
          <div class="stk-app">
            <div class="stk-head">${mpesaLogo()}</div>
            <div class="stk-card">
              <p class="stk-to">Lipa na M-PESA</p>
              <p class="stk-kind">Buy goods</p>
              <p class="stk-merchant">Nizu's Fashion</p>
              <p class="stk-acc">Enter PIN on the customer's phone</p>
              <strong class="stk-amt">${money(tot.total)}</strong>
              <p class="stk-pin-label" id="stk-wait">Waiting for PIN…</p>
              <button type="button" class="stk-cancel" data-pay-close>Cancel</button>
            </div>
          </div>
          <div class="stk-paid-mark">
            <svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30"/><path d="M22 37 l10 10 18-22"/></svg>
            <span>Paid</span>
            <em>${money(tot.total)}</em>
          </div>
        </div>
      </div>
    </div>`;
  void sendTillStk(phone, tot.total);
}
async function sendTillStk(phone, amount) {
  const wait = $("#stk-wait");
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/pay/stk", {
      method: "POST",
      timeout: 25000,
      body: { amount, phone, reference: `NZ${Date.now().toString().slice(-8)}` },
    });
    if (!data?.ok) {
      toast(data?.error || "STK failed");
      if (wait) wait.textContent = data?.error || "STK failed";
      return;
    }
    if (wait) wait.textContent = `Prompt sent. PIN on ${prettyPhone(phone)}.`;
    pollTillPaid(data.ref);
  } catch {
    toast("Cannot reach the shop server.");
    if (wait) wait.textContent = "Cannot reach python server.py";
  }
}
function pollTillPaid(ref) {
  const started = Date.now();
  const tick = async () => {
    if ($("#pay-stage")?.hidden) return;
    try {
      const data = await payFetch(`/api/pay/status?ref=${encodeURIComponent(ref)}`);
      if (data?.status === "paid") {
        $("#stk-ui")?.classList.add("is-paid");
        window.setTimeout(() => {
          completeSale("mpesa");
          closePayStage();
        }, 900);
        return;
      }
      if (data?.status === "failed") {
        toast("Customer did not complete M-Pesa");
        closePayStage();
        return;
      }
    } catch { /* keep waiting */ }
    if (Date.now() - started > 120000) {
      toast("Still waiting for the PIN. Confirm on the phone.");
      return;
    }
    window.setTimeout(tick, 2000);
  };
  window.setTimeout(tick, 1800);
}
function lineProduct(line) {
  const sku = state.stock.find((row) => row.id === line?.skuId);
  const id = sku?.productId || line?.productId;
  return typeof findProduct === "function" && id ? findProduct(id) : null;
}
function closeTillCustom() {
  const host = $("#till-custom");
  if (host) {
    host.hidden = true;
    host.innerHTML = "";
  }
  desk.customLine = "";
  if (document.body.dataset.view === "customize") delete document.body.dataset.view;
}
function tillCustomHtml(line, product) {
  const extra = (typeof printCost === "function" ? printCost(state.design.name, state.design.number) : 0)
    + (typeof badgeFeeOf === "function" ? badgeFeeOf(typeof selectedBadges === "function" ? selectedBadges() : []) : 0);
  return `
    <header>
      <div>
        <p class="kicker">Front desk</p>
        <h2>Customize</h2>
      </div>
      <button type="button" class="close-x" data-custom-close>×</button>
    </header>
    <div class="builder pdp till-builder">
      <div class="stage">
        <div class="stage-kit">
          <div id="jersey-stage"></div>
          <div class="seg side-toggle" id="side-toggle">
            <button type="button" data-side="front">Front</button>
            <button type="button" data-side="back">Back</button>
          </div>
        </div>
      </div>
      <form class="panel" id="till-custom-form">
        <div class="pdp-card">
          <p class="pdp-team" id="till-custom-title">${escapeXml(product?.team || line.name)}</p>
          <h2 class="pdp-heading">Customize your shirt <span>(Optional)</span></h2>
          <p class="meta">${escapeXml([line.size, line.colour].filter(Boolean).join(" · "))}</p>
          <p class="pdp-print-label">Select badges</p>
          <div id="till-badges" class="badge-row"></div>
          <div class="pdp-or" aria-hidden="true"><span>OR</span></div>
          <p class="pdp-print-label">Add name and number</p>
          <div class="pdp-names">
            <label class="pill-field">
              <span class="sr">Name</span>
              <input id="till-print-name" maxlength="16" placeholder="Enter name" autocomplete="off" autocapitalize="characters" value="${escapeXml(state.design.name || "")}">
              <em>16 max</em>
            </label>
            <label class="pill-field">
              <span class="sr">Number</span>
              <input id="till-print-number" maxlength="2" inputmode="numeric" placeholder="Enter no." autocomplete="off" value="${escapeXml(state.design.number || "")}">
              <em>2 max</em>
            </label>
          </div>
          <p class="fine" id="till-custom-note"></p>
          <div class="pdp-actions">
            <button type="button" class="btn line" data-custom-close>Close</button>
            <button type="button" class="pdp-add" id="till-custom-done">
              <span>Done</span>
              <strong id="till-custom-price">${money((Number(line.price) || 0) + extra)}</strong>
            </button>
          </div>
        </div>
      </form>
    </div>`;
}
function renderTillCustom() {
  const line = desk.basket.find((row) => row.id === desk.customLine);
  if (!line) return closeTillCustom();
  const product = lineProduct(line);
  const stage = $("#jersey-stage");
  if (product && typeof paintStage === "function" && stage) {
    const printOn = Boolean(String(state.design.name || "").trim() || String(state.design.number || "").trim());
    paintStage(product, printOn ? state.design : { ...state.design, name: "", number: "" });
    if (typeof paintPressed === "function") paintPressed($("#till-custom") || document, "data-side", state.side || "front");
  } else if (stage) {
    const sku = state.stock.find((row) => row.id === line.skuId) || line;
    stage.innerHTML = `<div class="till-stage-shot">${skuPhotoHtml(sku)}</div>`;
  }
  const badges = product && typeof badgesFor === "function" ? badgesFor(product) : (typeof BADGES !== "undefined" ? BADGES : []);
  const chosen = typeof selectedBadges === "function" ? selectedBadges() : (state.design.badgeIds || []);
  const host = $("#till-badges");
  if (host) {
    host.innerHTML = badges.map((badge) => {
      const pressed = badge.id === "none" ? chosen.length === 0 : chosen.includes(badge.id);
      const mark = badge.mark
        ? `<img src="${assetUrl(badge.mark)}" alt="">`
        : `<span class="badge-none" aria-hidden="true">×</span>`;
      const cost = badge.price ? `+ ${money(badge.price)}` : money(0);
      return `<button type="button" class="badge-opt" data-badge="${badge.id}" aria-pressed="${pressed}">
        <i>${mark}</i>
        <span><strong>${badge.name}</strong><em>${cost}</em></span>
      </button>`;
    }).join("");
  }
  const extra = (typeof printCost === "function" ? printCost(state.design.name, state.design.number) : 0)
    + (typeof badgeFeeOf === "function" ? badgeFeeOf(chosen) : 0);
  const price = $("#till-custom-price");
  if (price) price.textContent = money((Number(line.price) || 0) + extra);
  const note = $("#till-custom-note");
  if (note) {
    const printFee = typeof printCost === "function" ? printCost(state.design.name, state.design.number) : 0;
    note.textContent = [
      `Name ${money(typeof NAME_FEE === "number" ? NAME_FEE : 200)} · number ${money(typeof NUMBER_FEE === "number" ? NUMBER_FEE : 200)}`,
      printFee ? `print ${money(printFee)}` : "plain print",
      extra - printFee ? `badges ${money(extra - printFee)}` : "",
    ].filter(Boolean).join(" · ");
  }
}
function openTillCustom(lineId) {
  const line = desk.basket.find((row) => row.id === lineId);
  if (!line) return;
  desk.customLine = lineId;
  const sku = state.stock.find((row) => row.id === line.skuId);
  const product = lineProduct(line);
  if (product && typeof applyColorToDesign === "function") {
    const color = typeof colorway === "function"
      ? colorway(product, sku?.colorId || line.colorId || product.colors?.[0]?.id)
      : product.colors?.[0];
    if (color) applyColorToDesign(product, color, { keepTemplate: true });
    state.design.size = line.size || sku?.size || state.design.size || "M";
  }
  state.design.name = line.printName || "";
  state.design.number = line.number || "";
  state.design.badgeIds = lineBadges(line);
  state.design.badgeId = state.design.badgeIds[0] || "none";
  if (typeof showSide === "function") showSide(line.printName || line.number ? "back" : "front");
  document.body.dataset.view = "customize";
  const host = $("#till-custom");
  if (!host) return;
  host.hidden = false;
  host.innerHTML = tillCustomHtml(line, product);
  renderTillCustom();
}
function saveTillCustom() {
  const line = desk.basket.find((row) => row.id === desk.customLine);
  if (line) {
    line.printName = String(state.design.name || "").trim().toUpperCase();
    line.number = String(state.design.number || "").trim();
    line.badgeIds = typeof selectedBadges === "function" ? selectedBadges() : (state.design.badgeIds || []);
    line.badgeId = line.badgeIds[0] || "none";
    line.badge = line.badgeIds.map((id) => (typeof badgeById === "function" ? badgeById(id).name : id)).filter(Boolean).join(" + ");
    saveTill();
  }
  closeTillCustom();
  renderPos();
}
function tillBadgePick(id) {
  if (id === "none") {
    state.design.badgeIds = [];
    state.design.badgeId = "none";
  } else {
    const set = new Set(typeof selectedBadges === "function" ? selectedBadges() : (state.design.badgeIds || []));
    if (set.has(id)) set.delete(id);
    else set.add(id);
    state.design.badgeIds = [...set];
    state.design.badgeId = state.design.badgeIds[0] || "none";
  }
  renderTillCustom();
}
async function openCardTap() {
  if (!desk.basket.length) return toast("Empty");
  const tot = basketTotals();
  await fetchPayConfig();
  if (!state.payLive?.card) {
    toast("Add IntaSend live keys in .env for real card payments.");
    return;
  }
  const stage = $("#pay-stage");
  (desk.cardTimers || []).forEach((id) => window.clearTimeout(id));
  desk.cardTimers = [];
  stage.hidden = false;
  stage.classList.remove("is-tapped", "is-tapping", "is-stk");
  stage.classList.add("is-card");
  stage.innerHTML = `
    <div class="tap-scene">
      <button type="button" class="close-x" data-pay-close>×</button>
      <p class="tap-kicker">Card payment</p>
      <strong class="tap-amt">${money(tot.total)}</strong>
      <p class="tap-note">Opening IntaSend Visa / Mastercard checkout…</p>
    </div>`;
  try {
    const ref = `CD${Date.now().toString().slice(-8)}`;
    const shop = String(state.payLive?.shopUrl || location.origin).replace(/\/$/, "");
    const data = await payFetch("/api/pay/card", {
      method: "POST",
      timeout: 25000,
      body: {
        amount: tot.total,
        email: desk.customer.email || "care@nizusfashion.co.ke",
        name: desk.customer.name || "Nizu customer",
        phone: tillPhone(),
        reference: ref,
        redirect: `${shop}/?pay=card&ref=${encodeURIComponent(ref)}`,
      },
    });
    if (!data?.ok) {
      toast(data?.error || "Card checkout failed.");
      closePayStage();
      return;
    }
    if (data.url) window.open(data.url, "_blank", "noopener");
    const started = Date.now();
    const tick = async () => {
      try {
        const status = await payFetch(`/api/pay/status?ref=${encodeURIComponent(data.ref)}`);
        if (status.status === "paid") {
          completeSale("card");
          closePayStage();
          return;
        }
        if (status.status === "failed") {
          toast("Card payment was not completed.");
          closePayStage();
          return;
        }
      } catch { /* keep waiting */ }
      if (Date.now() - started > 300000) {
        toast("Still waiting for IntaSend.");
        return;
      }
      desk.cardTimers.push(window.setTimeout(tick, 2000));
    };
    desk.cardTimers.push(window.setTimeout(tick, 1800));
  } catch {
    toast("Could not reach the payment server.");
    closePayStage();
  }
}
function renderSales() {
  const host = $("#sales-root");
  if (!host) return;
  const today = state.sales.filter((row) => todayStamp(row.at));
  const week = state.sales.filter((row) => weekAgo(row.at));
  const sum = (rows) => rows.reduce((n, row) => n + (row.total || 0), 0);
  const units = (rows) => rows.reduce((n, row) => n + (row.units || 0), 0);
  host.innerHTML = `
    <div class="stats">
      <div class="stat green"><span>Today</span><strong>${money(sum(today))}</strong><em>KES</em></div>
      <div class="stat amber"><span>Sold today</span><strong>${units(today)}</strong><em>#</em></div>
      <div class="stat red"><span>7 days</span><strong>${money(sum(week))}</strong><em>KES</em></div>
      <div class="stat blue"><span>All sales</span><strong>${money(sum(state.sales))}</strong><em>∑</em></div>
    </div>
    <div class="sales-board">
      <header>
        <h2>${state.sales.length} receipts</h2>
        <span>${nowClock()}</span>
      </header>
      <div class="sales-head"><span>Receipt</span><span>Customer</span><span>Cashier</span><span>Pay</span><span>Sold</span><span>Amount</span></div>
      ${state.sales.slice(0, 40).map((row) => `
        <button type="button" class="sale-row" data-reprint-id="${row.id}">
          <strong>${row.id}</strong>
          <span>${escapeXml(row.customer?.name || "Walk-in")}<p>${clockLabel(row.at)}</p></span>
          <span>${escapeXml(row.cashier || "")}</span>
          <span class="pay-tag ${escapeXml(row.pay || "cash")}">${escapeXml(row.pay || "cash")}</span>
          <span>${row.units}</span>
          <strong>${money(row.total || 0)}</strong>
        </button>`).join("") || `<p class="meta" style="padding:16px">No sales</p>`}
    </div>`;
}
function renderStockList() {
  const host = $("#stock-list");
  if (!host) return;
  const q = desk.stockQuery.trim().toLowerCase();
  const rows = state.stock.filter((row) => {
    if (!q) return true;
    return [row.name, row.barcode, row.size, row.colour, row.category].join(" ").toLowerCase().includes(q);
  });
  host.innerHTML = rows.slice(0, 80).map((row) => `
    <article class="stock-row">
      ${skuPhotoHtml(row)}
      <div>
        <strong>${escapeXml(row.name)}</strong>
        <p>${escapeXml(row.size || "—")} · ${escapeXml(row.colour || "—")} · ${escapeXml(row.barcode)}</p>
        <p>${money(Number(row.price) || 0)} · ${row.stock}${row.active === false ? " · Off" : ""}</p>
      </div>
      <div class="row-actions">
        <button type="button" class="btn ghost" data-scan="${row.barcode}">Sell</button>
        <button type="button" class="btn ghost" data-label="${escapeXml(row.id)}">Label</button>
        ${isAdmin() ? `<button type="button" class="btn" data-sku-edit="${escapeXml(row.id)}">Edit</button>` : ""}
      </div>
    </article>`).join("");
}
function fillSkuForm(sku) {
  $("#sku-title").textContent = sku?.id ? "Edit" : "Add";
  $("#sku-err").textContent = "";
  $("#sku-barcode").value = sku?.barcode || newBarcode();
  $("#sku-name").value = sku?.name || "";
  $("#sku-category").value = sku?.category || "Jersey";
  $("#sku-kit").value = sku?.colorId || sku?.kit || "home";
  $("#sku-size").value = sku?.size || "M";
  $("#sku-colour").value = sku?.colour || KIT_LABEL[sku?.colorId] || "Home";
  $("#sku-price").value = sku?.price ?? BASE_PRICE;
  $("#sku-stock").value = sku?.stock ?? 0;
  $("#sku-image").value = sku?.image || "";
  $("#sku-file").value = "";
  $("#sku-active").checked = sku?.active !== false;
  $("#sku-deactivate").hidden = !sku?.id;
  desk.editingSku = sku?.id || null;
}
function openSkuEditor(sku) {
  if (!isAdmin()) return toast("Admin only");
  fillSkuForm(sku || null);
  $("#sku-editor")?.showModal();
}
function closeSkuEditor() {
  $("#sku-editor")?.close();
  desk.editingSku = null;
}
function readSkuForm() {
  const barcode = $("#sku-barcode").value.replace(/\s/g, "");
  const name = $("#sku-name").value.trim();
  const price = Number($("#sku-price").value);
  const stock = Number($("#sku-stock").value);
  const size = $("#sku-size").value.trim();
  const kit = $("#sku-kit")?.value || "home";
  const colour = $("#sku-colour").value.trim() || KIT_LABEL[kit] || "Home";
  if (!name) return { err: "Name" };
  if (!size) return { err: "Size" };
  if (!barcode || barcode.length < 6) return { err: "Barcode" };
  if (!Number.isFinite(price) || price < 0) return { err: "Price" };
  if (!Number.isFinite(stock) || stock < 0) return { err: "Stock" };
  const dup = state.stock.find((row) => row.barcode === barcode && row.id !== desk.editingSku);
  if (dup) return { err: "Barcode in use" };
  const variantDup = state.stock.find((row) =>
    row.id !== desk.editingSku
    && row.name.toLowerCase() === name.toLowerCase()
    && (row.size || "") === size
    && (row.colorId || "") === kit
  );
  if (variantDup) return { err: "Size already listed" };
  return {
    sku: {
      id: desk.editingSku || `sku-${Date.now()}`,
      barcode,
      productId: findSku(barcode)?.productId || "",
      name,
      category: $("#sku-category").value,
      size,
      kit,
      colorId: kit,
      colour,
      price,
      stock,
      image: $("#sku-image").value.trim(),
      active: $("#sku-active").checked,
    },
  };
}
function skuFromFormRaw() {
  return {
    barcode: $("#sku-barcode")?.value.replace(/\s/g, "") || "",
    name: $("#sku-name")?.value.trim() || "",
    size: $("#sku-size")?.value || "",
    colour: $("#sku-colour")?.value.trim() || $("#sku-kit")?.value || "",
    price: Number($("#sku-price")?.value) || 0,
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
  toast("Saved");
}
function toggleSku(id, on) {
  if (!isAdmin()) return toast("Admin only");
  const sku = state.stock.find((row) => row.id === id);
  if (!sku) return;
  sku.active = on;
  saveStock();
  renderStockList();
  if (desk.scanHit?.id === id) renderPos();
}

function ensureDeskOrders() {
  if (state.orders.some((order) => order.channel === "desk")) return;
  const samples = [
    { id: "NZ-D201", deskStatus: "new", hoursAgo: 0.2, name: "Amina Kilonzo", phone: "0712 440 118", drop: "Makutano", items: [{ title: "Kenya Harambee Stars T-shirt", qty: 2, size: "L", price: 1400, printName: "AMINA", number: "12" }] },
    { id: "NZ-D202", deskStatus: "preparing", hoursAgo: 1.1, name: "Brian Gitonga", phone: "0792 556 018", drop: "pickup", items: [{ title: "Liverpool T-shirt", qty: 1, size: "M", price: 1400, printName: "", number: "8" }] },
    { id: "NZ-D203", deskStatus: "ready", hoursAgo: 2.4, name: "Faith Kawira", phone: "0708 331 904", drop: "Kaaga", items: [{ title: "Arsenal T-shirt", qty: 1, size: "S", price: 1400, printName: "FAITH", number: "7" }] },
    { id: "NZ-D204", deskStatus: "dispatched", hoursAgo: 3.5, name: "Peter Mutuma", phone: "0722 109 443", drop: "Nkubu", items: [{ title: "Manchester City T-shirt", qty: 1, size: "XL", price: 1400 }], courier: "Glovo Meru", tracking: "GLV-88421" },
    { id: "NZ-D205", deskStatus: "delivered", hoursAgo: 28, name: "Lucy Nkirote", phone: "0741 220 090", drop: "Gakoromone", items: [{ title: "Barcelona T-shirt", qty: 1, size: "M", price: 1400, printName: "LUCY", number: "10" }], courier: "Nizu rider", tracking: "NZR-2201" },
  ];
  samples.forEach((row) => {
    const pickup = row.drop === "pickup";
    const place = pickup ? SHOP : (DROPS.find((spot) => spot.label.toLowerCase().includes(String(row.drop).toLowerCase())) || DROPS[0]);
    const quote = pickup ? { distanceKm: 0, fee: 0, minutes: 0 } : deliveryQuote(SHOP, place);
    const bag = row.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    state.orders.push({
      id: row.id,
      at: new Date(Date.now() - row.hoursAgo * 3600000).toISOString(),
      name: row.name,
      phone: row.phone,
      pay: "mpesa",
      payRef: `NL${row.id.replace(/\D/g, "")}`,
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
      items: row.items,
    });
  });
  saveOrders();
}
function filterOrders(archived, query) {
  const q = (query || "").trim().toLowerCase();
  return state.orders
    .filter((order) => isArchived(order) === archived)
    .filter((order) => {
      if (!q) return true;
      return [order.id, order.name, order.phone, dropLabel(order), ...(order.items || []).map((item) => item.title)].join(" ").toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.at) - new Date(a.at));
}
function queueHtml(rows, live) {
  if (!rows.length) return "";
  return rows.slice(0, 40).map((order) => {
    const status = orderStatus(order);
    const shop = order.channel === "shop";
    const fresh = shop && status === "new" && Date.now() - new Date(order.at).getTime() < 15 * 60 * 1000;
    return `<button type="button" class="q-row ${live ? "is-live" : "is-done"} ${desk.open === order.id ? "is-on" : ""} ${shop ? "is-shop" : ""} ${fresh ? "is-fresh" : ""}" data-open="${order.id}">
      <span class="q-id">${order.id}</span>
      <span class="q-wait">${waitLabel(order.at)}</span>
      <span class="q-name">${escapeXml(order.name)} · ${qtyOf(order)}</span>
      <span class="q-time">${clockLabel(order.at)}</span>
      <span class="q-meta">${escapeXml(dropLabel(order))} · ${escapeXml(deskStatusLabel(status))}${shop ? " · Shop" : " · Till"}</span>
    </button>`;
  }).join("");
}
let knownOrderIds = null;
let lastOrdersRaw = "";
function shopNewCount() {
  return state.orders.filter((order) => order.channel === "shop" && orderStatus(order) === "new").length;
}
function paintOrderBadge() {
  const n = shopNewCount();
  $$("[data-order-badge]").forEach((el) => {
    el.hidden = n === 0;
    el.textContent = n > 9 ? "9+" : String(n);
  });
}
let toneCtx = null;
function unlockTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!toneCtx) toneCtx = new AudioCtx();
    if (toneCtx.state === "suspended") toneCtx.resume();
  } catch (err) { /* ignore */ }
}
function pingTone() {
  unlockTone();
  const ctx = toneCtx;
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.82, now);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -8;
    comp.knee.value = 4;
    comp.ratio.value = 6;
    comp.attack.value = 0.003;
    comp.release.value = 0.14;
    master.connect(comp);
    comp.connect(ctx.destination);
    const notes = [
      [659.25, 0.00, 0.18],
      [783.99, 0.11, 0.18],
      [1046.5, 0.22, 0.22],
      [1318.5, 0.36, 0.34],
      [1046.5, 0.58, 0.16],
      [1318.5, 0.70, 0.16],
      [1568.0, 0.82, 0.5],
    ];
    [0, 1.28].forEach((off) => {
      notes.forEach(([freq, t, dur]) => {
        const start = now + off + t;
        const osc = ctx.createOscillator();
        const harm = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        harm.type = "sine";
        osc.frequency.value = freq;
        harm.frequency.value = freq * 2.01;
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.95, start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.28, start + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(g);
        harm.connect(g);
        g.connect(master);
        osc.start(start);
        harm.start(start);
        osc.stop(start + dur + 0.02);
        harm.stop(start + dur + 0.02);
      });
    });
    try { navigator.vibrate?.([180, 70, 180, 70, 420]); } catch (err) { /* ignore */ }
  } catch (err) { /* ignore */ }
}
function showOrderNotice(order) {
  toast(`New order ${order.id}`);
  const host = $("#order-notice");
  if (host) {
    host.hidden = false;
    host.innerHTML = `<span><strong>New shop order</strong> ${escapeXml(order.id)} · ${escapeXml(order.name || "Customer")} · ${money(order.total || 0)}</span>
      <button type="button" data-go="orders">View</button>`;
  }
  pingTone();
  if (window.Notification && Notification.permission === "granted") {
    try { new Notification("Nizu's Fashion", { body: `New shop order ${order.id}` }); } catch (err) { /* ignore */ }
  }
}
function refreshOrders(notify) {
  if (!isStaff()) return;
  const raw = localStorage.getItem("nizu-orders") || "[]";
  const changed = raw !== lastOrdersRaw;
  lastOrdersRaw = raw;
  if (changed) state.orders = loadJson("nizu-orders", state.orders);
  const ids = state.orders.map((order) => order.id);
  if (knownOrderIds === null) {
    knownOrderIds = new Set(ids);
  } else if (notify && changed) {
    const fresh = state.orders.filter((order) => !knownOrderIds.has(order.id) && order.channel !== "desk");
    knownOrderIds = new Set(ids);
    if (fresh.length) showOrderNotice(fresh.sort((a, b) => new Date(b.at) - new Date(a.at))[0]);
  } else {
    knownOrderIds = new Set(ids);
  }
  paintOrderBadge();
  if (changed) renderQueue();
}
function renderQueue() {
  if (!isStaff()) return;
  ensureDeskOrders();
  const live = filterOrders(false, desk.orderQuery);
  const archived = filterOrders(true, desk.archiveQuery);
  const liveHost = $("#order-list");
  const archHost = $("#archive-list");
  if (liveHost) liveHost.innerHTML = queueHtml(live, true);
  if (archHost) archHost.innerHTML = queueHtml(archived, false);
  const liveCount = $("#order-count");
  const archCount = $("#archive-count");
  if (liveCount) liveCount.textContent = `${live.length}`;
  if (archCount) archCount.textContent = `${archived.length}`;
}
function renderDrawer() {
  const host = $("#drawer");
  if (!host) return;
  const order = findOrder(desk.open);
  if (!order) {
    host.hidden = true;
    host.innerHTML = "";
    return;
  }
  const status = orderStatus(order);
  const live = LIVE_STATUSES.has(status);
  const delivery = order.drop?.mode !== "pickup";
  const customerTel = riderTel(order.phone);
  const riders = typeof shopRiders === "function" ? shopRiders() : RIDERS;
  const riderOptions = riders.map((rider) => `<option value="${escapeXml(rider.phone)}" ${order.rider?.phone === rider.phone ? "selected" : ""}>${escapeXml(rider.name)} · ${escapeXml(rider.phone)}</option>`).join("");
  host.hidden = false;
  host.innerHTML = `
    <header>
      <div>
        <span class="pill ${live ? "live" : "done"}">${escapeXml(deskStatusLabel(status))}</span>
        <h2>${order.id}</h2>
      </div>
      <button type="button" class="text-btn" data-close>Close</button>
    </header>
    <p class="when">${clockLabel(order.at)} · ${waitLabel(order.at)}</p>
    <dl class="sku-meta">
      <div><dt>Customer</dt><dd>${escapeXml(order.name)}</dd></div>
      <div><dt>Phone</dt><dd>${escapeXml(order.phone || "—")}${customerTel ? ` · <a href="${customerTel}">Call</a>` : ""}</dd></div>
      <div><dt>Total</dt><dd>${money(order.total || 0)}</dd></div>
      <div><dt>Address</dt><dd>${escapeXml(dropLabel(order))}</dd></div>
    </dl>
    <ul class="track-items">${(order.items || []).map((item) => `<li>${item.qty} × ${escapeXml(item.title)}${item.size ? ` · ${escapeXml(item.size)}` : ""}${item.printName || item.number ? ` · ${escapeXml([item.printName, item.number ? "#" + item.number : ""].filter(Boolean).join(" "))}` : ""}</li>`).join("")}</ul>
    ${live && delivery ? `<label class="field">Rider
      <select id="desk-rider">
        <option value="">Choose a rider</option>
        ${riderOptions}
      </select>
    </label>
    <button type="button" class="btn ghost" data-rider-toggle>${desk.riderForm ? "Hide new rider" : "Add new rider"}</button>
    <form id="rider-form" class="rider-form" ${desk.riderForm ? "" : "hidden"}>
      <p class="fine">Saved riders stay on this till for the next dispatch.</p>
      <label>Name<input id="rider-name" required maxlength="40" placeholder="Rider name"></label>
      <label>Phone<input id="rider-phone" required inputmode="tel" placeholder="07xx xxx xxx"></label>
      <div class="pair">
        <label>Bike<input id="rider-bike" maxlength="24" placeholder="Boda"></label>
        <label>Plate<input id="rider-plate" maxlength="16" placeholder="KMD 412J"></label>
      </div>
      <button type="submit" class="btn">Save rider</button>
    </form>` : ""}
    ${!live && order.rider ? `<p class="when">Rider ${escapeXml(order.rider.name)} · ${escapeXml(order.rider.phone)}${riderTel(order.rider.phone) ? ` · <a href="${riderTel(order.rider.phone)}">Call</a>` : ""}</p>` : ""}
    <div class="actions">
      ${live ? `<button type="button" class="btn done" data-dispatch>${delivery ? "Dispatch" : "Ready for pickup"}</button>` : ""}
    </div>`;
}
function openOrder(id) {
  const order = findOrder(id);
  if (!order) return;
  desk.open = id;
  if (order.deskStatus === "new" || !order.deskStatus) {
    order.deskStatus = "preparing";
    saveOrders();
  }
  const notice = $("#order-notice");
  if (notice) notice.hidden = true;
  renderQueue();
  renderDrawer();
}
function dispatchOrder() {
  const order = findOrder(desk.open);
  if (!order) return;
  const delivery = order.drop?.mode !== "pickup";
  if (delivery) {
    const rider = findRider($("#desk-rider")?.value);
    if (!rider) return toast("Assign a rider");
    order.rider = rider;
    order.courier = rider.name;
  }
  order.deskStatus = delivery ? "dispatched" : "ready";
  order.dispatchedAt = new Date().toISOString();
  saveOrders();
  goPanel("archives");
  renderDrawer();
  void sendDispatchNotice(order, delivery);
}
function saveNewRider() {
  const name = ($("#rider-name")?.value || "").trim();
  const raw = ($("#rider-phone")?.value || "").trim();
  const phone = typeof prettyPhone === "function" ? prettyPhone(kenyaPhone(raw) || raw) : raw;
  const bike = ($("#rider-bike")?.value || "").trim() || "Boda";
  const plate = ($("#rider-plate")?.value || "").trim().toUpperCase();
  if (!name) return toast("Add the rider's name");
  if (!kenyaPhone(raw) && !kenyaPhone(phone)) return toast("Use a Kenyan mobile like 07xx xxx xxx");
  const key = kenyaPhone(phone);
  if (shopRiders().some((rider) => kenyaPhone(rider.phone) === key)) {
    toast("That rider is already on the list");
    const sel = $("#desk-rider");
    const match = shopRiders().find((rider) => kenyaPhone(rider.phone) === key);
    if (sel && match) sel.value = match.phone;
    return;
  }
  const extra = (typeof loadJson === "function" ? loadJson("nizu-riders", []) : []) || [];
  extra.push({ name, phone, bike, plate });
  localStorage.setItem("nizu-riders", JSON.stringify(extra));
  desk.riderForm = false;
  renderDrawer();
  const sel = $("#desk-rider");
  if (sel) sel.value = phone;
  toast(`${name} added`);
}
async function sendDispatchNotice(order, delivery) {
  const data = typeof notifyDispatch === "function" ? await notifyDispatch(order) : null;
  if (data?.sms && data?.email) {
    toast(delivery ? `Dispatched · SMS and email sent to the customer` : "Ready · SMS and email sent");
    return;
  }
  if (data?.email) {
    toast(delivery ? "Dispatched · email sent. SMS did not go through." : "Ready · email sent. SMS did not go through.");
    return;
  }
  if (data?.sms) {
    toast(delivery ? "Dispatched · SMS sent" : "Ready · SMS sent");
    return;
  }
  if (!delivery) toast("Ready for pickup");
  else toast(`Dispatched with ${order.rider?.name || "the rider"}`);
}

function jerseyClubs() {
  return PRODUCTS
    .filter((p) => p.kind === "tshirt" || p.kind === "jersey")
    .filter((p, i, arr) => arr.findIndex((x) => clubKey(x) === clubKey(p)) === i)
    .sort((a, b) => a.team.localeCompare(b.team));
}
function fillKitSelects() {
  const club = $("#kit-club");
  const season = $("#kit-season");
  if (!club || club.options.length) return;
  club.innerHTML = jerseyClubs().map((p) => `<option value="${escapeXml(clubKey(p))}">${escapeXml(p.team)}</option>`).join("");
  season.innerHTML = KIT_SEASONS.map((year) => `<option value="${year}">${year}</option>`).join("");
}
function kitGroups() {
  const photos = loadKitPhotos();
  const groups = {};
  Object.entries(photos).forEach(([key, rec]) => {
    const [club, year, slot, side] = key.split("|");
    if (!club || !year || !slot) return;
    const id = `${club}|${year}|${slot}`;
    groups[id] = groups[id] || { club, year, slot, note: "", front: "", back: "" };
    groups[id][side] = rec.src || "";
    if (rec.note) groups[id].note = rec.note;
  });
  return Object.values(groups).sort((a, b) => b.year.localeCompare(a.year) || a.club.localeCompare(b.club));
}
function renderKitList() {
  const host = $("#kit-list");
  if (!host) return;
  const clubs = Object.fromEntries(jerseyClubs().map((p) => [clubKey(p), p.team]));
  host.innerHTML = kitGroups().slice(0, 24).map((row) => `
    <article class="kit-card" data-kit="${escapeXml(`${row.club}|${row.year}|${row.slot}`)}">
      <div class="thumbs">
        ${row.front ? `<img src="${escapeXml(row.front)}" alt="">` : `<div class="blank"></div>`}
        ${row.back ? `<img src="${escapeXml(row.back)}" alt="">` : `<div class="blank"></div>`}
      </div>
      <h3>${escapeXml(clubs[row.club] || row.club)} · ${escapeXml(row.year)}</h3>
      <p>${escapeXml(row.slot)}${row.note ? ` · ${escapeXml(row.note)}` : ""}</p>
    </article>`).join("");
}
function loadKitIntoForm(club, year, slot) {
  $("#kit-club").value = club;
  $("#kit-season").value = year;
  $("#kit-slot").value = slot;
  const photos = loadKitPhotos();
  const front = photos[photoKey(club, year, slot, "front")];
  const back = photos[photoKey(club, year, slot, "back")];
  desk.kitFront = front?.src || "";
  desk.kitBack = back?.src || "";
  $("#kit-note").value = front?.note || back?.note || "";
  const frontImg = $("#kit-front-preview");
  const backImg = $("#kit-back-preview");
  if (frontImg) frontImg.src = desk.kitFront;
  if (backImg) backImg.src = desk.kitBack;
}
function previewFile(input, img, side) {
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const image = new Image();
    image.onload = () => {
      const max = 1200;
      const scale = Math.min(1, max / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const src = canvas.toDataURL("image/jpeg", 0.82);
      if (side === "front") desk.kitFront = src;
      else desk.kitBack = src;
      img.src = src;
    };
    image.src = String(reader.result || "");
  };
  reader.readAsDataURL(file);
}
function saveKitUpload(event) {
  event.preventDefault();
  const club = $("#kit-club").value;
  const year = $("#kit-season").value;
  const slot = $("#kit-slot").value;
  const note = $("#kit-note").value.trim();
  if (!club || !year) return;
  if (!desk.kitFront && !desk.kitBack) return toast("Add photos");
  const photos = loadKitPhotos();
  if (desk.kitFront) photos[photoKey(club, year, slot, "front")] = { src: desk.kitFront, source: "admin", note };
  if (desk.kitBack) photos[photoKey(club, year, slot, "back")] = { src: desk.kitBack, source: "admin", note };
  saveKitPhotos(photos);
  renderKitList();
  toast("Saved");
}

function showPanel(panel) {
  desk.panel = panel;
  $$("[data-panel]").forEach((el) => { el.hidden = el.dataset.panel !== panel; });
  $$("[data-go]").forEach((el) => { el.setAttribute("aria-current", el.dataset.go === panel ? "page" : "false"); });
  const title = $("#page-title");
  if (title) title.textContent = PANEL_TITLES[panel] || panel;
  $("#shell")?.classList.remove("is-nav");
  $(".workspace")?.classList.toggle("is-pos", panel === "scan" || panel === "sales");
  if (panel === "scan") {
    renderPos();
    const pending = sessionStorage.getItem("nizu-scan");
    if (pending) {
      sessionStorage.removeItem("nizu-scan");
      lookupBarcode(pending);
    }
  }
  if (panel === "sales") renderSales();
  if (panel === "products") {
    if ($("#stock-add")) $("#stock-add").hidden = !isAdmin();
    renderStockList();
  }
  if (panel === "orders" || panel === "archives") renderQueue();
  paintOrderBadge();
  if (panel === "orders" || panel === "archives") {
    const notice = $("#order-notice");
    if (notice) notice.hidden = true;
  }
  if (panel === "upload") {
    fillKitSelects();
    renderKitList();
  }
  if (panel === "users") renderUsers();
  if (panel === "discounts") void renderDiscounts();
}

async function sendShopBlast(kind) {
  const note = $("#blast-note");
  if (note) note.textContent = "Sending…";
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/admin/broadcast", { method: "POST", body: { kind }, timeout: 25000 });
    const msg = data?.ok
      ? `Sent ${data.sms || 0} SMS and ${data.email || 0} emails to ${data.audience || 0} shoppers.`
      : (data?.error || "Could not send.");
    if (note) note.textContent = msg;
    toast(msg);
  } catch {
    const msg = "Cannot reach the shop server. Run python server.py.";
    if (note) note.textContent = msg;
    toast(msg);
  }
}
async function renderUsers() {
  const host = $("#users-root");
  if (!host) return;
  host.innerHTML = `<p class="fine">Loading accounts…</p>`;
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/admin/users");
    if (!data?.ok) {
      host.innerHTML = `<p class="empty">${data?.error || "Could not load users."}</p>`;
      return;
    }
    const rows = data.users || [];
    host.innerHTML = `
      <div class="db-banner">
        <p><strong>Customer database</strong> · table <code>users</code></p>
        <p class="fine">Server: <code>${escapeXml(data.file || "data/nizu.db")}</code></p>
        <p class="fine">${rows.length} row${rows.length === 1 ? "" : "s"} · passwords hashed, never shown. Anyone who registers in the shop appears here.</p>
      </div>
      <div class="blast-card">
        <p><strong>Shopper messages</strong></p>
        <p class="fine">Paid orders get a thank-you SMS and email. Club sale emails live under Discounts — they only go to signed-in shoppers who hearted that team. These buttons text and email people who have already shopped. Every marketing email has an unsubscribe link.</p>
        <div class="blast-actions">
          <button type="button" class="btn" data-blast="arrivals">New arrivals</button>
          <button type="button" class="btn ghost" data-blast="discount">This week’s deal</button>
          <button type="button" class="btn ghost" data-blast="reminder">Come back</button>
        </div>
        <p class="fine" id="blast-note"></p>
      </div>
      <label class="field db-search">Search customers<input id="user-q" type="search" placeholder="Name, email or phone" autocomplete="off"></label>
      <div class="table users-table" id="users-table">
        <div class="row head"><span>id</span><span>name</span><span>email</span><span>phone</span><span>role</span><span>google</span><span>joined</span></div>
        ${rows.map((user) => `<div class="row" data-user-row="${escapeXml([user.name, user.email, user.phone, user.role].join(" ").toLowerCase())}">
          <span>${escapeXml(String(user.id))}</span>
          <span>${escapeXml(user.name)}</span>
          <span>${escapeXml(user.email)}</span>
          <span>${escapeXml(user.phone || "—")}</span>
          <span>${escapeXml(user.role)}</span>
          <span>${user.google ? "yes" : "—"}</span>
          <span>${escapeXml((user.created_at || "").replace("T", " ").replace("Z", ""))}</span>
        </div>`).join("")}
      </div>`;
    $("#user-q")?.addEventListener("input", () => {
      const q = ($("#user-q").value || "").trim().toLowerCase();
      $$("[data-user-row]").forEach((row) => {
        row.hidden = Boolean(q) && !row.dataset.userRow.includes(q);
      });
    });
  } catch (err) {
    host.innerHTML = `<p class="empty">Cannot reach the shop server. Run python server.py.</p>`;
  }
}
function dealProducts() {
  const seen = new Set();
  return PRODUCTS.filter((product) => {
    if (product.kind === "gift") return false;
    if (seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
}
function seasonWas(product, season) {
  if (!product) return BASE_PRICE;
  const year = season && season !== "all" ? season : product.season;
  if (isJerseyKind(product) && (product.group === "retro" || (year && year !== CURRENT_SEASON))) return OLD_KIT_PRICE;
  if (typeof isOldKit === "function" && isOldKit(product)) return OLD_KIT_PRICE;
  return product.listPrice || product.price || BASE_PRICE;
}
function dealLookup(deals, product, season) {
  const club = clubKey(product);
  const year = season && season !== "all" ? season : "";
  return (year && (deals[`${product.id}|${year}`] || deals[`${club}|${year}`]))
    || deals[product.id]
    || deals[club]
    || {};
}
function filterDealRows() {
  const q = (desk.dealQuery || "").trim().toLowerCase();
  const season = desk.dealSeason || "all";
  let n = 0;
  $$("[data-deal]").forEach((row) => {
    const hay = row.dataset.dealSearch || "";
    const years = (row.dataset.dealSeasons || "").split(",");
    const matchQ = !q || hay.includes(q);
    const matchS = season === "all" || years.includes(season) || row.dataset.dealSeason === season;
    const on = matchQ && matchS;
    row.hidden = !on;
    if (on) n += 1;
  });
  const count = $("#deal-count");
  if (count) count.textContent = `${n} product${n === 1 ? "" : "s"}`;
  const all = $("#deal-all");
  if (all) all.checked = false;
}
function visibleDealRows() {
  return [...$$("[data-deal]")].filter((row) => !row.hidden);
}
function dealBodyFromRow(row, percent, email) {
  const product = findProduct(row.dataset.deal);
  if (!product) return null;
  const season = row.querySelector("[data-deal-season]")?.value || desk.dealSeason || "all";
  return {
    productId: product.id,
    team: product.team || product.name,
    percent,
    season,
    was: seasonWas(product, season),
    image: product.image || "",
    email: Boolean(email),
  };
}
async function renderDiscounts() {
  const host = $("#discounts-root");
  if (!host) return;
  host.innerHTML = `<p class="fine">Loading discounts…</p>`;
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/discounts");
    const deals = data?.discounts || {};
    const products = dealProducts();
    const seasons = ["all", ...KIT_SEASONS];
    host.innerHTML = `
      <div class="db-banner">
        <p><strong>Product discounts</strong></p>
        <p class="fine">Search a club or product, pick a season, then set a percent off. Select all applies to every visible row. Tick <em>Email favourites</em> to mail signed-in shoppers who hearted that club.</p>
      </div>
      <div class="deal-tools">
        <label class="field deal-search">Search
          <span class="deal-search-row">
            <input id="deal-q" type="search" placeholder="Chelsea, retro, gym…" value="${escapeXml(desk.dealQuery || "")}" autocomplete="off">
            <button type="button" class="btn" id="deal-search">Search</button>
          </span>
        </label>
        <label class="field">Season
          <select id="deal-season">${seasons.map((year) => `<option value="${year}" ${desk.dealSeason === year ? "selected" : ""}>${year === "all" ? "All seasons" : year}</option>`).join("")}</select>
        </label>
      </div>
      <div class="deal-bulk">
        <label class="check"><input id="deal-all" type="checkbox"> Select all</label>
        <label>Off %<input id="deal-bulk-pct" type="number" min="0" max="80" step="1" value="10"></label>
        <label class="check"><input id="deal-bulk-mail" type="checkbox"> Email favourites</label>
        <button type="button" class="btn" data-deal-bulk>Apply to selected</button>
        <span class="fine" id="deal-count"></span>
      </div>
      <p class="fine" id="deal-note"></p>
      <div class="deal-list">
        ${products.map((product) => {
          const years = typeof seasonsFor === "function" ? seasonsFor(product) : [product.season || CURRENT_SEASON];
          const season = years.includes(desk.dealSeason) ? desk.dealSeason : (product.season || "all");
          const deal = dealLookup(deals, product, season);
          const was = Number(deal.was) || seasonWas(product, season);
          const pct = Number(deal.percent) || 0;
          const now = pct ? Math.round(was * (100 - pct) / 100) : was;
          const src = skuImage(product, product.colors?.[0]?.id) || assetUrl(product.image || "");
          const hay = [product.id, product.team, product.name, product.kind, product.season, product.group].join(" ").toLowerCase();
          return `<article class="deal-row" data-deal="${escapeXml(product.id)}" data-deal-search="${escapeXml(hay)}" data-deal-season="${escapeXml(product.season || "")}" data-deal-seasons="${escapeXml(years.join(","))}">
            <label class="check deal-pick"><input data-deal-pick type="checkbox"></label>
            ${src ? `<img src="${escapeXml(src)}" alt="">` : `<span class="deal-ph">${escapeXml((product.crest || product.team || "?").slice(0, 3))}</span>`}
            <div>
              <strong>${escapeXml(product.name || product.team)}</strong>
              <p class="fine">${pct ? `${pct}% off · now ${money(now)}` : `Shop price ${money(was)}`}${product.kind ? ` · ${product.kind}` : ""}</p>
            </div>
            <label>Season
              <select data-deal-season>${["all", ...years].map((year) => `<option value="${year}" ${year === (deal.season || product.season || "all") ? "selected" : ""}>${year === "all" ? "All" : year}</option>`).join("")}</select>
            </label>
            <label>Off %<input data-deal-pct type="number" min="0" max="80" step="1" value="${pct}"></label>
            <label class="check"><input data-deal-mail type="checkbox"> Email</label>
            <button type="button" class="btn" data-deal-save="${escapeXml(product.id)}">Save</button>
          </article>`;
        }).join("")}
      </div>`;
    filterDealRows();
  } catch {
    host.innerHTML = `<p class="empty">Cannot reach the shop server. Run python server.py.</p>`;
  }
}
async function saveDiscount(clubId) {
  const row = document.querySelector(`[data-deal="${CSS.escape(clubId)}"]`);
  const note = $("#deal-note");
  const percent = Number(row?.querySelector("[data-deal-pct]")?.value || 0);
  const email = Boolean(row?.querySelector("[data-deal-mail]")?.checked);
  const body = row ? dealBodyFromRow(row, percent, email) : null;
  if (!body) return;
  if (note) note.textContent = email ? "Saving and sending emails…" : "Saving…";
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/admin/discounts", {
      method: "POST",
      timeout: 60000,
      body,
    });
    const name = body.team;
    const msg = data?.ok
      ? (email
        ? `Saved. Emailed ${data.emailed || 0} ${name} fan${(data.emailed || 0) === 1 ? "" : "s"}.${data.error ? ` ${data.error}` : ""}`
        : (data.removed ? `${name} is back to full price.` : `Saved ${percent}% off ${name}${body.season && body.season !== "all" ? ` · ${body.season}` : ""}.`))
      : (data?.error || "Could not save.");
    if (note) note.textContent = msg;
    toast(msg);
    void renderDiscounts();
  } catch {
    const msg = "Cannot reach the shop server. Run python server.py.";
    if (note) note.textContent = msg;
    toast(msg);
  }
}
async function saveSelectedDiscounts() {
  const rows = visibleDealRows().filter((row) => row.querySelector("[data-deal-pick]")?.checked);
  const note = $("#deal-note");
  if (!rows.length) {
    const msg = "Select products first, or use Select all.";
    if (note) note.textContent = msg;
    return toast(msg);
  }
  const percent = Number($("#deal-bulk-pct")?.value || 0);
  const email = Boolean($("#deal-bulk-mail")?.checked);
  const items = rows.map((row) => dealBodyFromRow(row, percent, false)).filter(Boolean);
  if (note) note.textContent = email ? "Saving and sending emails…" : `Saving ${items.length} discounts…`;
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/admin/discounts/bulk", {
      method: "POST",
      timeout: 60000,
      body: { items, email },
    });
    const msg = data?.ok
      ? `Saved ${data.saved || 0} discount${(data.saved || 0) === 1 ? "" : "s"}${data.removed ? `, cleared ${data.removed}` : ""}${email ? `. Emailed ${data.emailed || 0}` : ""}.`
      : (data?.error || "Could not save.");
    if (note) note.textContent = msg;
    toast(msg);
    void renderDiscounts();
  } catch {
    const msg = "Cannot reach the shop server. Run python server.py.";
    if (note) note.textContent = msg;
    toast(msg);
  }
}
function goPanel(panel) {
  const want = siteOf(panel);
  if (want !== SITE) {
    location.href = `../${want}/#${panel}`;
    return;
  }
  history.replaceState(null, "", `#${panel}`);
  showPanel(panel);
}

async function handleLogin(form) {
  const data = new FormData(form);
  const err = form.querySelector("[data-err]");
  const email = String(data.get("email") || "").trim();
  const password = String(data.get("password") || "");
  const path = SITE === "admin" ? "/api/admin/login" : "/api/auth/login";
  if (err) err.textContent = "";
  try {
    await fetchPayConfig();
    const result = await payFetch(path, { method: "POST", body: { email, password } });
    if (!result?.ok || !result.user) {
      const msg = result?.error || "Try again";
      if (err) err.textContent = msg;
      toast(msg);
      return;
    }
    if (!staffAllowed(result.user)) {
      if (result.token) {
        setAuthToken(result.token);
        try { await payFetch("/api/auth/logout", { method: "POST" }); } catch (ignore) { /* ignore */ }
        setAuthToken("");
      }
      const msg = SITE === "admin" ? "Admin accounts only." : "Staff accounts only.";
      if (err) err.textContent = msg;
      toast(msg);
      return;
    }
    setAuthToken(result.token || "");
    applyStaff(result.user);
    unlockTone();
    if (window.Notification && Notification.permission === "default") {
      try { Notification.requestPermission(); } catch (err2) { /* ignore */ }
    }
    paint();
  } catch (err2) {
    const msg = "Cannot reach the shop server.";
    if (err) err.textContent = msg;
    toast(msg);
  }
}
async function restoreStaffSession() {
  try {
    await fetchPayConfig();
    const data = await payFetch("/api/auth/me");
    if (data?.ok && data.user && staffAllowed(data.user)) {
      applyStaff(data.user);
      return;
    }
    state.staff = null;
    saveStaff();
    if (data?._status === 401) setAuthToken("");
  } catch (err) {
    state.staff = null;
    saveStaff();
  }
}

function paint() {
  const gate = $("#gate");
  const shell = $("#shell");
  if (!isStaff()) {
    shell.hidden = true;
    gate.hidden = false;
    gate.innerHTML = gateHtml();
    $("#drawer").hidden = true;
    return;
  }
  gate.hidden = true;
  gate.innerHTML = "";
  shell.hidden = false;
  paintWho();
  const hash = location.hash.replace("#", "");
  const panel = PANEL_TITLES[hash] ? hash : (SITE === "admin" ? "scan" : "orders");
  if (siteOf(panel) !== SITE) {
    location.replace(`../${siteOf(panel)}/#${panel}`);
    return;
  }
  showPanel(panel);
  renderQueue();
  refreshOrders(false);
  renderDrawer();
  const clock = $("#clock");
  if (clock) clock.textContent = nowClock();
}

function bindDesk() {
  if (typeof bindPeekPass === "function") bindPeekPass();
  document.addEventListener("pointerdown", unlockTone);
  document.addEventListener("keydown", unlockTone);
  document.addEventListener("submit", (event) => {
    if (event.target.closest("[data-login]")) {
      event.preventDefault();
      void handleLogin(event.target.closest("[data-login]"));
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
      return;
    }
    if (event.target.id === "kit-form") saveKitUpload(event);
    if (event.target.id === "till-custom-form") {
      event.preventDefault();
      saveTillCustom();
    }
    if (event.target.id === "rider-form") {
      event.preventDefault();
      saveNewRider();
    }
  });
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-out]")) {
      signOutStaff();
      return;
    }
    const blast = target.closest("[data-blast]");
    if (blast) {
      void sendShopBlast(blast.dataset.blast);
      return;
    }
    const dealSave = target.closest("[data-deal-save]");
    if (dealSave) {
      void saveDiscount(dealSave.dataset.dealSave);
      return;
    }
    if (target.closest("[data-deal-bulk]")) {
      void saveSelectedDiscounts();
      return;
    }
    if (target.id === "deal-search") {
      desk.dealQuery = $("#deal-q")?.value || "";
      filterDealRows();
      return;
    }
    if (target.closest("[data-rider-toggle]")) {
      desk.riderForm = !desk.riderForm;
      renderDrawer();
      return;
    }
    if (target.closest("#nav-toggle")) {
      $("#shell")?.classList.toggle("is-nav");
      return;
    }
    if (target.closest("[data-nav-close]")) {
      $("#shell")?.classList.remove("is-nav");
      return;
    }
    const pinKey = target.closest("[data-pin-key]");
    if (pinKey) return;
    const go = target.closest("[data-go]");
    if (go) {
      goPanel(go.dataset.go);
      return;
    }
    const scan = target.closest("[data-scan]");
    if (scan) {
      if (siteOf("scan") !== SITE) sessionStorage.setItem("nizu-scan", scan.dataset.scan);
      goPanel("scan");
      if (siteOf("scan") === SITE) lookupBarcode(scan.dataset.scan);
      return;
    }
    if (target.id === "stock-add") {
      openSkuEditor(null);
      return;
    }
    const addCode = target.closest("[data-sku-new]");
    if (addCode) {
      openSkuEditor({ barcode: addCode.dataset.skuNew, name: "", category: "Jersey", size: "M", colour: "", price: BASE_PRICE, stock: 0, image: "", active: true });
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
    if (target.id === "sku-gen") {
      $("#sku-barcode").value = newBarcode();
      return;
    }
    if (target.id === "sku-label") {
      const read = readSkuForm();
      printLabel(read.sku || skuFromFormRaw());
      return;
    }
    const label = target.closest("[data-label]");
    if (label) {
      printLabel(state.stock.find((row) => row.id === label.dataset.label));
      return;
    }
    const qtyBtn = target.closest("[data-qty]");
    if (qtyBtn) {
      const line = desk.basket.find((row) => row.id === qtyBtn.closest("[data-line]")?.dataset.line);
      if (line) {
        line.qty = Math.max(1, line.qty + Number(qtyBtn.dataset.qty));
        saveTill();
        renderPos();
      }
      return;
    }
    if (target.closest("[data-void]")) {
      const id = target.closest("[data-line]")?.dataset.line;
      desk.basket = desk.basket.filter((row) => row.id !== id);
      saveTill();
      renderPos();
      return;
    }
    const customizeLine = target.closest("[data-customize-line]");
    if (customizeLine) {
      openTillCustom(customizeLine.dataset.customizeLine);
      return;
    }
    if (target.closest("[data-custom-close]")) {
      closeTillCustom();
      return;
    }
    if (target.closest("#till-custom-done")) {
      saveTillCustom();
      return;
    }
    const badgeBtn = target.closest("[data-badge]");
    if (badgeBtn && desk.customLine) {
      tillBadgePick(badgeBtn.dataset.badge);
      return;
    }
    const sideBtn = target.closest("[data-side]");
    if (sideBtn && desk.customLine) {
      if (typeof showSide === "function") showSide(sideBtn.dataset.side);
      return;
    }
    const pay = target.closest("[data-pay]");
    if (pay && !target.closest("[data-pay-now]")) {
      desk.pay = pay.dataset.pay;
      renderPos();
      if (desk.pay === "card" && desk.basket.length) openCardTap();
      return;
    }
    if (target.closest("[data-pay-close]")) {
      closePayStage();
      return;
    }
    if (target.closest("[data-pay-now]") || target.closest("[data-stk]") || target.closest("[data-tap]")) {
      startPay();
      return;
    }
    if (target.closest("[data-clear]")) {
      desk.basket = [];
      saveTill();
      renderPos();
      return;
    }
    if (target.closest("[data-hold]")) {
      holdSale();
      return;
    }
    if (target.closest("[data-print-draft]")) {
      if (!desk.basket.length && desk.lastSale) printReceipt(desk.lastSale, false);
      else printReceipt({ id: "QUOTE", at: new Date().toISOString(), cashier: state.staff?.name, pay: desk.pay, customer: desk.customer, items: desk.basket, totals: basketTotals() }, true);
      return;
    }
    if (target.closest("[data-reprint]")) {
      if (desk.lastSale) printReceipt(desk.lastSale, false);
      return;
    }
    const reprint = target.closest("[data-reprint-id]");
    if (reprint) {
      const sale = state.sales.find((row) => row.id === reprint.dataset.reprintId);
      if (sale) {
        desk.lastSale = sale;
        printReceipt(sale, false);
      }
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
    const open = target.closest("[data-open]");
    if (open) {
      openOrder(open.dataset.open);
      return;
    }
    if (target.closest("[data-close]")) {
      desk.open = "";
      renderQueue();
      renderDrawer();
      return;
    }
    if (target.closest("[data-dispatch]")) {
      dispatchOrder();
      return;
    }
    const kit = target.closest("[data-kit]");
    if (kit) {
      const [club, year, slot] = kit.dataset.kit.split("|");
      loadKitIntoForm(club, year, slot);
    }
  });
  $("#stock-q")?.addEventListener("input", () => {
    desk.stockQuery = $("#stock-q").value;
    renderStockList();
  });
  $("#desk-q")?.addEventListener("input", () => {
    desk.orderQuery = $("#desk-q").value;
    renderQueue();
  });
  $("#archive-q")?.addEventListener("input", () => {
    desk.archiveQuery = $("#archive-q").value;
    renderQueue();
  });
  $("#sku-file")?.addEventListener("change", () => {
    const file = $("#sku-file").files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { $("#sku-image").value = String(reader.result || ""); };
    reader.readAsDataURL(file);
  });
  document.addEventListener("input", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.id === "till-print-name") {
      state.design.name = target.value.replace(/[^a-zA-Z ]/g, "").slice(0, 16).toUpperCase();
      if (target.value !== state.design.name) target.value = state.design.name;
      if (typeof showSide === "function") showSide("back");
      if (typeof rememberPrint === "function") rememberPrint();
      renderTillCustom();
      return;
    }
    if (target.id === "till-print-number") {
      state.design.number = target.value.replace(/\D/g, "").slice(0, 2);
      if (target.value !== state.design.number) target.value = state.design.number;
      if (typeof showSide === "function") showSide("back");
      if (typeof rememberPrint === "function") rememberPrint();
      renderTillCustom();
      return;
    }
    const lineEl = target.closest("[data-line]");
    if (lineEl) {
      const line = desk.basket.find((row) => row.id === lineEl.dataset.line);
      if (!line) return;
      if (target.hasAttribute("data-name")) line.printName = target.value.toUpperCase().replace(/[^A-Z ]/g, "").slice(0, 12);
      if (target.hasAttribute("data-number")) line.number = target.value.replace(/\D/g, "").slice(0, 2);
      saveTill();
      const sum = lineEl.querySelector(".sum");
      if (sum) sum.textContent = money(lineTotal(line));
      $$(".till-totals div").forEach((row, i) => {
        const val = row.querySelector("span:last-child");
        if (!val) return;
        const tot = basketTotals();
        if (i === 0) val.textContent = money(tot.goods);
        if (i === 1) val.textContent = money(tot.custom);
        if (i === 2) val.textContent = money(tot.total);
      });
      return;
    }
    if (target.id === "deal-q") {
      desk.dealQuery = target.value;
      filterDealRows();
      return;
    }
    if (target.id === "till-name") desk.customer.name = target.value;
    if (target.id === "till-phone" || target.id === "stk-phone") desk.customer.phone = target.value;
    if (target.id === "till-tender" || target.id === "till-ref") {
      desk.tender = target.value;
      if (target.id === "till-tender") {
        const tot = basketTotals();
        const change = Math.max(0, (Number(desk.tender) || 0) - tot.total);
        const strong = target.parentElement?.querySelector("strong");
        if (strong) strong.textContent = money(change);
      }
    }
  });
  $("#kit-front")?.addEventListener("change", () => previewFile($("#kit-front"), $("#kit-front-preview"), "front"));
  $("#kit-back")?.addEventListener("change", () => previewFile($("#kit-back"), $("#kit-back-preview"), "back"));
  ["kit-club", "kit-season", "kit-slot"].forEach((id) => {
    $(`#${id}`)?.addEventListener("change", () => {
      loadKitIntoForm($("#kit-club").value, $("#kit-season").value, $("#kit-slot").value);
    });
  });
  document.addEventListener("change", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.id === "deal-season") {
      desk.dealSeason = target.value || "all";
      filterDealRows();
      return;
    }
    if (target.id === "deal-all") {
      const on = target.checked;
      visibleDealRows().forEach((row) => {
        const box = row.querySelector("[data-deal-pick]");
        if (box) box.checked = on;
      });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target?.id === "deal-q") {
      event.preventDefault();
      desk.dealQuery = event.target.value || "";
      filterDealRows();
      return;
    }
    if (event.key === "Escape") {
      if (desk.customLine) closeTillCustom();
      else if (!$("#pay-stage")?.hidden) closePayStage();
    }
  });
  window.addEventListener("hashchange", () => paint());
  window.addEventListener("storage", (event) => {
    if (event.key === "nizu-orders" || event.key === "nizu-order-ping") refreshOrders(true);
  });
  try { orderBus?.addEventListener("message", () => refreshOrders(true)); } catch (err) { /* ignore */ }
  setInterval(() => refreshOrders(true), 1500);
  setInterval(() => {
    const clock = $("#clock");
    if (clock) clock.textContent = nowClock();
    if (isStaff() && (desk.panel === "orders" || desk.panel === "archives")) renderQueue();
    if (!$("#drawer")?.hidden) renderDrawer();
  }, 30000);
}

if (document.body.dataset.desk) {
  bindDesk();
  paint();
  restoreStaffSession().then(() => paint());
}
