/* ==========================================================
   HOMIE – Single Page App Core (RBAC + Cho thuê & Ở ghép tách biệt)
   ========================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const vnd = n => Math.round(n).toLocaleString("vi-VN") + "đ";
const tr = n => (n / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + " tr";
const fmtTime = ts => new Date(ts).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

/* ---------------- Lưu trữ cục bộ ---------------- */
const store = {
  get(k, d = null) { try { const v = localStorage.getItem("homie." + k); return v !== null ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("homie." + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem("homie." + k); } catch {} },
};

/* ---------------- Phân quyền người dùng (RBAC Demo) ---------------- */
let ME = store.get("me");
const DEMO_ME = DEMO_ACCOUNTS[0];

function getRole() { return ME?.accountRole || (ME ? "user" : "guest"); }
function isAdmin() { return getRole() === "admin"; }
function isHost() { return getRole() === "host" || isAdmin(); }
function isLoggedIn() { return !!ME; }

function saveMe() {
  if (ME && !ME.accountRole) ME.accountRole = "user";
  store.set("me", ME);
  renderAuthChrome();
}
function loginAs(account) {
  ME = JSON.parse(JSON.stringify(account));
  saveMe();
  closeModal();
  const rm = ROLE_META[getRole()];
  toast(`${rm.icon} Đã đăng nhập: <b>${esc(ME.name)}</b> (${rm.short})`);
  if (isAdmin()) location.hash = "#/quan-tri";
  else router();
}
function logout() {
  ME = null;
  store.del("me");
  renderAuthChrome();
  toast("Đã đăng xuất khỏi tài khoản.");
  if (location.hash.startsWith("#/quan-tri")) location.hash = "#/";
  else router();
}
function getRegisteredUsers() { return store.get("regUsers", []); }

function openAuthModal(defaultTab = "login", hint = "") {
  let tab = defaultTab;
  const render = () => {
    modal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
        <div class="brand"><img src="assets/logo.png" alt="" style="width:34px;height:34px"><span><b>HOMIE</b><small>Phân quyền tài khoản</small></span></div>
        <div class="tabs">
          <button type="button" class="${tab === "login" ? "on" : ""}" data-authtab="login">Đăng nhập</button>
          <button type="button" class="${tab === "register" ? "on" : ""}" data-authtab="register">Đăng ký</button>
        </div>
      </div>
      ${hint ? `<div class="insight warn" style="margin-bottom:12px"><span class="ii">🔐</span><div class="xs">${hint}</div></div>` : ""}
      ${tab === "login" ? `
        <form id="loginForm">
          <div class="field"><label>Email tài khoản</label><input class="input" id="lgEmail" type="email" placeholder="user@homie.vn / chutro@homie.vn / admin@homie.vn" required></div>
          <div class="field"><label>Mật khẩu</label><input class="input" id="lgPass" type="password" placeholder="Nhập mật khẩu…" required></div>
          <button class="btn btn-primary btn-block" type="submit">Đăng nhập</button>
        </form>
        <div style="margin:16px 0 8px;text-align:center" class="xs muted"><b>⚡ Hoặc chọn nhanh tài khoản Demo theo vai trò:</b></div>
        <div class="role-pick-grid">
          <button type="button" class="rp-btn" data-qlogin="0"><span class="ri">👤</span><div><b>Minh Anh · Thành viên</b><small>Tìm phòng, ở ghép · user@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-qlogin="1"><span class="ri">🏠</span><div><b>Chú Hùng · Chủ trọ</b><small>Đăng tin chính chủ · chutro@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-qlogin="2"><span class="ri">💼</span><div><b>Anh Tuấn · Môi giới</b><small>Tin ký gửi xác thực · moigioi@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-qlogin="3" style="border-color:#fecdd3;background:#fff1f2"><span class="ri">⚙️</span><div><b>Quản trị viên (Admin)</b><small>Duyệt QC3 · admin@homie.vn</small></div></button>
        </div>
        <p class="xs muted center" style="margin:10px 0 0">Mật khẩu mẫu: <code>123456</code> (User/Chủ trọ/Môi giới) · <code>admin123</code> (Admin)</p>
      ` : `
        <form id="regForm">
          <div class="field"><label>Bạn đăng ký với vai trò nào? *</label>
            <select class="input" id="rgRole">
              <option value="user|nguoi-thue">👤 Người tìm phòng / Tìm bạn ở ghép</option>
              <option value="host|chu-tro">🏠 Chủ trọ / Chủ nhà chính chủ (đăng tin cho thuê)</option>
              <option value="host|quan-ly">🏢 Quản lý tòa nhà / CHDV (đăng tin cho thuê)</option>
              <option value="host|moi-gioi">💼 Môi giới ký gửi (xác thực danh tính & công khai phí)</option>
            </select>
          </div>
          <div class="form-grid">
            <div class="field"><label>Họ & tên hiển thị *</label><input class="input" id="rgName" placeholder="VD: Hoàng Nam" required></div>
            <div class="field"><label>Số điện thoại *</label><input class="input" id="rgPhone" placeholder="09xx xxx xxx" required></div>
          </div>
          <div class="field"><label>Email *</label><input class="input" id="rgEmail" type="email" placeholder="ban@email.com" required></div>
          <div class="field"><label>Mật khẩu *</label><input class="input" id="rgPass" type="password" minlength="4" placeholder="Tối thiểu 4 ký tự" required></div>
          <button class="btn btn-primary btn-block" type="submit">Tạo tài khoản ngay</button>
        </form>
      `}`);
    $$("[data-authtab]").forEach(b => b.onclick = () => { tab = b.dataset.authtab; render(); });
    $$("[data-qlogin]").forEach(b => b.onclick = () => loginAs(DEMO_ACCOUNTS[+b.dataset.qlogin]));
    const lf = $("#loginForm");
    if (lf) lf.onsubmit = e => {
      e.preventDefault();
      const em = $("#lgEmail").value.trim().toLowerCase(), pw = $("#lgPass").value;
      const all = [...DEMO_ACCOUNTS, ...getRegisteredUsers()];
      const found = all.find(a => a.email.toLowerCase() === em && a.pass === pw);
      if (!found) return toast("Sai email hoặc mật khẩu! Bạn có thể chọn nhanh tài khoản Demo bên dưới.");
      loginAs(found);
    };
    const rf = $("#regForm");
    if (rf) rf.onsubmit = e => {
      e.preventDefault();
      const [accountRole, posterType] = $("#rgRole").value.split("|");
      const acc = {
        ...DEMO_ME, id: "u" + Date.now().toString().slice(-5),
        accountRole, posterType,
        name: $("#rgName").value.trim(), phone: $("#rgPhone").value.trim(),
        email: $("#rgEmail").value.trim().toLowerCase(), pass: $("#rgPass").value,
        job: accountRole === "host" ? POSTER_TYPES[posterType].label : "ĐH CNTT (UIT)",
        tier: "basic", roomVerified: false,
      };
      const reg = getRegisteredUsers();
      reg.push(acc);
      store.set("regUsers", reg);
      loginAs(acc);
    };
  };
  render();
}

/* ---------------- Dữ liệu động ---------------- */
function getProfiles() {
  const mods = store.get("profileMods", {});
  const extraRv = store.get("profileReviews", {});
  return PROFILES.map(p => {
    const m = mods[p.id] || {};
    const revs = [...(extraRv[p.id] || []), ...(p.reviews || [])];
    const trust = revs.length ? +(revs.reduce((s, r) => s + r.stars, 0) / revs.length).toFixed(1) : p.trust;
    return { ...p, ...m, reviews: revs, trust };
  });
}
function getLandlords() {
  const extraRv = store.get("profileReviews", {});
  return LANDLORDS.map(l => {
    const revs = [...(extraRv[l.id] || []), ...(l.reviews || [])];
    const trust = revs.length ? +(revs.reduce((s, r) => s + r.stars, 0) / revs.length).toFixed(1) : l.trust;
    return { ...l, reviews: revs, trust };
  });
}
function getAllListings() {
  const userList = store.get("userListings", []);
  const mods = store.get("listingMods", {});
  const extraRv = store.get("roomReviews", {});
  return [...userList, ...ROOMS].map(r => {
    const m = mods[r.id] || {};
    const revs = [...(extraRv[r.id] || []), ...(r.reviews || [])];
    const fallbackImg = PROPERTY_TYPES[r.type]?.img || "assets/images/room-loft-1.jpg";
    const img = r.img || fallbackImg;
    const gallery = (r.gallery && r.gallery.length) ? r.gallery : [img, "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"];
    const posterType = r.posterType || (r.mode === "o-ghep" ? "nguoi-thue" : "chu-tro");
    return { ...r, ...m, img, gallery, posterType, reviews: revs };
  });
}
function getPublicListings() { return getAllListings().filter(r => r.status === "approved"); }
function getRentalListings() { return getPublicListings().filter(r => r.mode === "cho-thue"); }
function getShareListings() { return getPublicListings().filter(r => r.mode === "o-ghep"); }

function getSavedIds() { return store.get("saved", ["c1", "r1"]); }
function isSaved(id) { return getSavedIds().includes(id); }
function toggleSave(id, btn) {
  let list = getSavedIds();
  const has = list.includes(id);
  list = has ? list.filter(x => x !== id) : [id, ...list];
  store.set("saved", list);
  if (btn) { btn.classList.toggle("saved", !has); btn.textContent = !has ? "❤️" : "🤍"; }
  renderAuthChrome();
  toast(has ? "Đã bỏ lưu tin." : "❤️ Đã lưu tin vào Tài khoản!");
}

function getCompareIds() { return store.get("compare", []); }
function isCompared(id) { return getCompareIds().includes(id); }
function toggleCompare(id, btn) {
  let list = getCompareIds();
  const has = list.includes(id);
  if (!has && list.length >= 3) return toast("Bạn chỉ có thể so sánh tối đa 3 chỗ ở cùng lúc.");
  list = has ? list.filter(x => x !== id) : [...list, id];
  store.set("compare", list);
  if (btn) btn.classList.toggle("cmp-on", !has);
  updateCompareDock();
  toast(has ? "Đã bỏ khỏi So sánh." : `⚖️ Đã thêm vào So sánh (${list.length}/3). Bấm nút vàng góc phải!`);
}
function updateCompareDock() {
  const list = getCompareIds(), btn = $("#openCmpBtn");
  if (!btn) return;
  btn.hidden = list.length === 0;
  const c = $("#cmpCnt"); if (c) c.textContent = list.length;
}

function getRecentIds() { return store.get("recent", ["c2", "c5"]); }
function addRecent(id) { store.set("recent", [id, ...getRecentIds().filter(x => x !== id)].slice(0, 4)); }

function getInvites() { return store.get("invites", SEED_INVITES); }
function saveInvites(v) { store.set("invites", v); renderAuthChrome(); }
function getViewReqs() { return store.get("viewReqs", SEED_VIEW_REQS); }
function saveViewReqs(v) { store.set("viewReqs", v); }
function getChats() { return store.get("chats", {}); }
function saveChats(v) { store.set("chats", v); }
function getTickets() { return store.get("tickets", SEED_TICKETS); }
function saveTickets(v) { store.set("tickets", v); }
function getServices() { return store.get("services", SERVICES_DATA); }
function saveServices(v) { store.set("services", v); }
function getBookings() { return store.get("bookings", []); }
function saveBookings(v) { store.set("bookings", v); }
function getFeedbacks() { return store.get("feedbacks", SEED_FEEDBACKS); }
function saveFeedbacks(v) { store.set("feedbacks", v); }
function getConsignments() { return store.get("consignments", SEED_CONSIGNMENTS); }
function saveConsignments(v) { store.set("consignments", v); }

let useMergedAddr = !!store.get("mergedAddr", false);
function setMergedAddr(v) { useMergedAddr = !!v; store.set("mergedAddr", useMergedAddr); }
function formatArea(area, merged = useMergedAddr) {
  return (merged && typeof MERGED_WARDS !== "undefined" && MERGED_WARDS[area]) ? MERGED_WARDS[area] : area;
}

const byId = id => {
  if (id === "me" || (ME && id === ME.id)) return ME || DEMO_ME;
  return getProfiles().find(p => p.id === id) || getLandlords().find(l => l.id === id) || getRegisteredUsers().find(u => u.id === id);
};
const roomOf = pid => getPublicListings().find(r => r.owner === pid);
const colorOf = p => {
  if (!p) return "#0f8bea";
  if (p.accountRole === "admin") return "#be123c";
  if (p.id === "l1") return "#14a56b";
  if (p.id === "l2") return "#0868b8";
  if (p.id === "l3") return "#d97706";
  if (ME && p.id === ME.id) return "#f59e0b";
  return AVATAR_COLORS[(parseInt(String(p.id).replace(/\D/g, "")) || 0) % AVATAR_COLORS.length];
};
const initials = name => String(name || "H").replace(/\(.*\)/, "").trim().split(/\s+/).slice(-2).map(w => w[0]).join("").toUpperCase();
const isVerified = p => p && p.tier === "verified";

function avatar(p, size = "") {
  if (!p) return "";
  return `<div class="avatar ${size}" style="background:${colorOf(p)}">${esc(initials(p.name))}${isVerified(p) ? '<span class="tick" title="Đã xác thực">✓</span>' : ""}</div>`;
}
function badges(p) {
  if (!p) return "";
  let h = isVerified(p) ? `<span class="badge b-verified">✓ HOMIE Verified</span>` : `<span class="badge b-basic">Cơ bản</span>`;
  if (p.posterType && POSTER_TYPES[p.posterType] && p.posterType !== "nguoi-thue") {
    const pt = POSTER_TYPES[p.posterType];
    h += `<span class="badge ${pt.cls}">${pt.icon} ${pt.label}</span>`;
  }
  if (p.roomVerified) h += `<span class="badge b-room">🎥 Phòng xác minh</span>`;
  if (p.fieldChecked) h += `<span class="badge b-field">📍 Thực địa</span>`;
  if (p.status === "locked") h += `<span class="badge b-warn">⛔ Tạm khóa</span>`;
  return h;
}
const level = v => v >= 75 ? "" : v >= 55 ? "mid" : "low";
function matchPill(p) {
  if (!p || !p.a || (ME && p.id === ME.id)) return "";
  if (!ME || !ME.a) return `<div class="match-pill none" title="Đăng nhập / làm trắc nghiệm để xem % hợp">? %<small>HỢP NHÀ</small></div>`;
  const r = Match.compute(ME, p);
  return `<div class="match-pill ${level(r.overall)}">${r.overall}%<small>HỢP NHÀ</small></div>`;
}
const stars = n => n ? `<span class="stars">${"★".repeat(Math.round(n))}${"☆".repeat(5 - Math.round(n))}</span> <b>${Number(n).toFixed(1)}</b>` : `<span class="muted xs">Chưa có đánh giá</span>`;
function barRow(label, v) { return `<div class="bar-row"><span>${label}</span><div class="bar ${level(v)}"><i style="width:${v}%"></i></div><b>${v}%</b></div>`; }
function ring(v, size = 138) {
  const r = size / 2 - 10, c = 2 * Math.PI * r;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e3f3ff" stroke-width="11"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#rg)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v / 100)}"/>
    <defs><linearGradient id="rg"><stop offset="0" stop-color="#0f8bea"/><stop offset="1" stop-color="#ffc928"/></linearGradient></defs></svg>`;
}
function listingPrice(r) {
  if (r.mode === "o-ghep" && r.cap > 1) return { val: r.rent / r.cap, unit: "/người/tháng" };
  return { val: r.rent, unit: "/tháng" };
}

/* ---------------- Toast & Modal ---------------- */
let toastT;
let modalCleanup = null;
function toast(msg) { const t = $("#toast"); t.innerHTML = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3300); }
function modal(html, wide = false) {
  if (modalCleanup) { try { modalCleanup(); } catch {} modalCleanup = null; }
  const sz = wide === "xl" ? "xl" : wide ? "wide" : "";
  const m = $("#modal"); m.innerHTML = `<div class="modal-box ${sz}">${html}</div>`; m.hidden = false;
  m.onclick = e => { if (e.target === m || e.target.closest("[data-close]")) closeModal(); };
}
function closeModal() {
  if (modalCleanup) { try { modalCleanup(); } catch {} modalCleanup = null; }
  const m = $("#modal"); if (m) { m.hidden = true; m.innerHTML = ""; }
}
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); const d = $("#aiDrawer"); if (d) d.hidden = true; } });

/* ---------------- Thanh thông báo, Banner Admin & Header tự ẩn ---------------- */
let lastScrollY = 0;
function syncTopbarMode() {
  const tb = $("#topbar"), foot = $("#siteFooter");
  const curRoute = (location.hash.replace(/^#/, "").split("/")[1] || "");
  const isHome = curRoute === "";
  document.body.classList.toggle("is-home", isHome);
  if (foot) foot.classList.toggle("footer-stacked", isHome);
  if (!tb) return;

  const y = window.scrollY || 0;
  const ann = $("#announceBar"), adm = $("#adminBanner");
  const rawTopOffset = (ann && !ann.hidden ? (ann.offsetHeight || 34) : 0) + (adm && !adm.hidden ? (adm.offsetHeight || 32) : 0);
  tb.style.setProperty("--hero-nav-top", Math.max(0, rawTopOffset - y) + "px");

  const navOpen = $("#nav")?.classList.contains("open");
  const overHero = isHome && y < 120 && !navOpen;
  tb.classList.toggle("over-hero", overHero);
  document.body.classList.toggle("is-home-top", overHero);

  if (y > 140 && y - lastScrollY > 10 && !navOpen) tb.classList.add("nav-hidden");
  else if (y < lastScrollY - 4 || y <= 140 || navOpen) tb.classList.remove("nav-hidden");
  lastScrollY = y;
}
window.addEventListener("scroll", syncTopbarMode, { passive: true });
window.addEventListener("resize", syncTopbarMode, { passive: true });

function renderAnnounce() {
  const bar = $("#announceBar");
  const txt = store.get("announcement", SEED_ANNOUNCEMENT);
  if (!txt || sessionStorage.getItem("homie.annClosed")) { bar.hidden = true; syncTopbarMode(); return; }
  bar.hidden = false;
  bar.innerHTML = `<span>${esc(txt)}</span><button id="closeAnn" title="Ẩn">✕</button>`;
  $("#closeAnn").onclick = () => { sessionStorage.setItem("homie.annClosed", "1"); bar.hidden = true; syncTopbarMode(); };
  syncTopbarMode();
}

function renderAuthChrome() {
  // Ẩn hoàn toàn menu Quản trị khỏi người dùng thường!
  const navAdmin = $("#navAdmin");
  if (navAdmin) navAdmin.hidden = !isAdmin();

  const ab = $("#adminBanner");
  if (ab) {
    if (isAdmin()) {
      ab.hidden = false;
      ab.innerHTML = `<span>⚙️ Bạn đang ở chế độ <b>Quản trị viên (Admin)</b> – Người dùng thường sẽ không thấy thanh & mục Quản trị này.</span>
        <a href="#/quan-tri">Mở Bảng điều khiển</a>
        <button type="button" id="abSwitch">Đổi vai trò</button>
        <button type="button" id="abOut">Đăng xuất</button>`;
      $("#abSwitch").onclick = () => openAuthModal("login");
      $("#abOut").onclick = logout;
    } else {
      ab.hidden = true;
    }
  }

  const el = $("#userChip");
  if (!el) return;
  const pendingIn = isLoggedIn() ? getInvites().filter(i => i.dir === "in" && i.status === "pending").length : 0;
  const savedCnt = getSavedIds().length;
  const savedBtn = `<button type="button" class="icon-btn hide-sm" id="goSavedTop" title="Tin đã lưu (${savedCnt})">🤍${savedCnt ? `<span class="dot-cnt" style="background:var(--blue-600)">${savedCnt}</span>` : ""}</button>`;
  const msgBtn = `<a class="icon-btn" href="#/tin-nhan" title="Tin nhắn & Lời mời kết nối">💬${pendingIn ? `<span class="dot-cnt">${pendingIn}</span>` : ""}</a>`;
  const postBtn = `<a class="btn btn-yellow btn-sm" href="#/dang-tin">➕ <span class="hide-sm">Đăng tin</span></a>`;
  const roleMeta = ROLE_META[getRole()];
  const accBtn = !ME
    ? `<button type="button" class="btn btn-primary btn-sm" id="topLoginBtn">🔐 <span class="hide-sm">Đăng nhập</span></button>`
    : `<a class="user-chip" href="#/tai-khoan" title="Tài khoản (${roleMeta.label})">${avatar(ME, "sm")}<span>${esc(ME.name.replace(/\(.*\)/, "").trim().split(" ").slice(-1)[0])}</span><span class="badge ${roleMeta.cls}">${roleMeta.short}</span></a>`;
  el.innerHTML = `${savedBtn}${msgBtn}${accBtn}${postBtn}`;

  const gs = $("#goSavedTop");
  if (gs) gs.onclick = () => { if (typeof window.openSavedTab === "function") window.openSavedTab(); else location.hash = "#/tai-khoan"; };
  const lb = $("#topLoginBtn");
  if (lb) lb.onclick = () => openAuthModal("login");
  syncTopbarMode();
}
const renderUserChip = renderAuthChrome;
$("#burger").onclick = () => { $("#nav").classList.toggle("open"); syncTopbarMode(); };
$$("[data-nav-type]").forEach(a => a.onclick = () => {
  resetRF();
  RF.type = a.dataset.navType || "";
  $("#nav").classList.remove("open");
});
$$("[data-foot-area]").forEach(a => a.onclick = () => {
  resetRF();
  RF.area = a.dataset.footArea || "";
});
$$(".nav-dd").forEach(dd => {
  const trig = $(".nav-dd-trigger", dd);
  if (trig) trig.onclick = e => {
    if (window.innerWidth <= 1060) {
      e.preventDefault();
      $$(".nav-dd").forEach(other => { if (other !== dd) other.classList.remove("open"); });
      dd.classList.toggle("open");
    }
  };
});

let heroSlideTimer = null;
function stopHeroSlides() { if (heroSlideTimer) { clearInterval(heroSlideTimer); heroSlideTimer = null; } }

/* ---------------- Router ---------------- */
const routes = {
  "": pageHome,
  "cho-thue": pageRentals,
  "kham-pha": pageRentals, // alias tương thích ngược
  "o-ghep": pageRoommates,
  "hop-nha": pageQuiz,
  "ket-qua": pageResult,
  "ho-so": pageProfile,
  "phong": pageRoom,
  "xac-thuc": pageVerify,
  "bang-gia": pagePricing,
};
function router() {
  stopHeroSlides();
  const [, name = "", param] = location.hash.replace(/^#/, "").split("/");
  (routes[name] || pageHome)(param);
  const moreRoutes = ["dich-vu", "feedback", "cam-nang", "ho-tro", "an-toan"];
  const navKey = moreRoutes.includes(name) ? "more"
    : (name === "kham-pha" || name === "phong-da-xem") ? "cho-thue"
    : name === "hop-nha" ? "o-ghep" : name;
  $$("#nav a[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === navKey));
  $("#nav").classList.remove("open");
  $$(".nav-dd").forEach(dd => dd.classList.remove("open"));
  window.scrollTo(0, 0);
  lastScrollY = 0;
  syncTopbarMode();
  updateCompareDock();
  requestAnimationFrame(() => $$(".bar > i").forEach(i => { const w = i.style.width; i.style.width = "0"; requestAnimationFrame(() => (i.style.width = w)); }));
}
window.addEventListener("hashchange", router);

/* ---------------- Modal dùng chung ---------------- */
function sendInviteModal(targetProfile, room = null) {
  if (!ME) {
    openAuthModal("login", `Đăng nhập để gửi lời mời kết nối tới <b>${esc(targetProfile.name)}</b>.`);
    return;
  }
  const existing = getInvites().find(i => (i.from === targetProfile.id || i.to === targetProfile.id) && i.status !== "declined");
  if (existing) {
    toast(existing.status === "accepted" ? "Hai bạn đã kết nối! Mở Hộp thư để nhắn tin nhé 💬" : "Đã có lời mời kết nối đang chờ với người này.");
    location.hash = "#/tin-nhan";
    return;
  }
  const defaultMsg = room
    ? `Chào ${targetProfile.name}, mình rất quan tâm tin ở ghép "${room.title}" và muốn trao đổi thêm!`
    : `Chào ${targetProfile.name}, mình thấy tụi mình khá hợp lối sống trên HOMIE. Kết nối để trao đổi nhé!`;
  modal(`<h3>🤝 Gửi lời mời ở ghép tới ${esc(targetProfile.name)}</h3>
    <p class="small muted">Miễn phí gửi lời mời. Khi hai bên đồng ý, bạn có thể chat ẩn SĐT hoặc đặt Video 3 bên cùng Host HOMIE.</p>
    <div class="field"><label>Lời nhắn mở đầu</label><textarea class="input" id="invMsg" rows="3">${esc(defaultMsg)}</textarea></div>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" data-close>Huỷ</button><button class="btn btn-primary" id="invSend">Gửi lời mời</button></div>`);
  $("#invSend").onclick = () => {
    const list = getInvites();
    list.unshift({ id: "inv" + Date.now(), from: "me", to: targetProfile.id, dir: "out", status: "pending", at: Date.now(), msg: $("#invMsg").value.trim() || defaultMsg, roomId: room?.id || "" });
    saveInvites(list);
    closeModal();
    toast(`🎉 Đã gửi lời mời kết nối tới <b>${esc(targetProfile.name)}</b>!`);
  };
}

function bookViewingModal(room, owner) {
  const pt = POSTER_TYPES[room.posterType] || POSTER_TYPES["chu-tro"];
  modal(`<h3>📅 Đặt lịch hẹn xem phòng trực tiếp</h3>
    <p class="small muted"><b>${esc(room.title)}</b><br>${pt.icon} ${esc(owner.name)} (${pt.label})${room.brokerFee ? ` · ${esc(room.brokerFee)}` : ""}</p>
    <div class="field"><label>Họ tên của bạn *</label><input class="input" id="vrName" value="${esc(ME?.name?.replace(/\(.*\)/, "").trim() || "")}" placeholder="VD: Nguyễn Minh Anh"></div>
    <div class="field"><label>Số điện thoại liên hệ *</label><input class="input" id="vrPhone" value="${esc(ME?.phone || "")}" placeholder="09xx xxx xxx"></div>
    <div class="field"><label>Khung giờ muốn xem (khuyên ban ngày) *</label><input class="input" type="datetime-local" id="vrWhen"></div>
    <div class="field"><label>Ghi chú cho người cho thuê</label><textarea class="input" id="vrNote" rows="2" placeholder="VD: Mình dự định thuê 2 người, muốn hỏi thêm về hợp đồng 6 tháng…"></textarea></div>
    <div class="insight warn" style="padding:9px 12px;font-size:.78rem"><span class="ii">🛡️</span><div><b>Nhắc an toàn:</b> Không chuyển khoản đặt cọc trước khi xem phòng trực tiếp và ký hợp đồng.</div></div>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" data-close>Huỷ</button><button class="btn btn-primary" id="vrOk">Gửi lịch hẹn xem</button></div>`);
  $("#vrOk").onclick = () => {
    const nm = $("#vrName").value.trim(), ph = $("#vrPhone").value.trim(), wh = $("#vrWhen").value;
    if (!nm || !ph || !wh) return toast("Vui lòng điền đủ tên, SĐT và thời gian xem phòng.");
    const list = getViewReqs();
    list.unshift({ id: "vr" + Date.now(), listingId: room.id, fromName: nm, phone: ph, when: wh.replace("T", " "), note: $("#vrNote").value.trim(), status: "pending", at: Date.now() });
    saveViewReqs(list);
    closeModal();
    toast("📅 Đã gửi lịch hẹn xem phòng! Chủ trọ/đối tác sẽ xác nhận sớm.");
  };
}

function reviewModal(kind, id, title) {
  let picked = 5;
  modal(`<h3>✍️ Viết đánh giá · ${esc(title)}</h3>
    <p class="small muted">Đánh giá minh bạch giúp cộng đồng chọn đúng chỗ ở & người ở cùng uy tín.</p>
    <div class="field"><label>Mức độ hài lòng</label>
      <div class="star-pick" id="starPick">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="on" data-st="${n}">★</button>`).join("")}</div>
    </div>
    <div class="field"><label>Mốc trải nghiệm</label>
      <select class="input" id="rvWhen">
        <option value="Đã xem trực tiếp">Đã xem phòng / gặp trực tiếp</option>
        <option value="D+7">D+7 (Ở chung 7 ngày)</option>
        <option value="D+30">D+30 (Ở chung 30 ngày)</option>
      </select>
    </div>
    <div class="field"><label>Nhận xét thực tế</label><textarea class="input" id="rvText" rows="3" placeholder="Phòng có đúng ảnh không? Điện nước, an ninh, sự sạch sẽ ra sao…"></textarea></div>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" data-close>Huỷ</button><button class="btn btn-primary" id="rvOk">Gửi đánh giá</button></div>`);
  $$("#starPick button").forEach(b => b.onclick = () => { picked = +b.dataset.st; $$("#starPick button").forEach(x => x.classList.toggle("on", +x.dataset.st <= picked)); });
  $("#rvOk").onclick = () => {
    const text = $("#rvText").value.trim();
    if (text.length < 6) return toast("Viết nhận xét tối thiểu 6 ký tự nhé.");
    const key = kind === "room" ? "roomReviews" : "profileReviews";
    const map = store.get(key, {});
    map[id] = map[id] || [];
    map[id].unshift({ by: ME ? ME.name.replace(/\(.*\)/, "").trim() : "Người dùng HOMIE", when: $("#rvWhen").value, stars: picked, text });
    store.set(key, map);
    closeModal(); toast("⭐ Đã cập nhật đánh giá vào Lý lịch tín nhiệm!"); router();
  };
}

function slotModal(title, desc, cb) {
  const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"], now = new Date(), slots = [];
  for (let d = 1; d <= 2; d++) {
    const dt = new Date(now); dt.setDate(now.getDate() + d);
    ["18:30", "19:30", "20:30"].forEach(h => slots.push(`${h} · ${days[(dt.getDay() + 6) % 7]} ${dt.getDate()}/${dt.getMonth() + 1}`));
  }
  slots.push("09:00 · Cuối tuần", "15:00 · Cuối tuần");
  modal(`<h3>${title}</h3><p class="small muted">${desc}</p>
    <div class="slots">${slots.map((s, i) => `<button class="slot" data-s="${i}">${s.split(" · ")[0]}<small>${s.split(" · ")[1]}</small></button>`).join("")}</div>
    <p class="xs muted">Khung giờ 18h–21h & cuối tuần, xác nhận trong ≤48h.</p>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" data-close>Huỷ</button><button class="btn btn-primary" id="slotOk" disabled>Xác nhận lịch</button></div>`);
  let pick;
  $$(".slot").forEach(b => b.onclick = () => { pick = slots[b.dataset.s]; $$(".slot").forEach(x => x.classList.toggle("on", x === b)); $("#slotOk").disabled = false; });
  $("#slotOk").onclick = () => { closeModal(); cb(pick); toast("📅 Đã đặt lịch: " + pick); };
}

function reportModal(targetName) {
  modal(`<h3>🚩 Báo cáo ${targetName ? esc(targetName) : "sự cố / vi phạm"}</h3>
    <div class="field"><label>Loại sự cố</label><select class="input" id="rpType">
      <option value="khan|Nghi lừa cọc / ép chuyển tiền">🔴 Khẩn – Nghi lừa cọc / ép chuyển tiền trước</option>
      <option value="khan|Quấy rối, đe dọa an toàn">🔴 Khẩn – Quấy rối, đe dọa an toàn</option>
      <option value="thuong|Tin đăng / giá không đúng thực tế">🟡 Thường – Hình ảnh / giá không đúng thực tế</option>
      <option value="thuong|Môi giới ẩn danh không công khai phí">🟡 Thường – Môi giới ẩn danh / sai nguồn đăng</option>
      <option value="thuong|Mâu thuẫn sinh hoạt sau dọn vào">🟡 Thường – Mâu thuẫn sinh hoạt sau khi dọn vào</option>
    </select></div>
    <div class="field"><label>Mô tả chi tiết</label><textarea class="input" id="rpText" rows="3" placeholder="Ghi rõ chuyện gì đã xảy ra…"></textarea></div>
    <p class="xs muted">Ca khẩn phản hồi ≤2h (8h–22h). Ngoài giờ, tin/tài khoản bị báo sẽ tự động tạm ẩn.</p>
    <div style="display:flex;gap:10px"><button class="btn btn-ghost" data-close>Huỷ</button><button class="btn btn-danger" id="rpOk">Gửi báo cáo ngay</button></div>`);
  $("#rpOk").onclick = () => {
    const [priority, subject] = $("#rpType").value.split("|");
    const detail = $("#rpText").value.trim() || "Người dùng gửi báo cáo qua nền tảng.";
    const khan = priority === "khan", id = "HM-" + Math.floor(3000 + Math.random() * 6900);
    const tickets = getTickets();
    tickets.unshift({ id, type: "report", priority, target: targetName || "Hệ thống", user: ME ? ME.name : "Khách", subject, detail, status: "processing", step: 2, at: Date.now() });
    saveTickets(tickets);
    store.set("incident", { id, khan, at: Date.now(), who: targetName || "", step: 2 });
    closeModal();
    toast(khan ? `🔴 Đã tạo mã <b>${id}</b> (KHẨN) – phản hồi ≤2h.` : `🟡 Đã tiếp nhận mã <b>${id}</b> – phản hồi ≤48h.`);
    if (location.hash.startsWith("#/ho-tro") || location.hash.startsWith("#/quan-tri")) router();
  };
}

function openBlogModal(postId) {
  const post = BLOG_POSTS.find(b => b.id === postId);
  if (!post) return;
  modal(`<div style="position:relative;height:220px;border-radius:14px;overflow:hidden;margin-bottom:14px"><img src="${esc(post.img)}" alt="${esc(post.title)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></div>
    <div class="tags" style="margin-bottom:8px"><span class="badge b-verified">${esc(post.tag)}</span><span class="xs muted">📅 ${post.date} · ⏱️ ${post.readTime}</span></div>
    <h2 style="font-size:1.35rem;margin-bottom:10px">${esc(post.title)}</h2>
    <p class="small" style="font-weight:600;color:var(--ink)">${esc(post.excerpt)}</p>
    ${post.body.map(para => `<p class="small muted">${esc(para)}</p>`).join("")}
    <div style="display:flex;gap:8px;margin-top:16px"><a class="btn btn-primary btn-sm" href="#/cho-thue" data-close>Xem phòng cho thuê →</a><button class="btn btn-ghost btn-sm" data-close>Đóng</button></div>`, true);
}

function quickDemoVerify() {
  if (!ME) ME = JSON.parse(JSON.stringify(DEMO_ME));
  ME.tier = "verified";
  saveMe();
  toast("🎉 Đã kích hoạt HOMIE Verified (Demo)!");
  router();
}

/* =========================================================
   THẺ TIN ĐĂNG (PHÂN BIỆT RÕ CHO THUÊ vs Ở GHÉP, 0% TRÀN ẢNH)
   ========================================================= */
function roomCard(r) {
  const o = byId(r.owner) || DEMO_ME;
  const pr = listingPrice(r);
  const pt = PROPERTY_TYPES[r.type] || PROPERTY_TYPES["phong-tro"];
  const poster = POSTER_TYPES[r.posterType] || POSTER_TYPES["chu-tro"];
  const isShare = r.mode === "o-ghep";
  const saved = isSaved(r.id);
  const cmp = isCompared(r.id);
  const picCount = (r.gallery || [r.img]).length;
  const fees = r.fees || { elec: "3.500đ/kWh", water: "18.000đ/m³" };

  return `<article class="card listing">
    <a href="#/phong/${r.id}" style="color:inherit;text-decoration:none;display:flex;flex-direction:column;flex:1">
      <div class="room-photo ${isShare ? "has-match" : ""}">
        <img class="rp-img" src="${esc(r.img)}" alt="${esc(r.title)}" loading="lazy" />
        <div class="rp-badges">
          <span class="badge ${poster.cls}">${poster.icon} ${poster.short}</span>
          ${r.video ? '<span class="badge b-room">🎥 Video</span>' : ""}
          ${r.field ? '<span class="badge b-field">📍 Thực địa</span>' : ""}
        </div>
        <div class="rp-bottom">
          <span class="rp-type">${pt.label} · ${r.size}m² · 📷 ${picCount}</span>
        </div>
        ${isShare ? `<div class="rp-match">${matchPill(o)}</div>` : ""}
      </div>
      <div class="listing-body">
        <div class="price-line">
          <span>${vnd(pr.val)} <small>${pr.unit}</small></span>
          <small>${esc(r.postedAgo || "Mới đăng")}</small>
        </div>
        <h3>${esc(r.title)}</h3>
        <div class="meta"><span>📍 ${esc(formatArea(r.area))}</span><span>🎓 ${esc(r.near)}</span></div>
        <div class="fee-strip">
          <span>⚡ ${esc(fees.elec)}</span>
          <span>💧 ${esc(fees.water)}</span>
          ${isShare
            ? `<span>${r.gender === "nu" ? "👩 Nữ" : r.gender === "nam" ? "👨 Nam" : "👥 Nam/Nữ"} · Cần ${r.slots}/${r.cap}</span>`
            : `<span>${vnd(Math.round(r.rent / r.size))}/m²</span>`}
        </div>
        <div class="tags">${r.amen.slice(0, 3).map(a => `<span class="tag">${esc(a)}</span>`).join("")}${r.amen.length > 3 ? `<span class="tag">+${r.amen.length - 3}</span>` : ""}</div>
      </div>
      <div class="listing-foot">
        <span style="display:flex;align-items:center;gap:7px;min-width:0">${avatar(o, "sm")} <b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(o.name.replace(/\(.*\)/, "").trim())}</b></span>
        <span class="muted" style="flex:none">✓ Còn · ${r.confirm === 0 ? "hôm nay" : r.confirm + "n"}</span>
      </div>
    </a>
    <div class="card-acts">
      <button type="button" class="act-icon ${cmp ? "cmp-on" : ""}" data-cmp="${r.id}" title="So sánh chỗ ở">⚖️</button>
      <button type="button" class="act-icon ${saved ? "saved" : ""}" data-save="${r.id}" title="${saved ? "Bỏ lưu" : "Lưu tin"}">${saved ? "❤️" : "🤍"}</button>
    </div>
  </article>`;
}

function personCard(p) {
  const r = (ME && ME.a) ? Match.compute(ME, p) : null;
  return `<a class="card person-card" href="#/ho-so/${p.id}" style="color:inherit;text-decoration:none">
    <div class="pc-top">${avatar(p)}<div><h3>${esc(p.name)}, ${p.age}</h3><div class="xs muted">${esc(p.job)} · ${p.role === "co-phong" ? "🏠 Có phòng sẵn" : "🔎 Tìm bạn đi thuê"}</div></div>${matchPill(p)}</div>
    <div class="tags">${badges(p)}</div>
    <p class="small muted" style="margin:0">${esc(p.bio)}</p>
    <div class="meta"><span>📍 ${esc(p.area)}</span><span>💰 ${Match.fmtBudget(p.budget)}</span><span>${stars(p.trust)}</span></div>
    ${r ? `<div style="display:grid;gap:6px;margin-top:2px">${Object.entries(r.dims).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([d, v]) => barRow(DIMS[d].label, v)).join("")}</div>` : ""}
  </a>`;
}

function bindCardActions(root = app) {
  $$("[data-save]", root).forEach(btn => { btn.onclick = e => { e.preventDefault(); e.stopPropagation(); toggleSave(btn.dataset.save, btn); }; });
  $$("[data-cmp]", root).forEach(btn => { btn.onclick = e => { e.preventDefault(); e.stopPropagation(); toggleCompare(btn.dataset.cmp, btn); }; });
}

/* =========================================================
   TÌM KIẾM AI TỰ NHIÊN & MODAL TÌM PHÒNG BẰNG ẢNH (CTRL+V)
   ========================================================= */
function applyAiQuery(raw) {
  const q = (raw || "").trim();
  const t = q.toLowerCase();
  const isShare = /ở ghép|ghép|share|bạn cùng/.test(t);
  let area = "", school = "", type = "", max = isShare ? 5000000 : 15000000, amen = [], gender = "", poster = "";
  const tags = [];

  for (const a of AREAS) {
    const shortA = a.replace(" (gần KTX)", "").toLowerCase();
    if (t.includes(shortA)) { area = a; tags.push("📍 " + a); break; }
  }
  if (!area && /làng đh|đhqg/.test(t)) { area = "Linh Trung"; tags.push("📍 Linh Trung"); }
  if (!area && /võ văn ngân/.test(t)) { area = "Bình Thọ"; tags.push("📍 Bình Thọ"); }
  if (!area && /khu cnc|công nghệ cao/.test(t)) { area = "Tăng Nhơn Phú"; tags.push("📍 Tăng Nhơn Phú"); }

  if (/quốc tế|\biu\b/.test(t)) { school = "ĐH Quốc tế"; tags.push("🎓 ĐH Quốc tế"); }
  else if (/ngân hàng|\bhub\b/.test(t)) { school = "ĐH Ngân hàng"; tags.push("🎓 ĐH Ngân hàng"); }
  else if (/spkt|sư phạm kỹ thuật/.test(t)) { school = "ĐH Sư phạm Kỹ thuật"; tags.push("🎓 ĐH SPKT"); }
  else if (/kinh tế.*luật|\buel\b/.test(t)) { school = "ĐH Kinh tế – Luật"; tags.push("🎓 UEL"); }
  else if (/bách khoa|\bbk\b/.test(t)) { school = "ĐH Bách Khoa CS2"; tags.push("🎓 Bách Khoa"); }
  else if (/cntt|\buit\b/.test(t)) { school = "ĐH CNTT (UIT)"; tags.push("🎓 UIT"); }
  else if (/ktx/.test(t)) { school = "KTX Khu B ĐHQG"; tags.push("🎓 KTX Khu B"); }
  else if (/khu cnc|công nghệ cao/.test(t)) { school = "Khu Công nghệ cao"; tags.push("🎓 Khu CNC"); }

  if (/nhà.*mặt bằng/.test(t)) { /* giữ tất cả loại */ }
  else if (/studio|căn hộ|chdv/.test(t)) { type = "can-ho"; tags.push("🏢 Căn hộ"); }
  else if (/nhà nguyên căn|nhà phố/.test(t)) { type = "nha-nguyen-can"; tags.push("🏡 Nhà nguyên căn"); }
  else if (/mặt bằng|cafe|shop|văn phòng/.test(t)) { type = "mat-bang"; tags.push("🏪 Mặt bằng"); }
  else if (/phòng trọ|gác gỗ|gác lửng/.test(t)) { type = "phong-tro"; tags.push("🛏️ Phòng trọ"); }

  if (/chính chủ/.test(t)) { poster = "chu-tro"; tags.push("🏠 Chính chủ"); }
  else if (/quản lý/.test(t)) { poster = "quan-ly"; tags.push("🏢 Quản lý"); }
  else if (/môi giới/.test(t)) { poster = "moi-gioi"; tags.push("💼 Môi giới"); }

  if (/máy lạnh/.test(t)) { amen.push("Máy lạnh"); tags.push("❄️ Máy lạnh"); }
  if (/ban công/.test(t)) { amen.push("Ban công"); tags.push("🌤️ Ban công"); }
  if (/gác/.test(t)) { amen.push("Gác lửng"); tags.push("🪜 Gác lửng"); }
  if (/mèo|chó|thú cưng/.test(t)) { amen.push("Cho nuôi thú cưng"); tags.push("🐾 Thú cưng"); }

  const pm = t.match(/(\d+(?:[.,]\d+)?)\s*(tr|triệu)/);
  if (pm) { max = Math.round(parseFloat(pm[1].replace(",", ".")) * 1e6); tags.push("💰 ≤ " + tr(max)); }
  if (/nữ/.test(t)) { gender = "nu"; tags.push("👩 Nữ"); }
  else if (/nam/.test(t)) { gender = "nam"; tags.push("👨 Nam"); }

  if (isShare) {
    resetSF();
    Object.assign(SF, { tab: "rooms", q: tags.length ? "" : q, area, school, max: Math.min(5000000, Math.max(1200000, max)), gender });
    toast(tags.length ? `✨ AI đã lọc Ở ghép: ${tags.join(" · ")}` : `🔎 Đang tìm ở ghép: “${esc(q)}”`);
    location.hash = "#/o-ghep";
  } else {
    resetRF();
    Object.assign(RF, { q: tags.length ? "" : q, area, school, type, poster, amen, max: Math.min(15000000, Math.max(2000000, max)) });
    toast(tags.length ? `✨ AI đã lọc Cho thuê: ${tags.join(" · ")}` : `🔎 Đang tìm: “${esc(q)}”`);
    location.hash = "#/cho-thue";
  }
}

function openImageSearchModal() {
  const samples = [
    { label: "Gác gỗ sáng thoáng", src: "assets/images/room-loft-1.jpg", hint: "loft" },
    { label: "Studio gỗ sồi hiện đại", src: "assets/images/apt-studio-5.jpg", hint: "studio" },
    { label: "Nhà rộng / Ban công", src: "assets/images/house-full-6.jpg", hint: "house" },
  ];
  let previewSrc = "";
  let styleHint = "loft";
  let fArea = "";
  let fMax = 15000000;

  const scoreRoom = (r, hint) => {
    let sc = 78;
    if (hint === "loft" && (r.type === "phong-tro" || (r.amen || []).includes("Gác lửng"))) sc += 16;
    if (hint === "studio" && r.type === "can-ho") sc += 17;
    if (hint === "house" && (r.type === "nha-nguyen-can" || (r.amen || []).includes("Ban công"))) sc += 15;
    if (r.video) sc += 2;
    if (r.field) sc += 1;
    return Math.min(97, sc - ((r.id.charCodeAt(r.id.length - 1) || 0) % 5));
  };

  modal(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px">
      <div>
        <span class="eyebrow" style="margin-bottom:4px">✨ AI Visual Match</span>
        <h2 style="font-size:1.3rem;margin:0">📷 Tìm phòng tương tự bằng hình ảnh</h2>
      </div>
      <button type="button" class="btn btn-ghost btn-xs" data-close>✕ Đóng</button>
    </div>
    <p class="small muted" style="margin-bottom:12px">Tải ảnh phòng bạn thích, kéo thả vào khung hoặc bấm <b>Ctrl + V</b> để dán ảnh trực tiếp từ clipboard.</p>

    <div class="img-dropzone" id="imgDz">
      <div id="imgDzEmpty">
        <div style="font-size:2rem;margin-bottom:4px">🖼️</div>
        <b>Kéo thả ảnh vào đây, bấm để chọn file, hoặc nhấn <kbd style="padding:2px 6px;border-radius:6px;background:#fff;border:1px solid var(--line)">Ctrl + V</kbd></b>
        <div class="xs muted" style="margin-top:4px">Hỗ trợ JPG, PNG, WEBP · Xử lý ngay trên trình duyệt, không lưu ảnh cá nhân</div>
      </div>
      <div id="imgDzPrev" hidden></div>
      <input type="file" id="imgDzFile" accept="image/*" hidden />
    </div>

    <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin:12px 0">
      <span class="xs muted" style="font-weight:700">Thử nhanh ảnh mẫu:</span>
      ${samples.map((s, i) => `<button type="button" class="chip" data-isamp="${i}">📷 ${esc(s.label)}</button>`).join("")}
    </div>

    <div class="form-grid" style="margin-bottom:12px">
      <div class="field" style="margin:0">
        <label>Lọc thêm khu vực (tùy chọn)</label>
        <select class="input" id="isArea">
          <option value="">Tất cả TP. Thủ Đức</option>
          ${AREAS.map(a => `<option value="${esc(a)}">${esc(formatArea(a))}</option>`).join("")}
        </select>
      </div>
      <div class="field" style="margin:0">
        <label>Giá tối đa / tháng</label>
        <select class="input" id="isMax">
          <option value="15000000">Mọi mức giá</option>
          <option value="3000000">≤ 3 triệu</option>
          <option value="4500000">≤ 4,5 triệu</option>
          <option value="6500000">≤ 6,5 triệu</option>
          <option value="10000000">≤ 10 triệu</option>
        </select>
      </div>
    </div>

    <div id="isResults"></div>
  `, true);

  const renderRes = () => {
    const box = $("#isResults");
    if (!box) return;
    if (!previewSrc) {
      box.innerHTML = `<div class="xs muted center" style="padding:10px;background:var(--blue-50);border-radius:12px">Chọn hoặc dán 1 tấm ảnh nội thất để HOMIE AI gợi ý các phòng thật gần giống nhất.</div>`;
      return;
    }
    const matched = getPublicListings()
      .filter(r => (!fArea || r.area === fArea) && listingPrice(r).val <= fMax)
      .map(r => ({ r, sc: scoreRoom(r, styleHint) }))
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 4);
    if (!matched.length) {
      box.innerHTML = `<div class="empty" style="padding:18px"><p class="small muted">Không có phòng nào khớp mức giá/khu vực đã chọn. Thử nới bộ lọc nhé!</p></div>`;
      return;
    }
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 10px">
        <b class="small">🎯 Tìm thấy ${matched.length} phòng thật có phong cách tương đồng</b>
        <span class="badge b-room">100% ảnh thật QC3</span>
      </div>
      <div class="grid g2" style="gap:10px">
        ${matched.map(({ r, sc }) => {
          const pr = listingPrice(r);
          return `<a href="#/phong/${r.id}" data-close class="card" style="display:flex;gap:10px;padding:9px;color:inherit;text-decoration:none;align-items:center;box-shadow:none">
            <div style="position:relative;width:88px;height:70px;border-radius:11px;overflow:hidden;flex:none"><img src="${esc(r.img)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></div>
            <div style="min-width:0;flex:1">
              <span class="badge b-verified" style="font-size:.66rem;padding:2px 7px">${sc}% khớp phong cách</span>
              <b class="small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px">${esc(r.title)}</b>
              <div class="xs" style="color:var(--blue-700);font-weight:800">${vnd(pr.val)}${pr.unit}</div>
              <div class="xs muted">📍 ${esc(formatArea(r.area))} · ${r.size}m²</div>
            </div>
          </a>`;
        }).join("")}
      </div>`;
  };

  const setPreview = (src, label, hint = "loft") => {
    previewSrc = src; styleHint = hint;
    const emp = $("#imgDzEmpty"), prev = $("#imgDzPrev");
    if (emp) emp.hidden = true;
    if (prev) {
      prev.hidden = false;
      prev.innerHTML = `<div class="img-dz-preview"><img src="${esc(src)}" alt="Ảnh tìm kiếm"></div><div class="xs muted" style="margin-top:6px"><b>✓ Đang so khớp:</b> ${esc(label)} · (Bấm để đổi ảnh khác)</div>`;
    }
    renderRes();
  };

  const readFile = file => {
    if (!file || !file.type.startsWith("image/")) return toast("Vui lòng chọn đúng tệp hình ảnh (JPG/PNG/WEBP).");
    const rd = new FileReader();
    const nm = (file.name || "Ảnh clipboard").toLowerCase();
    const hint = /studio|apt|can/.test(nm) ? "studio" : /house|nha/.test(nm) ? "house" : "loft";
    rd.onload = ev => setPreview(ev.target.result, file.name || "Ảnh dán từ Ctrl+V", hint);
    rd.readAsDataURL(file);
  };

  const dz = $("#imgDz"), inp = $("#imgDzFile");
  dz.onclick = () => inp.click();
  inp.onchange = e => readFile(e.target.files?.[0]);
  dz.ondragover = e => { e.preventDefault(); dz.classList.add("over"); };
  dz.ondragleave = () => dz.classList.remove("over");
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove("over"); readFile(e.dataTransfer?.files?.[0]); };
  $$("[data-isamp]").forEach(b => b.onclick = () => {
    const s = samples[+b.dataset.isamp];
    $$("[data-isamp]").forEach(x => x.classList.toggle("on", x === b));
    setPreview(s.src, s.label, s.hint);
  });
  $("#isArea").onchange = e => { fArea = e.target.value; renderRes(); };
  $("#isMax").onchange = e => { fMax = +e.target.value; renderRes(); };

  const onPaste = e => {
    const items = e.clipboardData?.items || [];
    for (const it of items) {
      if (it.type && it.type.startsWith("image/")) {
        e.preventDefault();
        readFile(it.getAsFile());
        toast("📋 Đã nhận ảnh từ Ctrl + V!");
        return;
      }
    }
  };
  document.addEventListener("paste", onPaste);
  modalCleanup = () => document.removeEventListener("paste", onPaste);
  renderRes();
}

/* =========================================================
   1. TRANG CHỦ EDITORIAL – STACKED ROUNDED SHEET (44px)
   ========================================================= */
let heroDemoId = "p9";
let sfFilter = "all";
let sfRoomIdx = 0;
let sfPhotoIdx = 0;
let homeExpand = ""; // "", "adv", "uni"
let homeShareTab = "rooms"; // "rooms", "people"

function pageHome() {
  const rentals = getRentalListings();
  const shares = getShareListings();
  const allPublic = getPublicListings();
  const profiles = getProfiles().filter(p => p.status !== "locked");
  const feedbacks = getFeedbacks();
  const activeServices = getServices().filter(s => s.status === "active");
  const avgFb = feedbacks.length ? (feedbacks.reduce((s, f) => s + Number(f.stars || 5), 0) / feedbacks.length).toFixed(1) : "5.0";

  const topAreas = [
    { area: "Linh Xuân", sub: "UEL · ĐH Quốc tế", img: "assets/images/room-loft-1.jpg" },
    { area: "Linh Trung", sub: "Làng ĐH · UIT · BK", img: "assets/images/room-balcony-2.jpg" },
    { area: "Bình Thọ", sub: "Võ Văn Ngân · SPKT", img: "assets/images/room-clean-4.jpg" },
    { area: "Hiệp Phú", sub: "Vincom · Metro · CNC", img: "assets/images/apt-studio-5.jpg" },
  ];
  const areaCount = a => allPublic.filter(r => r.area === a).length;
  const areaAvg = a => (AREA_PRICE_INDEX.find(x => x.area === a)?.avg || 2.2).toLocaleString("vi-VN");

  const fb0 = feedbacks[0], fb1 = feedbacks[1], fb2 = feedbacks[2];

  const heroSlides = [
    { src: IMG_HERO, label: "Toàn cảnh TP. Thủ Đức · Cụm ĐH" },
    { src: "assets/images/apt-studio-5.jpg", label: "Căn hộ Studio gỗ sồi · Linh Xuân" },
    { src: "assets/images/room-loft-1.jpg", label: "Phòng gác gỗ sáng thoáng · QC3" },
    { src: "assets/images/house-full-6.jpg", label: "Nhà nguyên căn giếng trời · SHTP" },
  ];

  app.innerHTML = `
  <!-- BAND 1: HERO 100VH ẢNH ĐỘNG KEN BURNS (ĐỨNG YÊN KHI SHEET TRƯỢT LÊN) -->
  <section class="hero-ed" id="heroEd">
    <div class="hero-slides" aria-hidden="true">
      ${heroSlides.map((s, i) => `
        <div class="hero-slide ${i === 0 ? "on" : ""}" data-kb="${i}">
          <img src="${esc(s.src)}" alt="${esc(s.label)}" ${i === 0 ? "" : 'loading="lazy"'} />
        </div>`).join("")}
    </div>
    <div class="hero-atmo" aria-hidden="true">
      <div class="hero-orb o1"></div>
      <div class="hero-orb o2"></div>
      <div class="hero-shimmer"></div>
    </div>
    <div class="hero-ed-scrim"></div>

    <div class="hero-ed-center">
      <div class="hero-ed-eyebrow">Người thật · Phòng thật · Hợp tính từ gốc</div>
      <h1 class="hero-wordmark">HOMIE</h1>
      <p class="hero-ed-sub">Tách biệt rõ <b>Cho thuê chỗ ở minh bạch</b> từ chủ trọ xác thực và <b>Tìm bạn ở ghép hợp lối sống</b> qua Chỉ số Hợp Nhà 2 chiều.</p>
      <div class="hero-ed-pills">
        <span>✓ 0 ảnh CCCD lưu trữ</span>
        <span>✓ 5 chốt kiểm duyệt QC</span>
        <span>✓ Tìm phòng ở giữa 2+ người</span>
      </div>
    </div>

    <div class="hero-dock-wrap">
      <div class="hero-slide-bar">
        <span id="hsLabel">📍 ${esc(heroSlides[0].label)}</span>
        <div class="hs-dots" id="hsDots">
          ${heroSlides.map((s, i) => `<button type="button" class="hs-dot ${i === 0 ? "on" : ""}" data-hsi="${i}" aria-label="${esc(s.label)}"></button>`).join("")}
        </div>
        <button type="button" class="hs-toggle" id="hsPlayBtn" title="Tạm dừng / tiếp tục ảnh động">⏸</button>
      </div>
      <div class="hero-dock">
        <div class="hd-brand">
          <b>Phòng trọ & Ở ghép</b>
          <small>Cụm ĐH TP. Thủ Đức</small>
        </div>
        <div class="hd-stats">
          <div class="hd-stat"><b>${allPublic.length}+</b><small>tin đã duyệt QC3</small></div>
          <div class="hd-stat"><b>${profiles.length}+</b><small>hồ sơ ở ghép thật</small></div>
          <div class="hd-stat"><b>${avgFb}★</b><small>${feedbacks.length} đánh giá thực</small></div>
          <div class="hd-stat"><b>≤ 2h</b><small>xử lý sự cố khẩn</small></div>
        </div>
        <div class="hd-ctas">
          <button type="button" class="btn-dock-white" id="heroScrollBtn">Tìm phòng ngay ↓</button>
          <a class="btn-dock-glass" href="#/ky-gui">Ký gửi nhà ↗</a>
        </div>
      </div>
    </div>
  </section>

  <!-- BAND 2 (SHEET TỐI): KHÁM PHÁ · TÌM KIẾM AI · 3 PILL · CAROUSEL 3 KHUNG ẢNH -->
  <section class="sheet sheet-dark" id="tim-phong" style="z-index:2">
    <div class="container">
      <div class="ed-area-grid">
        ${topAreas.map(x => `
          <a href="#/cho-thue" class="ed-area-card" data-qarea="${esc(x.area)}">
            <img src="${esc(x.img)}" alt="${esc(x.area)}" loading="lazy" />
            <div>
              <b>${esc(formatArea(x.area))}</b>
              <small>${areaCount(x.area)} tin · TB ${areaAvg(x.area)} tr · ${esc(x.sub)}</small>
            </div>
            <span class="ed-area-arr">↗</span>
          </a>`).join("")}
      </div>

      <p class="center small ed-sub" style="max-width:600px;margin:0 auto">
        Nguồn phòng được cập nhật & xác thực <b>QC3</b> bởi đội ngũ HOMIE. Minh bạch giá thuê, chi phí cố định và đặt lịch xem trực tuyến.
      </p>

      <!-- Thanh tìm kiếm AI + Tìm bằng ảnh -->
      <div class="ai-search-shell">
        <form class="ai-search-bar" id="edAiForm">
          <span style="font-size:1.1rem">✨</span>
          <input id="edAiIn" placeholder="Tìm kiếm bằng AI (VD: Studio gần ĐH Quốc tế dưới 6 triệu, ở ghép nữ ≤ 2,5tr…)" autocomplete="off" />
          <button type="submit" class="btn-ai-go">Tìm kiếm AI</button>
          <button type="button" class="btn-img-go" id="edImgSearchBtn">📷 Tìm bằng ảnh</button>
        </form>
        <div class="ai-kw-row">
          <span>↗ Top từ khóa:</span>
          ${TOP_KEYWORDS.map(kw => `<button type="button" class="ai-kw" data-aikw="${esc(kw)}">${esc(kw)}</button>`).join("")}
        </div>
      </div>

      <!-- Dock 3 pill chức năng nổi bật -->
      <div class="shortcut-dock">
        <button type="button" class="sc-pill p-adv ${homeExpand === "adv" ? "on" : ""}" id="btnTogAdv">🎛️ Bộ lọc nâng cao</button>
        <button type="button" class="sc-pill p-uni ${homeExpand === "uni" ? "on" : ""}" id="btnTogUni">🎓 Tìm theo trường Đại học</button>
        <button type="button" class="sc-pill p-map" id="btnOpenMid">🎯 Tìm theo vị trí & bán kính</button>
      </div>
      <div id="edExpandWrap"></div>

      <!-- 3-Frame Spotlight Carousel: 3 ảnh của CÙNG 1 phòng -->
      <div id="sfCarousel"></div>

      <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:26px">
        <a class="btn-dock-white" href="#/cho-thue">Xem tất cả ${rentals.length} phòng cho thuê →</a>
        <a class="btn-dock-glass" href="#/o-ghep">Khám phá ${shares.length} phòng ở ghép →</a>
      </div>
    </div>
  </section>

  <!-- BAND 3 (SHEET SÁNG): VỀ CHÚNG TÔI / VÌ SAO CHỌN HOMIE -->
  <section class="sheet sheet-light" id="ve-chung-toi" style="z-index:3">
    <div class="container">
      <div class="ed-split-head">
        <div>
          <div class="ed-tag-light"><i>HOMIE</i> VỀ CHÚNG TÔI</div>
          <h2 class="ed-h2" style="margin:0">Vì sao bạn nên<br><span class="hl">lựa chọn HOMIE?</span></h2>
        </div>
        <p class="small muted" style="margin:0">
          Ra đời tại cụm ĐH TP. Thủ Đức, HOMIE giải quyết trọn vẹn hai nỗi lo lớn nhất khi đi thuê nhà: <b>tin đăng mập mờ – rủi ro mất cọc</b> và <b>ở ghép lệch nhịp lối sống</b>. Tất cả tin đều tách rõ chuyên mục và minh bạch chi phí từ ngày đầu.
        </p>
      </div>

      <div class="ed-about-grid">
        <div class="ed-about-photo">
          <img src="${esc(IMG_CTA)}" alt="Sinh viên sống vui vẻ cùng nhau tại HOMIE" loading="lazy" />
          <span class="ed-about-cap">🏡 Không gian thật · Kết nối an toàn tại TP. Thủ Đức</span>
        </div>
        <div style="display:grid;gap:12px">
          <div class="ed-kpi-dark">
            <div class="big">${allPublic.length + profiles.length}+</div>
            <div>
              <div class="small" style="font-weight:700;color:#fff">Tin xác thực QC3 & hồ sơ lối sống đang hoạt động</div>
              <div class="xs" style="color:rgba(214,234,255,.78)">${rentals.length} tin cho thuê · ${shares.length} phòng ở ghép · ${profiles.length} bạn tìm ghép</div>
              <div class="av-stack">
                <i style="background:#0f8bea">MA</i>
                <i style="background:#14a56b">NH</i>
                <i style="background:#f59e0b">MD</i>
                <i style="background:#7c3aed">CH</i>
                <i style="background:#0868b8">+${profiles.length}</i>
              </div>
            </div>
          </div>

          <div class="ed-val-card">
            <div class="ed-val-thumb"><img src="assets/images/room-loft-1.jpg" alt="Xác thực 3 lớp" loading="lazy" /></div>
            <div>
              <h3 style="margin:0 0 2px;font-size:.96rem"><span class="ed-val-num">01</span> Xác thực 3 lớp · 0 lưu CCCD</h3>
              <p class="xs muted" style="margin:0">OTP + phỏng vấn video 10–15’ đối chiếu trực tiếp (tuyệt đối không lưu ảnh CCCD) + video phòng QC3.</p>
            </div>
          </div>

          <div class="ed-val-card">
            <div class="ed-val-thumb"><img src="assets/images/apt-2br-3.jpg" alt="Hợp tính 2 chiều" loading="lazy" /></div>
            <div>
              <h3 style="margin:0 0 2px;font-size:.96rem"><span class="ed-val-num">02</span> Hợp tính 2 chiều từ gốc</h3>
              <p class="xs muted" style="margin:0">Đo Chỉ số Hợp Nhà trên 8 trục lối sống (trọng số x3) & tự động chặn điểm loại ≤35% nếu xung đột.</p>
            </div>
          </div>

          <div class="ed-val-card">
            <div class="ed-val-thumb"><img src="assets/images/room-clean-4.jpg" alt="Đồng hành sau dọn vào" loading="lazy" /></div>
            <div>
              <h3 style="margin:0 0 2px;font-size:.96rem"><span class="ed-val-num">03</span> Đồng hành sau dọn vào</h3>
              <p class="xs muted" style="margin:0">Chat ẩn SĐT + radar cảnh báo cọc, Thỏa thuận sống chung tự sinh, đánh giá D+7/D+30, khẩn ≤2h.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- BAND 4 (SHEET TỐI): KÝ GỬI & CHO THUÊ CÙNG HOMIE -->
  <section class="sheet sheet-dark" style="z-index:4">
    <div class="container ed-consign-grid">
      <div>
        <span class="ed-tag-dark">🏠 Dành cho Chủ trọ · Quản lý · Môi giới</span>
        <h2 class="ed-h2">Ký gửi phòng & nhà<br>cùng <span class="hl-y">HOMIE QC3</span></h2>
        <p class="small ed-sub">Gửi thông tin trong 60 giây — đội ngũ hỗ trợ quay video xác minh thực tế, gắn nhãn minh bạch (<b>Chính chủ / Quản lý / Môi giới</b>) và kết nối khách thuê chất lượng gần cụm ĐH.</p>
        <div class="grid g2" style="gap:12px;margin:20px 0 24px">
          <div class="ed-dark-kpi"><b>${CONSIGN_CASES.length}/${CONSIGN_CASES.length}</b><span>Dự án tiêu biểu lấp đầy 100% trong 4–7 ngày</span></div>
          <div class="ed-dark-kpi"><b>0đ</b><span>Phí khởi tạo tin & gắn nhãn xác thực cơ bản</span></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn-dock-white" href="#/ky-gui">Ký gửi phòng ngay ↗</a>
          <a class="btn-dock-glass" href="#/dang-tin/cho-thue">➕ Tự đăng tin Cho thuê</a>
        </div>
      </div>
      <div class="ed-consign-photo">
        <img src="assets/images/apt-studio-5.jpg" alt="Căn hộ Studio ký gửi tại HOMIE" loading="lazy" />
        <span class="ed-about-cap">✓ Hỗ trợ quay video thực địa · Lọc khách thuê xác thực</span>
      </div>
    </div>
  </section>

  <!-- BAND 5 (SHEET SÁNG): CỘNG ĐỒNG Ở GHÉP (TÁCH BIỆT VỚI CHO THUÊ) -->
  <section class="sheet sheet-light" style="z-index:5">
    <div class="container">
      <div class="toolbar" style="margin-bottom:20px">
        <div>
          <div class="ed-tag-light"><i>MATCHING</i> CỘNG ĐỒNG Ở GHÉP (TÁCH RIÊNG TIN CHỦ TRỌ)</div>
          <h2 class="ed-h2" style="margin:0">Chia đôi tiền trọ, <span class="hl">hợp gu lối sống</span></h2>
          <p class="small muted" style="margin:4px 0 0">Làm bài test 11 câu miễn phí (không bắt buộc đăng nhập) để xem vòng % Hợp Nhà 2 chiều.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-primary btn-sm" href="#/hop-nha">✨ Đo % Hợp Nhà (2 phút)</a>
          <a class="btn btn-ghost btn-sm" href="#/o-ghep">Mở mục Ở ghép →</a>
        </div>
      </div>

      <!-- Cầu nối Matching 2 chiều tương tác -->
      <div id="mbBridgeBox"></div>

      <div class="toolbar" style="margin-bottom:14px">
        <div class="tabs">
          <button type="button" class="${homeShareTab === "rooms" ? "on" : ""}" data-hstab="rooms">🏠 Phòng đang tìm bạn ghép (${shares.length})</button>
          <button type="button" class="${homeShareTab === "people" ? "on" : ""}" data-hstab="people">👥 Bạn tìm phòng thuê chung (${profiles.length})</button>
        </div>
        <a href="#/dang-tin/o-ghep" class="btn btn-yellow btn-xs">➕ Đăng tin tìm bạn ghép</a>
      </div>
      <div id="homeShareGrid"></div>
    </div>
  </section>

  <!-- BAND 6 (SHEET TỐI): DỊCH VỤ HỖ TRỢ DỌN NHÀ ≥3,5★ -->
  <section class="sheet sheet-dark" style="z-index:6">
    <div class="container">
      <div class="toolbar" style="margin-bottom:24px">
        <div>
          <span class="ed-tag-dark">🛠️ Hệ sinh thái dọn nhà · Tự ẩn &lt;3,5★</span>
          <h2 class="ed-h2" style="margin:0">Dịch vụ hỗ trợ <span class="hl-y">niêm yết giá chuẩn</span></h2>
          <p class="small ed-sub" style="margin:4px 0 0">${activeServices.length} đối tác đang hoạt động đạt chuẩn ≥3,5★ · Báo giá trước khi làm.</p>
        </div>
        <a class="btn-dock-glass" href="#/dich-vu">Xem & Đặt lịch →</a>
      </div>
      <div class="grid g4">
        ${Object.entries(SERVICE_CATS).map(([, v]) => `
          <a href="#/dich-vu" class="ed-sv-card">
            <div class="ed-sv-img"><img src="${esc(v.img)}" alt="${esc(v.label)}" loading="lazy" /></div>
            <div style="padding:15px 16px;display:grid;gap:5px">
              <span class="xs" style="color:var(--yellow-400);font-weight:700">${v.icon} Đối tác xác minh</span>
              <h3 style="margin:0;font-size:1.02rem">${esc(v.label)}</h3>
              <p class="xs ed-sub" style="margin:0">${esc(v.sub)}</p>
            </div>
          </a>`).join("")}
      </div>
    </div>
  </section>

  <!-- BAND 7 (SHEET SÁNG): ĐÁNH GIÁ CỘNG ĐỒNG (FEEDBACK) BENTO -->
  <section class="sheet sheet-light" style="z-index:7">
    <div class="container">
      <div class="toolbar" style="margin-bottom:24px">
        <div>
          <div class="ed-tag-light"><i>${avgFb} ★</i> ĐÁNH GIÁ CỘNG ĐỒNG</div>
          <h2 class="ed-h2" style="margin:0">Người thật nói gì <span class="hl">về HOMIE?</span></h2>
          <p class="small muted" style="margin:4px 0 0">Tổng hợp <b>${feedbacks.length}</b> đánh giá xác thực từ sinh viên, người đi làm & chủ trọ TP. Thủ Đức.</p>
        </div>
        <a class="btn btn-primary btn-sm" href="#/feedback">Xem tất cả & Gửi feedback →</a>
      </div>

      <div class="fb-bento">
        ${fb0 ? `
        <div class="fb-hero-card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
              <span class="badge" style="background:rgba(255,201,40,.18);color:var(--yellow-400)">${esc(fb0.mood)} · ${"★".repeat(Math.round(fb0.stars))}</span>
              <span class="xs" style="opacity:.78">${esc(fb0.date)} · ${esc(fb0.tag)}</span>
            </div>
            <blockquote>“${esc(fb0.text)}”</blockquote>
            ${fb0.img ? `<div class="fb-img-strip"><img src="${esc(fb0.img)}" alt="Ảnh thực tế từ đánh giá" loading="lazy" /></div>` : ""}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <div style="display:flex;align-items:center;gap:10px">
              <div class="avatar sm" style="background:var(--blue-600)">${esc(initials(fb0.author))}</div>
              <div><b>${esc(fb0.author)}</b><div class="xs" style="opacity:.78">${esc(fb0.role)}</div></div>
            </div>
            ${fb0.roomId ? `<a href="#/phong/${fb0.roomId}" class="btn-dock-glass" style="padding:6px 12px;font-size:.74rem">Xem phòng ↗</a>` : ""}
          </div>
        </div>` : ""}

        <div style="display:grid;gap:16px">
          ${[fb1, fb2].filter(Boolean).map(fb => `
            <div class="fb-mini">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
                <span class="mood-pill">${esc(fb.mood)}</span>
                <span class="stars small">${"★".repeat(Math.round(fb.stars))}</span>
              </div>
              <p class="small" style="margin:0;color:var(--ink)">“${esc(fb.text)}”</p>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:6px;border-top:1px solid var(--line)">
                <div style="display:flex;align-items:center;gap:8px">
                  <div class="avatar sm" style="background:var(--navy-800)">${esc(initials(fb.author))}</div>
                  <div><b class="xs" style="display:block">${esc(fb.author)}</b><span class="xs muted">${esc(fb.role)}</span></div>
                </div>
                <span class="tag" style="font-size:.69rem">${esc(fb.tag)}</span>
              </div>
            </div>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <!-- BAND 8 (SHEET TỐI): CẨM NANG & KINH NGHIỆM -->
  <section class="sheet sheet-dark" style="z-index:8">
    <div class="container">
      <div class="toolbar" style="margin-bottom:24px">
        <div>
          <span class="ed-tag-dark">📚 Cẩm nang thuê trọ an toàn</span>
          <h2 class="ed-h2" style="margin:0">Đọc nhanh trước khi <span class="hl-y">đặt cọc</span></h2>
        </div>
        <a class="btn-dock-glass" href="#/cam-nang">Xem đủ ${BLOG_POSTS.length} bài →</a>
      </div>

      <div class="ed-blog-grid">
        <a href="#/cam-nang" class="ed-blog-feat" data-open-blog="${BLOG_POSTS[0].id}">
          <img src="${esc(BLOG_POSTS[0].img)}" alt="${esc(BLOG_POSTS[0].title)}" loading="lazy" />
          <div>
            <span class="badge" style="background:var(--yellow-500);color:var(--navy-950);margin-bottom:8px">${esc(BLOG_POSTS[0].tag)} · ${esc(BLOG_POSTS[0].readTime)}</span>
            <h3 style="font-size:1.35rem;margin-bottom:6px">${esc(BLOG_POSTS[0].title)}</h3>
            <p class="small ed-sub" style="margin:0">${esc(BLOG_POSTS[0].excerpt)}</p>
          </div>
        </a>
        <div style="display:grid;gap:14px">
          ${BLOG_POSTS.slice(1, 4).map(b => `
            <a href="#/cam-nang" class="ed-blog-mini" data-open-blog="${b.id}">
              <div class="ed-blog-mini-img"><img src="${esc(b.img)}" alt="${esc(b.title)}" loading="lazy" /></div>
              <div>
                <div class="xs" style="color:var(--yellow-400);font-weight:700;margin-bottom:3px">${esc(b.tag)} · ${esc(b.readTime)}</div>
                <b class="small" style="display:block;line-height:1.35">${esc(b.title)}</b>
              </div>
            </a>`).join("")}
        </div>
      </div>
    </div>
  </section>

  <!-- BAND 9 (SHEET SÁNG): TƯ VẤN MIỄN PHÍ 24/7 -->
  <section class="sheet sheet-light" style="z-index:9">
    <div class="container ed-contact-grid">
      <div>
        <div class="ed-tag-light"><i>24/7</i> HỖ TRỢ TÌM PHÒNG</div>
        <h2 class="ed-h2">Cần tìm phòng gấp?<br><span class="hl">Để HOMIE tư vấn miễn phí</span></h2>
        <p class="small muted">Gửi nhu cầu ngân sách, trường học hoặc yêu cầu ký gửi — chuyên viên HOMIE phản hồi nhanh, lọc sẵn danh sách phòng thật khớp tiêu chí và hỗ trợ đặt lịch xem an toàn.</p>
        <div style="display:grid;gap:10px;margin:18px 0">
          <div class="ed-val-card" style="padding:12px 16px"><span style="font-size:1.4rem">📞</span><div><div class="xs muted">Hotline hỗ trợ (8h–22h)</div><b>1900 6868 · Miễn phí tư vấn</b></div></div>
          <div class="ed-val-card" style="padding:12px 16px"><span style="font-size:1.4rem">✉️</span><div><div class="xs muted">Email & xử lý khẩn ≤2h</div><b>hotro@homie.vn</b></div></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-ghost btn-sm" id="footMidBtn">🎯 Tìm phòng ở giữa (2+ người)</button>
          <button type="button" class="btn btn-ghost btn-sm" id="footImgBtn">📷 Tìm phòng bằng ảnh</button>
        </div>
      </div>

      <form class="ed-contact-form" id="homeContactForm">
        <h3 style="color:#fff;margin-bottom:4px">📨 Gửi yêu cầu tư vấn nhanh</h3>
        <p class="xs" style="color:rgba(214,234,255,.8);margin-bottom:14px">Yêu cầu được lưu trực tiếp vào hệ thống Hỗ trợ & Trung tâm quản trị HOMIE.</p>
        <div class="form-grid">
          <div class="field"><label>Họ tên của bạn *</label><input class="input" id="hcName" value="${esc(ME?.name?.replace(/\(.*\)/, "").trim() || "")}" placeholder="VD: Minh Anh" required></div>
          <div class="field"><label>Số điện thoại *</label><input class="input" id="hcPhone" value="${esc(ME?.phone || "")}" placeholder="09xx xxx xxx" required></div>
        </div>
        <div class="form-grid">
          <div class="field"><label>Nhu cầu</label>
            <select class="input" id="hcNeed">
              <option value="Tìm phòng cho thuê">🔑 Tìm phòng / căn hộ cho thuê</option>
              <option value="Tìm bạn ở ghép">🤝 Tìm phòng / bạn ở ghép hợp tính</option>
              <option value="Ký gửi phòng cho thuê">🏠 Ký gửi phòng / nhà (Chủ trọ)</option>
              <option value="Tư vấn an toàn / khiếu nại">🛡️ Tư vấn an toàn & hợp đồng</option>
            </select>
          </div>
          <div class="field"><label>Khu vực ưu tiên</label>
            <select class="input" id="hcArea">${AREAS.map(a => `<option value="${esc(a)}">${esc(formatArea(a))}</option>`).join("")}</select>
          </div>
        </div>
        <div class="field"><label>Ghi chú (ngân sách, ngày dọn vào…)</label><textarea class="input" id="hcNote" rows="2" placeholder="VD: Cần studio dưới 5tr gần ĐH Quốc tế, dọn vào đầu tháng sau…"></textarea></div>
        <button type="submit" class="btn btn-yellow btn-block">Gửi yêu cầu tư vấn ngay →</button>
        <div id="hcDone" class="xs" style="margin-top:10px;color:var(--yellow-400);font-weight:700" hidden></div>
      </form>
    </div>
  </section>`;

  /* --- Render 3-Frame Spotlight Carousel --- */
  const renderCarousel = () => {
    const wrap = $("#sfCarousel");
    if (!wrap) return;
    let list = allPublic;
    if (sfFilter === "cho-thue") list = rentals;
    else if (sfFilter === "o-ghep") list = shares;
    else if (sfFilter === "chu-tro") list = rentals.filter(x => x.posterType === "chu-tro" || x.posterType === "quan-ly");
    if (!list.length) list = allPublic;
    if (sfRoomIdx >= list.length) sfRoomIdx = 0;

    const r = list[sfRoomIdx];
    const gal = (r.gallery && r.gallery.length >= 3) ? r.gallery : [r.img, "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"];
    sfPhotoIdx = ((sfPhotoIdx % gal.length) + gal.length) % gal.length;
    const leftIdx = (sfPhotoIdx + 1) % gal.length;
    const rightIdx = (sfPhotoIdx + 2) % gal.length;
    const pr = listingPrice(r);
    const poster = POSTER_TYPES[r.posterType] || POSTER_TYPES["chu-tro"];
    const pt = PROPERTY_TYPES[r.type] || PROPERTY_TYPES["phong-tro"];

    wrap.innerHTML = `
      <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:24px">
        ${[
          ["all", `✨ Tất cả (${allPublic.length})`],
          ["cho-thue", `🔑 Cho thuê (${rentals.length})`],
          ["o-ghep", `🤝 Ở ghép (${shares.length})`],
          ["chu-tro", `🏠 Chính chủ / Quản lý`],
        ].map(([k, lbl]) => `<button type="button" class="ai-kw ${sfFilter === k ? "active-sf" : ""}" style="${sfFilter === k ? "background:#fff;color:var(--navy-950);border-color:#fff;font-weight:800" : ""};padding:6px 13px;font-size:.77rem" data-sff="${k}">${lbl}</button>`).join("")}
      </div>

      <div class="sf-wrap">
        <div class="sf-stage">
          <button type="button" class="sf-side" id="sfLeft" aria-label="Xem ảnh kế tiếp">
            <img src="${esc(gal[leftIdx])}" alt="Ảnh ${leftIdx + 1} của ${esc(r.title)}" />
            <span class="sf-side-lbl">📷 Ảnh ${leftIdx + 1} / ${gal.length} · Bấm xem</span>
          </button>

          <div class="sf-center-wrap">
            <div class="sf-price-pill">
              <small>${r.mode === "o-ghep" ? "Giá ở ghép / người" : "Giá thuê mỗi tháng"}</small>
              <b>${vnd(pr.val)}</b>
            </div>
            <div class="sf-center">
              <img src="${esc(gal[sfPhotoIdx])}" alt="${esc(r.title)}" />
              <div class="sf-top-bar">
                <div class="sf-counter">
                  <button type="button" id="sfPrev" aria-label="Ảnh trước">‹</button>
                  <span>${sfPhotoIdx + 1} / ${gal.length}</span>
                  <button type="button" id="sfNext" aria-label="Ảnh sau">›</button>
                </div>
                <div style="display:flex;gap:6px">
                  <button type="button" class="act-icon ${isCompared(r.id) ? "cmp-on" : ""}" data-cmp="${r.id}" title="So sánh">⚖️</button>
                  <button type="button" class="act-icon ${isSaved(r.id) ? "saved" : ""}" data-save="${r.id}" title="Lưu tin">${isSaved(r.id) ? "❤️" : "🤍"}</button>
                </div>
              </div>
              <div class="sf-info">
                <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center">
                  <span class="badge ${poster.cls}">${poster.icon} ${poster.short}</span>
                  <span class="badge b-verified">${pt.label} · ${r.size}m²</span>
                  ${r.video ? '<span class="badge b-room">🎥 Video</span>' : ""}
                  ${r.field ? '<span class="badge b-field">📍 Thực địa</span>' : ""}
                </div>
                <h3>${esc(r.title)}</h3>
                <div class="xs muted">📍 ${esc(formatArea(r.area))} · 🎓 ${esc(r.near)} · ⚡ ${esc(r.fees?.elec || "3.500đ/kWh")}</div>
                <div class="sf-info-row">
                  <div class="tags">${r.amen.slice(0, 3).map(a => `<span class="tag" style="font-size:.69rem;padding:2px 8px">✓ ${esc(a)}</span>`).join("")}</div>
                  <a href="#/phong/${r.id}" class="btn btn-primary btn-xs" style="border-radius:99px;padding:7px 14px">Xem phòng ↗</a>
                </div>
              </div>
            </div>
          </div>

          <button type="button" class="sf-side" id="sfRight" aria-label="Xem ảnh thứ 3">
            <img src="${esc(gal[rightIdx])}" alt="Ảnh ${rightIdx + 1} của ${esc(r.title)}" />
            <span class="sf-side-lbl">📷 Ảnh ${rightIdx + 1} / ${gal.length} · Bấm xem</span>
          </button>
        </div>

        <div class="sf-strip-head">
          <span><b>${String(sfRoomIdx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}</b> · Chọn phòng để đổi 3 khung ảnh</span>
          <span class="xs" style="opacity:.78">Bấm ảnh 2 bên hoặc mũi tên ‹ › để xoay góc chụp</span>
        </div>
        <div class="sf-strip">
          ${list.map((it, idx) => {
            const ip = listingPrice(it);
            return `<button type="button" class="sf-tab ${idx === sfRoomIdx ? "on" : ""}" data-sfr="${idx}">
              <div class="sf-tab-thumb"><img src="${esc(it.img)}" alt="" loading="lazy" /></div>
              <div style="min-width:0">
                <b>${esc(it.title)}</b>
                <small>${tr(ip.val)}${it.mode === "o-ghep" ? "/ng" : "/th"} · ${esc(it.area.replace(" (gần KTX)", ""))}</small>
              </div>
            </button>`;
          }).join("")}
        </div>
      </div>`;

    bindCardActions(wrap);
    $$("[data-sff]", wrap).forEach(b => b.onclick = () => { sfFilter = b.dataset.sff; sfRoomIdx = 0; sfPhotoIdx = 0; renderCarousel(); });
    $$("[data-sfr]", wrap).forEach(b => b.onclick = () => { sfRoomIdx = +b.dataset.sfr; sfPhotoIdx = 0; renderCarousel(); });
    $("#sfPrev").onclick = () => { sfPhotoIdx--; renderCarousel(); };
    $("#sfNext").onclick = () => { sfPhotoIdx++; renderCarousel(); };
    $("#sfLeft").onclick = () => { sfPhotoIdx = leftIdx; renderCarousel(); };
    $("#sfRight").onclick = () => { sfPhotoIdx = rightIdx; renderCarousel(); };
  };

  /* --- Render inline expandable panels (Bộ lọc nâng cao / Trường ĐH) --- */
  const advDraft = { mode: "cho-thue", type: "", area: "", max: 15000000, video: false, ownerOnly: false, favOnly: false, amen: [] };
  let uniKw = "";
  const renderExpand = () => {
    const wrap = $("#edExpandWrap");
    if (!wrap) return;
    $("#btnTogAdv").classList.toggle("on", homeExpand === "adv");
    $("#btnTogUni").classList.toggle("on", homeExpand === "uni");
    if (!homeExpand) { wrap.innerHTML = ""; return; }

    if (homeExpand === "adv") {
      wrap.innerHTML = `<div class="ed-expand-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <h3 style="margin:0">🎛️ Bộ lọc nâng cao</h3>
          <label class="switch-row">
            <input type="checkbox" id="advMerged" ${useMergedAddr ? "checked" : ""}>
            <span>Hiển thị địa chỉ sau sáp nhập</span>
            <span class="merged-pill">MỚI</span>
          </label>
        </div>
        <div class="adv-grid">
          <div class="field" style="margin:0"><label>Chuyên mục</label>
            <select class="input" id="advMode">
              <option value="cho-thue" ${advDraft.mode === "cho-thue" ? "selected" : ""}>🔑 Cho thuê (Chủ trọ / Môi giới)</option>
              <option value="o-ghep" ${advDraft.mode === "o-ghep" ? "selected" : ""}>🤝 Ở ghép (Tìm bạn chia phòng)</option>
            </select>
          </div>
          <div class="field" style="margin:0"><label>Loại hình chỗ ở</label>
            <select class="input" id="advType">
              <option value="">Tất cả loại hình</option>
              ${Object.entries(PROPERTY_TYPES).map(([k, v]) => `<option value="${k}" ${advDraft.type === k ? "selected" : ""}>${v.icon} ${v.label}</option>`).join("")}
            </select>
          </div>
          <div class="field" style="margin:0"><label>Khu vực ${useMergedAddr ? "(sau sáp nhập)" : "(phường cũ)"}</label>
            <select class="input" id="advArea">
              <option value="">Tất cả TP. Thủ Đức</option>
              ${AREAS.map(a => `<option value="${esc(a)}" ${advDraft.area === a ? "selected" : ""}>${esc(formatArea(a))}</option>`).join("")}
            </select>
          </div>
        </div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin:14px 0 10px">
          <div style="min-width:220px;flex:1">
            <label class="xs muted" style="font-weight:700;display:block;margin-bottom:4px">Giá tối đa: <b id="advMaxLbl" style="color:var(--blue-700)">${advDraft.max >= 15000000 ? "Mọi mức giá" : "≤ " + vnd(advDraft.max)}</b></label>
            <input type="range" id="advMax" min="2000000" max="15000000" step="500000" value="${advDraft.max}" style="width:100%">
          </div>
          <label class="switch-row"><input type="checkbox" id="advVid" ${advDraft.video ? "checked" : ""}> 🎥 Có video quay thật</label>
          <label class="switch-row"><input type="checkbox" id="advOwn" ${advDraft.ownerOnly ? "checked" : ""}> 🏠 Chỉ chính chủ</label>
          <label class="switch-row"><input type="checkbox" id="advFav" ${advDraft.favOnly ? "checked" : ""}> ❤️ Đã lưu (${getSavedIds().length})</label>
        </div>
        <div class="xs muted" style="font-weight:700;margin-bottom:6px">Tiện nghi mong muốn:</div>
        <div class="tags" style="margin-bottom:14px">
          ${AMENITIES_LIST.map(a => `<button type="button" class="chip ${advDraft.amen.includes(a) ? "on" : ""}" data-aamen="${esc(a)}">${esc(a)}</button>`).join("")}
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-ghost btn-sm" id="advClose">Đóng</button>
          <button type="button" class="btn btn-primary btn-sm" id="advApply">Áp dụng & Xem phòng →</button>
        </div>
      </div>`;
      $("#advMerged").onchange = e => {
        setMergedAddr(e.target.checked);
        $$(".ed-area-card[data-qarea]").forEach(c => { const b = c.querySelector("b"); if (b) b.textContent = formatArea(c.dataset.qarea); });
        renderExpand();
        renderCarousel();
        toast(useMergedAddr ? "✓ Đang hiển thị tên phường sau sáp nhập." : "Đã quay về tên phường cũ.");
      };
      $("#advMode").onchange = e => { advDraft.mode = e.target.value; };
      $("#advType").onchange = e => { advDraft.type = e.target.value; };
      $("#advArea").onchange = e => { advDraft.area = e.target.value; };
      $("#advMax").oninput = e => { advDraft.max = +e.target.value; $("#advMaxLbl").textContent = advDraft.max >= 15000000 ? "Mọi mức giá" : "≤ " + vnd(advDraft.max); };
      $("#advVid").onchange = e => { advDraft.video = e.target.checked; };
      $("#advOwn").onchange = e => { advDraft.ownerOnly = e.target.checked; };
      $("#advFav").onchange = e => { advDraft.favOnly = e.target.checked; };
      $$("[data-aamen]", wrap).forEach(b => b.onclick = () => {
        const a = b.dataset.aamen;
        advDraft.amen = advDraft.amen.includes(a) ? advDraft.amen.filter(x => x !== a) : [...advDraft.amen, a];
        b.classList.toggle("on", advDraft.amen.includes(a));
      });
      $("#advClose").onclick = () => { homeExpand = ""; renderExpand(); };
      $("#advApply").onclick = () => {
        if (advDraft.mode === "o-ghep") {
          resetSF();
          Object.assign(SF, { tab: "rooms", area: advDraft.area, max: Math.min(5000000, advDraft.max) });
          location.hash = "#/o-ghep";
        } else {
          resetRF();
          Object.assign(RF, { type: advDraft.type, area: advDraft.area, max: advDraft.max, videoOnly: advDraft.video, poster: advDraft.ownerOnly ? "chu-tro" : "", favOnly: advDraft.favOnly, amen: [...advDraft.amen] });
          location.hash = "#/cho-thue";
        }
      };
    } else if (homeExpand === "uni") {
      const kw = uniKw.trim().toLowerCase();
      const shown = UNI_COORDS.filter(u => !kw || u.name.toLowerCase().includes(kw) || u.short.toLowerCase().includes(kw) || u.area.toLowerCase().includes(kw));
      wrap.innerHTML = `<div class="ed-expand-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <h3 style="margin:0">🎓 Tìm phòng gần trường Đại học (${shown.length})</h3>
          <div style="display:flex;gap:8px;align-items:center">
            <input class="input" id="uniSearchIn" value="${esc(uniKw)}" placeholder="Gõ tên trường: UIT, UEL, SPKT, HUB…" style="width:240px;padding:7px 12px;font-size:.82rem">
            <button type="button" class="btn btn-ghost btn-xs" id="uniClose">✕</button>
          </div>
        </div>
        <div class="uni-grid">
          ${shown.map(u => {
            const cnt = allPublic.filter(r => r.school === u.short || r.area === u.area).length;
            return `<button type="button" class="uni-btn" data-pick-uni="${esc(u.short)}" data-pick-area="${esc(u.area)}">
              <b>${u.icon} ${esc(u.name)}</b>
              <small>📍 ${esc(formatArea(u.area))} · ${cnt} tin lân cận</small>
            </button>`;
          }).join("")}
        </div>
      </div>`;
      const inp = $("#uniSearchIn");
      if (inp) { inp.oninput = e => { uniKw = e.target.value; renderExpand(); $("#uniSearchIn")?.focus(); }; }
      $("#uniClose").onclick = () => { homeExpand = ""; renderExpand(); };
      $$("[data-pick-uni]", wrap).forEach(b => b.onclick = () => {
        resetRF();
        const sc = b.dataset.pickUni, ar = b.dataset.pickArea;
        if (rentals.some(r => r.school === sc)) RF.school = sc;
        else RF.area = ar;
        location.hash = "#/cho-thue";
      });
    }
  };

  /* --- Render Interactive 2-way Matching Bridge --- */
  const renderBridge = () => {
    const box = $("#mbBridgeBox");
    if (!box) return;
    const demoA = (ME && ME.a) ? ME : DEMO_ME;
    const demoChoices = [profiles.find(p => p.id === "p9"), profiles.find(p => p.id === "p1"), profiles.find(p => p.id === "p6")].filter(Boolean);
    const demoB = demoChoices.find(p => p.id === heroDemoId) || demoChoices[0];
    const r = Match.compute(demoA, demoB);
    const isDeal = r.dealbreakers.length > 0;
    box.innerHTML = `
      <div class="mb-sheet">
        <div class="mb-top">
          <span>Thử đo <b>Chỉ số Hợp Nhà 2 chiều</b> với:</span>
          ${demoChoices.map(p => `<button type="button" class="mb-tab ${p.id === demoB.id ? "on" : ""}" data-demo="${p.id}">${esc(p.name)}${p.id === "p6" ? " ⚠️" : ""}</button>`).join("")}
        </div>
        <div class="mb-grid">
          <div class="mb-person">
            ${avatar(demoA, "sm")}
            <div><b>${esc(demoA.name.replace(/\(.*\)/, "").trim())} · ${esc(demoA.job.replace("ĐH ", ""))}</b><small>Ngủ 23h · Ngăn nắp · Không hút thuốc</small></div>
          </div>
          <div class="mb-arc">
            <svg viewBox="0 0 180 28"><path d="M4,24 Q90,-8 176,24" fill="none" stroke="${isDeal ? "#ff7b72" : "#ffd85c"}" stroke-width="2.5" stroke-linecap="round"/></svg>
            <div class="mb-score ${isDeal ? "bad" : ""}">${isDeal ? "⚠️" : "♥"} ${r.overall}% Hợp Nhà</div>
          </div>
          <div class="mb-person">
            ${avatar(demoB, "sm")}
            <div><b>${esc(demoB.name)} · ${esc(demoB.job.replace("ĐH ", ""))}</b><small>${demoB.id === "p6" ? "Thức khuya · Có hút thuốc 🚬" : demoB.id === "p1" ? "Ngăn nắp · Hay nấu ăn · Có phòng" : "Hòa đồng · Thích cây & mèo 🐱"}</small></div>
          </div>
        </div>
        <div class="mb-foot">
          ${isDeal
            ? `<span style="color:#ffd1ce">🚭 <b>Chặn điểm loại:</b> Xung đột hút thuốc → điểm tối đa 35%.</span>`
            : `<span>2 chiều: Bạn → ${esc(demoB.name.split(" ").slice(-1)[0])} <b>${r.aToB}%</b> · Ngược lại <b>${r.bToA}%</b></span>`}
          <a href="#/ho-so/${demoB.id}">Xem radar 8 trục & mô phỏng 24h →</a>
        </div>
      </div>`;
    $$("[data-demo]", box).forEach(b => b.onclick = () => { heroDemoId = b.dataset.demo; renderBridge(); });
  };

  /* --- Render Community Share Grid --- */
  const renderShareGrid = () => {
    const grid = $("#homeShareGrid");
    if (!grid) return;
    if (homeShareTab === "rooms") {
      grid.innerHTML = `<div class="grid g3">${shares.slice(0, 3).map(roomCard).join("")}</div>`;
      bindCardActions(grid);
    } else {
      grid.innerHTML = `<div class="grid g3">${profiles.filter(p => isVerified(p)).slice(0, 3).map(personCard).join("")}</div>`;
    }
  };

  renderCarousel();
  renderExpand();
  renderBridge();
  renderShareGrid();

  /* --- Chuyển cảnh ảnh động Ken Burns cho banner chính --- */
  stopHeroSlides();
  let hsIdx = 0;
  let hsPaused = false;
  const setHeroSlide = next => {
    const heroEl = $("#heroEd");
    if (!heroEl) { stopHeroSlides(); return; }
    hsIdx = ((next % heroSlides.length) + heroSlides.length) % heroSlides.length;
    $$(".hero-slide", heroEl).forEach((el, i) => el.classList.toggle("on", i === hsIdx));
    $$(".hs-dot", heroEl).forEach((d, i) => {
      d.classList.remove("on");
      if (i === hsIdx) { void d.offsetWidth; d.classList.add("on"); }
    });
    const lbl = $("#hsLabel");
    if (lbl) lbl.textContent = "📍 " + heroSlides[hsIdx].label;
  };
  const startHeroTimer = () => {
    stopHeroSlides();
    if (!hsPaused) heroSlideTimer = setInterval(() => setHeroSlide(hsIdx + 1), 6500);
  };
  $$("[data-hsi]").forEach(b => b.onclick = () => { setHeroSlide(+b.dataset.hsi); startHeroTimer(); });
  const hpb = $("#hsPlayBtn");
  if (hpb) hpb.onclick = () => {
    hsPaused = !hsPaused;
    $("#heroEd")?.classList.toggle("paused", hsPaused);
    hpb.textContent = hsPaused ? "▶" : "⏸";
    startHeroTimer();
  };
  startHeroTimer();

  $("#heroScrollBtn").onclick = () => $("#tim-phong")?.scrollIntoView({ behavior: "smooth" });
  $("#edAiForm").onsubmit = e => { e.preventDefault(); applyAiQuery($("#edAiIn").value); };
  $("#edImgSearchBtn").onclick = openImageSearchModal;
  $("#footImgBtn").onclick = openImageSearchModal;
  const openMid = () => { if (typeof window.openMidpointModal === "function") window.openMidpointModal(); else location.hash = "#/cho-thue"; };
  $("#btnOpenMid").onclick = openMid;
  $("#footMidBtn").onclick = openMid;
  $("#btnTogAdv").onclick = () => { homeExpand = homeExpand === "adv" ? "" : "adv"; renderExpand(); };
  $("#btnTogUni").onclick = () => { homeExpand = homeExpand === "uni" ? "" : "uni"; renderExpand(); };
  $$("[data-aikw]").forEach(b => b.onclick = () => { $("#edAiIn").value = b.dataset.aikw; applyAiQuery(b.dataset.aikw); });
  $$("[data-qarea]").forEach(a => a.onclick = () => { resetRF(); RF.area = a.dataset.qarea; });
  $$("[data-open-blog]").forEach(a => a.onclick = e => { e.preventDefault(); openBlogModal(a.dataset.openBlog); });
  $$("[data-hstab]").forEach(b => b.onclick = () => {
    homeShareTab = b.dataset.hstab;
    $$("[data-hstab]").forEach(x => x.classList.toggle("on", x === b));
    renderShareGrid();
  });

  $("#homeContactForm").onsubmit = e => {
    e.preventDefault();
    const nm = $("#hcName").value.trim(), ph = $("#hcPhone").value.trim();
    if (!nm || !ph) return toast("Vui lòng nhập họ tên và số điện thoại.");
    const id = "HM-" + Math.floor(4000 + Math.random() * 5900);
    const list = getTickets();
    list.unshift({
      id, type: "consult", priority: "thuong",
      target: `${$("#hcNeed").value} · ${$("#hcArea").value}`,
      user: `${nm} (${ph})`,
      subject: `Tư vấn nhanh: ${$("#hcNeed").value} tại ${$("#hcArea").value}`,
      detail: $("#hcNote").value.trim() || "Khách hàng yêu cầu gọi lại tư vấn từ trang chủ.",
      status: "open", step: 1, at: Date.now()
    });
    saveTickets(list);
    $("#hcNote").value = "";
    const done = $("#hcDone");
    done.hidden = false;
    done.innerHTML = `✓ Đã ghi nhận mã yêu cầu <b>${id}</b>! Chuyên viên HOMIE sẽ liên hệ sớm qua SĐT ${esc(ph)}.`;
    toast(`🎉 Đã gửi yêu cầu tư vấn mã <b>${id}</b>!`);
  };
}

/* =========================================================
   2A. CHUYÊN MỤC RIÊNG: CHO THUÊ PHÒNG / NHÀ / CĂN HỘ / MẶT BẰNG (#/cho-thue)
   ========================================================= */
const RF = { view: "list", q: "", type: "", poster: "", area: "", school: "", minPrice: 0, max: 15000000, minSize: 0, amen: [], videoOnly: false, favOnly: false, sort: "newest", mapSelected: "c1" };
function resetRF() { Object.assign(RF, { view: "list", q: "", type: "", poster: "", area: "", school: "", minPrice: 0, max: 15000000, minSize: 0, amen: [], videoOnly: false, favOnly: false, sort: "newest" }); }

function pageRentals() {
  const all = getRentalListings();
  app.innerHTML = `
  <div class="container page-head">
    <div class="toolbar" style="margin-bottom:6px">
      <div>
        <span class="eyebrow">🔑 Chuyên mục Cho thuê chỗ ở</span>
        <h1 style="font-size:1.95rem;margin-bottom:4px">Cho thuê Phòng trọ, Căn hộ, Nhà & Mặt bằng</h1>
        <p class="muted small" style="margin:0">Tin đăng từ <b>Chủ trọ chính chủ, Quản lý tòa nhà & Môi giới đã xác thực</b> (tách riêng với mục <a href="#/o-ghep">Ở ghép →</a>).</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn btn-ghost btn-sm" id="rfMidBtn">🎯 Tìm ở giữa (2+ người)</button>
        <button type="button" class="btn btn-ghost btn-sm" id="rfImgBtn">📷 Tìm bằng ảnh</button>
        <a class="btn btn-yellow btn-sm" href="#/dang-tin/cho-thue">➕ Đăng tin cho thuê</a>
      </div>
    </div>
  </div>

  <div class="container explore-layout">
    <aside class="card filters">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <b class="small">🎛️ Bộ lọc Cho thuê</b>
        <button type="button" class="btn btn-ghost btn-xs" id="rfReset">↺ Đặt lại</button>
      </div>
      <label class="switch-row" style="margin-bottom:10px;padding:7px 9px;background:var(--blue-50);border-radius:10px;width:100%">
        <input type="checkbox" id="rfMerged" ${useMergedAddr ? "checked" : ""}>
        <span class="xs">Địa chỉ sau sáp nhập</span>
        <span class="merged-pill" style="margin-left:auto">MỚI</span>
      </label>
      <h4>Tìm từ khóa</h4>
      <input class="input" id="rfQ" value="${esc(RF.q)}" placeholder="Tên đường, gác gỗ, máy lạnh…">
      <h4>Nguồn người đăng</h4>
      <select class="input" id="rfPoster">
        <option value="">Tất cả nguồn đã duyệt QC3</option>
        <option value="chu-tro" ${RF.poster === "chu-tro" ? "selected" : ""}>🏠 Chủ trọ chính chủ</option>
        <option value="quan-ly" ${RF.poster === "quan-ly" ? "selected" : ""}>🏢 Quản lý tòa nhà</option>
        <option value="moi-gioi" ${RF.poster === "moi-gioi" ? "selected" : ""}>💼 Môi giới đã xác thực</option>
      </select>
      <h4>Loại hình BĐS</h4>
      <select class="input" id="rfType">
        <option value="">Tất cả 4 loại hình</option>
        ${Object.entries(PROPERTY_TYPES).map(([k, v]) => `<option value="${k}" ${RF.type === k ? "selected" : ""}>${v.icon} ${v.label}</option>`).join("")}
      </select>
      <h4>Khu vực ${useMergedAddr ? "(sau sáp nhập)" : "(phường cũ)"}</h4>
      <select class="input" id="rfArea"><option value="">Tất cả TP. Thủ Đức</option>${AREAS.map(a => `<option value="${esc(a)}" ${RF.area === a ? "selected" : ""}>${esc(formatArea(a))}</option>`).join("")}</select>
      <h4>Gần trường Đại học</h4>
      <select class="input" id="rfSchool"><option value="">Tất cả trường ĐH</option>${UNIVERSITIES.map(u => `<option ${RF.school === u ? "selected" : ""}>${u}</option>`).join("")}</select>
      <h4>Giá thuê tối đa / tháng</h4>
      <input type="range" id="rfMax" min="2000000" max="15000000" step="500000" value="${RF.max}">
      <div class="small"><b id="rfMaxV">${RF.minPrice ? `${tr(RF.minPrice)} – ` : ""}${RF.max >= 15000000 ? "Mọi mức giá" : "≤ " + vnd(RF.max)}</b></div>
      <h4>Diện tích tối thiểu</h4>
      <input type="range" id="rfSize" min="0" max="75" step="5" value="${RF.minSize}">
      <div class="small"><b id="rfSizeV">${RF.minSize ? `Từ ${RF.minSize}m²` : "Mọi diện tích"}</b></div>
      <h4>Tiện nghi</h4>
      <div class="tags">${AMENITIES_LIST.slice(0, 9).map(a => `<button type="button" class="chip ${RF.amen.includes(a) ? "on" : ""}" data-ramen="${esc(a)}" style="padding:4px 8px;font-size:.73rem">${esc(a)}</button>`).join("")}</div>
      <h4>Xác minh & Yêu thích</h4>
      <label class="small" style="display:flex;gap:8px;align-items:center;cursor:pointer;margin-bottom:6px"><input type="checkbox" id="rfVid" ${RF.videoOnly ? "checked" : ""}> Chỉ tin có video quay thực tế 🎥</label>
      <label class="small" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="rfFav" ${RF.favOnly ? "checked" : ""}> Chỉ tin đã lưu ❤️ (${getSavedIds().length})</label>
    </aside>

    <div>
      <div class="toolbar">
        <div class="tabs">
          <button type="button" data-rp="" class="${RF.poster === "" ? "on" : ""}">Tất cả (${all.length})</button>
          <button type="button" data-rp="chu-tro" class="${RF.poster === "chu-tro" ? "on" : ""}">🏠 Chính chủ</button>
          <button type="button" data-rp="quan-ly" class="${RF.poster === "quan-ly" ? "on" : ""}">🏢 Quản lý</button>
          <button type="button" data-rp="moi-gioi" class="${RF.poster === "moi-gioi" ? "on" : ""}">💼 Môi giới xác thực</button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="xs muted" id="rfCount"></span>
          <div class="tabs">
            <button type="button" data-rview="list" class="${RF.view === "list" ? "on" : ""}">📋 Danh sách</button>
            <button type="button" data-rview="map" class="${RF.view === "map" ? "on" : ""}">🗺️ Bản đồ</button>
          </div>
          <select class="input" id="rfSort" style="width:auto;padding:7px 10px;font-size:.82rem">
            <option value="newest">Mới đăng nhất</option>
            <option value="price">Giá thấp → cao</option>
            <option value="size">Diện tích lớn</option>
          </select>
        </div>
      </div>
      <div id="rfWrap"></div>
    </div>
  </div>`;

  $("#rfSort").value = RF.sort;
  $("#rfReset").onclick = () => { resetRF(); pageRentals(); };
  $("#rfMerged").onchange = e => { setMergedAddr(e.target.checked); pageRentals(); };
  $("#rfMidBtn").onclick = () => { if (typeof window.openMidpointModal === "function") window.openMidpointModal(); };
  $("#rfImgBtn").onclick = openImageSearchModal;
  $("#rfQ").oninput = e => { RF.q = e.target.value; drawRentals(); };
  $("#rfPoster").onchange = e => { RF.poster = e.target.value; pageRentals(); };
  $("#rfType").onchange = e => { RF.type = e.target.value; drawRentals(); };
  $("#rfArea").onchange = e => { RF.area = e.target.value; drawRentals(); };
  $("#rfSchool").onchange = e => { RF.school = e.target.value; drawRentals(); };
  $("#rfMax").oninput = e => { RF.max = +e.target.value; RF.minPrice = 0; $("#rfMaxV").textContent = RF.max >= 15000000 ? "Mọi mức giá" : "≤ " + vnd(RF.max); drawRentals(); };
  $("#rfSize").oninput = e => { RF.minSize = +e.target.value; $("#rfSizeV").textContent = RF.minSize ? `Từ ${RF.minSize}m²` : "Mọi diện tích"; drawRentals(); };
  $("#rfVid").onchange = e => { RF.videoOnly = e.target.checked; drawRentals(); };
  $("#rfFav").onchange = e => { RF.favOnly = e.target.checked; drawRentals(); };
  $("#rfSort").onchange = e => { RF.sort = e.target.value; drawRentals(); };
  $$("[data-rp]").forEach(b => b.onclick = () => { RF.poster = b.dataset.rp; pageRentals(); });
  $$("[data-rview]").forEach(b => b.onclick = () => { RF.view = b.dataset.rview; $$("[data-rview]").forEach(x => x.classList.toggle("on", x === b)); drawRentals(); });
  $$("[data-ramen]").forEach(b => b.onclick = () => { const a = b.dataset.ramen; RF.amen = RF.amen.includes(a) ? RF.amen.filter(x => x !== a) : [...RF.amen, a]; b.classList.toggle("on", RF.amen.includes(a)); drawRentals(); });
  drawRentals();
}

function drawRentals() {
  const kw = RF.q.trim().toLowerCase();
  const list = getRentalListings().filter(r => {
    const matchKw = !kw || [r.title, r.area, formatArea(r.area), r.near, r.school, r.desc, ...(r.amen || [])].join(" ").toLowerCase().includes(kw);
    const matchAmen = !RF.amen.length || RF.amen.every(a => (r.amen || []).includes(a));
    const matchSchool = !RF.school || r.school === RF.school || (r.near || "").toLowerCase().includes(RF.school.toLowerCase().slice(0, 8));
    return matchKw && matchAmen && matchSchool
      && (!RF.poster || r.posterType === RF.poster)
      && (!RF.type || r.type === RF.type)
      && (!RF.area || r.area === RF.area)
      && r.rent >= RF.minPrice && r.rent <= RF.max
      && r.size >= RF.minSize
      && (!RF.videoOnly || r.video)
      && (!RF.favOnly || isSaved(r.id));
  });
  list.sort((a, b) => RF.sort === "price" ? a.rent - b.rent : RF.sort === "size" ? b.size - a.size : (a.postedHours || 99) - (b.postedHours || 99));
  $("#rfCount").innerHTML = `<b>${list.length}</b> tin cho thuê`;
  const wrap = $("#rfWrap");
  if (!list.length) { wrap.innerHTML = `<div class="card empty"><div style="font-size:2.2rem">🔎</div><h3>Không có tin cho thuê khớp bộ lọc</h3><p class="small">Thử nới rộng mức giá hoặc bấm “Đặt lại”.</p></div>`; return; }
  if (RF.view === "map") { renderMapBoard(wrap, list, RF, () => drawRentals()); return; }
  wrap.innerHTML = `<div class="grid g2">${list.map(roomCard).join("")}</div>`;
  bindCardActions(wrap);
}

/* =========================================================
   2B. CHUYÊN MỤC RIÊNG: TÌM NGƯỜI Ở GHÉP & MATCHING (#/o-ghep)
   ========================================================= */
const SF = { tab: "rooms", view: "list", q: "", type: "", area: "", school: "", max: 5000000, gender: "", role: "", minMatch: 0, verified: false, sort: "match", mapSelected: "r1" };
function resetSF() { Object.assign(SF, { tab: "rooms", view: "list", q: "", type: "", area: "", school: "", max: 5000000, gender: "", role: "", minMatch: 0, verified: false, sort: "match" }); }

function pageRoommates() {
  const rooms = getShareListings();
  const people = getProfiles().filter(p => p.status !== "locked");

  app.innerHTML = `
  <div class="container page-head">
    <div class="dash-head" style="margin-bottom:14px;padding:22px 26px">
      <div>
        <span class="eyebrow" style="background:rgba(255,255,255,.18);color:#ffd85c;margin-bottom:6px">🤝 Chuyên mục Ở ghép (tách riêng với tin chủ trọ)</span>
        <h1 style="font-size:1.8rem">Tìm phòng ở ghép & Bạn sống chung hợp tính</h1>
        <p class="muted small" style="margin:0">${ME?.a ? `Đang tính <b>Chỉ số Hợp Nhà 2 chiều</b> theo hồ sơ của <b>${esc(ME.name)}</b>.` : "Làm trắc nghiệm lối sống 2 phút để mở khóa vòng % Hợp Nhà, radar 8 trục & mô phỏng 24h!"}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-yellow btn-sm" href="#/hop-nha">✨ ${ME?.a ? "Cập nhật trắc nghiệm" : "Đo % Hợp Nhà · 2 phút"}</a>
        <a class="btn btn-white btn-sm" href="#/dang-tin/o-ghep">➕ Đăng tin tìm bạn ghép</a>
      </div>
    </div>
  </div>

  <div class="container explore-layout">
    <aside class="card filters">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <b class="small">🎛️ Bộ lọc Ở ghép</b>
        <button type="button" class="btn btn-ghost btn-xs" id="sfReset">↺ Đặt lại</button>
      </div>
      <h4>Tìm từ khóa</h4>
      <input class="input" id="sfQ" value="${esc(SF.q)}" placeholder="Ngành học, mèo, yên tĩnh…">
      <h4>Khu vực</h4>
      <select class="input" id="sfArea"><option value="">Tất cả TP. Thủ Đức</option>${AREAS.map(a => `<option ${SF.area === a ? "selected" : ""}>${a}</option>`).join("")}</select>
      ${SF.tab === "rooms" ? `
        <h4>Gần trường ĐH</h4>
        <select class="input" id="sfSchool"><option value="">Tất cả trường ĐH</option>${UNIVERSITIES.map(u => `<option ${SF.school === u ? "selected" : ""}>${u}</option>`).join("")}</select>
      ` : `
        <h4>Nhu cầu bạn ghép</h4>
        <div class="tags">${[["", "Tất cả"], ["co-phong", "🏠 Đã có phòng"], ["tim-phong", "🔎 Cùng đi thuê"]].map(([v, l]) => `<button type="button" class="chip ${SF.role === v ? "on" : ""}" data-srole="${v}">${l}</button>`).join("")}</div>
      `}
      <h4>Ngân sách tối đa / người</h4>
      <input type="range" id="sfMax" min="1200000" max="5000000" step="200000" value="${SF.max}">
      <div class="small"><b id="sfMaxV">≤ ${vnd(SF.max)}/người</b></div>
      <h4>Giới tính</h4>
      <div class="tags">${[["", "Tất cả"], ["nu", "👩 Nữ"], ["nam", "👨 Nam"]].map(([v, l]) => `<button type="button" class="chip ${SF.gender === v ? "on" : ""}" data-sg="${v}">${l}</button>`).join("")}</div>
      <h4>Độ hợp tối thiểu</h4>
      <input type="range" id="sfMatch" min="0" max="90" step="5" value="${SF.minMatch}" ${ME?.a ? "" : "disabled"}>
      <div class="small"><b id="sfMatchV">${SF.minMatch}%</b>${ME?.a ? "" : ' <span class="xs muted">(<a href="#/hop-nha">làm quiz</a>)</span>'}</div>
      <h4>An toàn</h4>
      <label class="small" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="sfVer" ${SF.verified ? "checked" : ""}> Chỉ HOMIE Verified</label>
    </aside>

    <div>
      <div class="toolbar">
        <div class="tabs">
          <button type="button" data-stab="rooms" class="${SF.tab === "rooms" ? "on" : ""}">🏠 Phòng cần tìm bạn ghép (${rooms.length})</button>
          <button type="button" data-stab="people" class="${SF.tab === "people" ? "on" : ""}">👥 Hồ sơ bạn ở ghép (${people.length})</button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="xs muted" id="sfCount"></span>
          ${SF.tab === "rooms" ? `<div class="tabs">
            <button type="button" data-sview="list" class="${SF.view === "list" ? "on" : ""}">📋 Danh sách</button>
            <button type="button" data-sview="map" class="${SF.view === "map" ? "on" : ""}">🗺️ Bản đồ</button>
          </div>` : ""}
          <select class="input" id="sfSort" style="width:auto;padding:7px 10px;font-size:.82rem">
            <option value="match">Xếp: % Hợp Nhà</option>
            <option value="price">Giá/người thấp → cao</option>
            <option value="trust">Tín nhiệm cao</option>
          </select>
        </div>
      </div>
      <div id="sfWrap"></div>
    </div>
  </div>`;

  $("#sfSort").value = SF.sort;
  $("#sfReset").onclick = () => { resetSF(); pageRoommates(); };
  $("#sfQ").oninput = e => { SF.q = e.target.value; drawRoommates(); };
  $("#sfArea").onchange = e => { SF.area = e.target.value; drawRoommates(); };
  const ss = $("#sfSchool"); if (ss) ss.onchange = e => { SF.school = e.target.value; drawRoommates(); };
  $("#sfMax").oninput = e => { SF.max = +e.target.value; $("#sfMaxV").textContent = `≤ ${vnd(SF.max)}/người`; drawRoommates(); };
  $("#sfMatch").oninput = e => { SF.minMatch = +e.target.value; $("#sfMatchV").textContent = SF.minMatch + "%"; drawRoommates(); };
  $("#sfVer").onchange = e => { SF.verified = e.target.checked; drawRoommates(); };
  $("#sfSort").onchange = e => { SF.sort = e.target.value; drawRoommates(); };
  $$("[data-sg]").forEach(b => b.onclick = () => { SF.gender = b.dataset.sg; $$("[data-sg]").forEach(x => x.classList.toggle("on", x === b)); drawRoommates(); });
  $$("[data-srole]").forEach(b => b.onclick = () => { SF.role = b.dataset.srole; $$("[data-srole]").forEach(x => x.classList.toggle("on", x === b)); drawRoommates(); });
  $$("[data-stab]").forEach(b => b.onclick = () => { SF.tab = b.dataset.stab; pageRoommates(); });
  $$("[data-sview]").forEach(b => b.onclick = () => { SF.view = b.dataset.sview; $$("[data-sview]").forEach(x => x.classList.toggle("on", x === b)); drawRoommates(); });
  drawRoommates();
}

function drawRoommates() {
  const score = p => (ME?.a && p?.a && p.id !== ME.id) ? Match.compute(ME, p).overall : 0;
  const kw = SF.q.trim().toLowerCase(), wrap = $("#sfWrap");
  if (SF.tab === "rooms") {
    const list = getShareListings().filter(r => {
      const o = byId(r.owner) || DEMO_ME, per = listingPrice(r).val;
      const matchKw = !kw || [r.title, r.area, r.near, r.desc, o.name, ...(r.amen || [])].join(" ").toLowerCase().includes(kw);
      const matchSchool = !SF.school || r.school === SF.school || (r.near || "").toLowerCase().includes(SF.school.toLowerCase().slice(0, 8));
      return matchKw && matchSchool && (!SF.area || r.area === SF.area) && per <= SF.max
        && (!SF.gender || r.gender === SF.gender || r.gender === "all")
        && (!SF.verified || isVerified(o)) && (SF.minMatch === 0 || score(o) >= SF.minMatch);
    });
    list.sort((a, b) => SF.sort === "price" ? listingPrice(a).val - listingPrice(b).val : SF.sort === "trust" ? (byId(b.owner)?.trust || 0) - (byId(a.owner)?.trust || 0) : score(byId(b.owner)) - score(byId(a.owner)));
    $("#sfCount").innerHTML = `<b>${list.length}</b> phòng ở ghép`;
    if (!list.length) { wrap.innerHTML = `<div class="card empty"><h3>Chưa có phòng ở ghép khớp bộ lọc</h3></div>`; return; }
    if (SF.view === "map") { renderMapBoard(wrap, list, SF, () => drawRoommates()); return; }
    wrap.innerHTML = `<div class="grid g2">${list.map(roomCard).join("")}</div>`;
    bindCardActions(wrap);
  } else {
    const list = getProfiles().filter(p => {
      if (p.status === "locked") return false;
      const matchKw = !kw || [p.name, p.job, p.area, p.bio].join(" ").toLowerCase().includes(kw);
      return matchKw && (!SF.area || p.area === SF.area) && p.budget[0] * 1e6 <= SF.max
        && (!SF.gender || p.gender === SF.gender) && (!SF.role || p.role === SF.role)
        && (!SF.verified || isVerified(p)) && (SF.minMatch === 0 || score(p) >= SF.minMatch);
    });
    list.sort((a, b) => SF.sort === "price" ? a.budget[0] - b.budget[0] : SF.sort === "trust" ? b.trust - a.trust : score(b) - score(a));
    $("#sfCount").innerHTML = `<b>${list.length}</b> hồ sơ`;
    wrap.innerHTML = list.length ? `<div class="grid g2">${list.map(personCard).join("")}</div>` : `<div class="card empty"><h3>Chưa có hồ sơ khớp bộ lọc</h3></div>`;
  }
}

/* Bản đồ tương tác dùng chung cho cả Cho thuê & Ở ghép */
function renderMapBoard(container, list, stateObj, redraw) {
  const active = list.find(x => x.id === stateObj.mapSelected) || list[0];
  stateObj.mapSelected = active.id;
  container.innerHTML = `
  <div class="map-shell">
    <div class="map-board">
      <svg class="map-svg" viewBox="0 0 1000 600" preserveAspectRatio="none">
        <path d="M-20,440 Q180,380 280,500 T640,560 T1020,420" fill="none" stroke="#b6ddf9" stroke-width="28" stroke-linecap="round"/>
        <path d="M0,180 Q460,120 1000,210" fill="none" stroke="#ffffff" stroke-width="11"/>
        <path d="M40,560 L540,360 L1000,450" fill="none" stroke="#ffffff" stroke-width="12"/>
        <path d="M180,390 L660,390 L940,500" fill="none" stroke="#fff6d6" stroke-width="8"/>
        <path d="M360,0 L420,600" fill="none" stroke="#ffffff" stroke-width="7"/>
        <path d="M620,0 L660,600" fill="none" stroke="#ffffff" stroke-width="7"/>
        <circle cx="520" cy="180" r="165" fill="rgba(15,139,234,.06)" stroke="#0f8bea" stroke-dasharray="8 8" stroke-width="2"/>
        <text x="520" y="38" text-anchor="middle" fill="#0868b8" font-size="13" font-weight="700">Bán kính 3km · Cụm ĐHQG TP. Thủ Đức</text>
      </svg>
      ${MAP_LANDMARKS.map(l => `<div class="map-lm" style="left:${l.x}%;top:${l.y}%">${l.icon} ${esc(l.name)}</div>`).join("")}
      ${list.map((r, i) => {
        const c = r.coords || { x: 25 + (i * 17) % 58, y: 28 + (i * 19) % 50 };
        const label = (listingPrice(r).val / 1e6).toFixed(1).replace(".0", "") + " tr";
        return `<button type="button" class="map-pin ${r.mode === "o-ghep" ? "oghep" : ""} ${r.id === active.id ? "on" : ""}" style="left:${c.x}%;top:${c.y}%" data-pin="${r.id}">${label}</button>`;
      }).join("")}
      <div class="map-legend">
        <span><b style="color:var(--blue-600)">●</b> Cho thuê</span>
        <span><b style="color:var(--green-600)">●</b> Ở ghép</span>
        <span><b style="color:#b45309">●</b> Đang chọn</span>
      </div>
    </div>
    <div>
      <div class="xs muted" style="font-weight:700;text-transform:uppercase;margin-bottom:8px">📍 Tin đang chọn</div>
      ${roomCard(active)}
    </div>
  </div>`;
  bindCardActions(container);
  $$("[data-pin]", container).forEach(p => p.onclick = () => { stateObj.mapSelected = p.dataset.pin; redraw(); });
}

/* =========================================================
   3. TRẮC NGHIỆM HỢP NHÀ & THẺ LỐI SỐNG
   ========================================================= */
let Q = null;
function pageQuiz() {
  Q = Q || {
    step: 0,
    info: ME ? { name: ME.name, gender: ME.gender || "nu", age: ME.age || 20, job: ME.job || SCHOOLS[0], role: ME.role || "tim-phong", area: ME.area || AREAS[0], bmin: ME.budget?.[0] || 1.5, bmax: ME.budget?.[1] || 2.5, pref: ME.pref || "nu", bio: ME.bio || "" }
      : { name: "", gender: "nu", age: 20, job: SCHOOLS[0], role: "tim-phong", area: AREAS[0], bmin: 1.5, bmax: 2.5, pref: "nu", bio: "" },
    a: ME?.a ? { ...ME.a } : {}, imp: ME?.imp ? [...ME.imp] : [],
  };
  renderQuiz();
}
function renderQuiz() {
  const total = QUESTIONS.length + 1, pct = Math.round(Q.step / total * 100);
  let body;
  if (Q.step === 0) {
    const i = Q.info;
    body = `<span class="eyebrow">Bước 1 · Thông tin cơ bản</span><h2>Chào bạn 👋 Tạo hồ sơ Hợp Nhà nhé!</h2>
    <p class="muted small">Thông tin dùng để tính <b>Chỉ số Hợp Nhà 2 chiều</b>. HOMIE <b>không yêu cầu ảnh CCCD</b>.</p>
    <div class="form-grid">
      <div class="field"><label>Tên hiển thị</label><input class="input" id="iName" value="${esc(i.name)}" placeholder="VD: Minh Anh" maxlength="30"></div>
      <div class="field"><label>Tuổi</label><input class="input" id="iAge" type="number" min="18" max="45" value="${i.age}"></div>
      <div class="field"><label>Giới tính</label><select class="input" id="iGender"><option value="nu">Nữ</option><option value="nam">Nam</option></select></div>
      <div class="field"><label>Muốn ở cùng</label><select class="input" id="iPref"><option value="nu">Nữ</option><option value="nam">Nam</option><option value="all">Không quan trọng</option></select></div>
      <div class="field"><label>Trường / công việc</label><select class="input" id="iJob">${SCHOOLS.map(s => `<option>${s}</option>`).join("")}</select></div>
      <div class="field"><label>Khu vực mong muốn</label><select class="input" id="iArea">${AREAS.map(s => `<option>${s}</option>`).join("")}</select></div>
      <div class="field"><label>Ngân sách từ (triệu/người)</label><input class="input" id="iBmin" type="number" step="0.1" min="0.5" value="${i.bmin}"></div>
      <div class="field"><label>Đến (triệu/người)</label><input class="input" id="iBmax" type="number" step="0.1" min="0.5" value="${i.bmax}"></div>
    </div>
    <div class="field"><label>Giới thiệu ngắn</label><input class="input" id="iBio" value="${esc(i.bio)}" placeholder="VD: Sinh viên năm 3, gọn gàng, không hút thuốc…"></div>`;
  } else {
    const q = QUESTIONS[Q.step - 1], val = Q.a[q.key], imp = Q.imp.includes(q.key);
    body = `<span class="eyebrow">Câu ${Q.step}/${QUESTIONS.length} · ${DIMS[q.dim].icon} ${DIMS[q.dim].label}</span><h2>${q.title}</h2>
      <div class="options">${q.options.map(([ic, l], k) => `<button type="button" class="opt ${val === k + 1 ? "on" : ""}" data-v="${k + 1}"><span class="oi">${ic}</span>${l}</button>`).join("")}</div>
      <div class="importance">⭐ Mức độ quan trọng:
        <button type="button" class="chip ${!imp ? "on" : ""}" data-imp="0">Bình thường</button>
        <button type="button" class="chip ${imp ? "on" : ""}" data-imp="1">Rất quan trọng (x3)</button></div>`;
  }
  app.innerHTML = `<div class="container quiz-wrap">
    <div style="display:flex;justify-content:space-between;align-items:center"><b>✨ Trắc nghiệm Hợp Nhà (Matching)</b><span class="small muted">${pct}%</span></div>
    <div class="progress"><i style="width:${pct}%"></i></div>
    <div class="card q-card">${body}
      <div class="quiz-nav">
        <button type="button" class="btn btn-ghost" id="qBack" ${Q.step === 0 ? "disabled" : ""}>← Quay lại</button>
        <button type="button" class="btn btn-primary" id="qNext">${Q.step === QUESTIONS.length ? "Xem kết quả 🎉" : "Tiếp tục →"}</button>
      </div>
    </div>
    <p class="center xs muted" style="margin-top:14px">Muốn thử nhanh? <a href="#" id="qDemo">Dùng hồ sơ mẫu Minh Anh</a></p>
  </div>`;

  if (Q.step === 0) { const i = Q.info; $("#iGender").value = i.gender; $("#iPref").value = i.pref; $("#iJob").value = i.job; $("#iArea").value = i.area; }
  else {
    const q = QUESTIONS[Q.step - 1];
    $$(".opt").forEach(b => b.onclick = () => { Q.a[q.key] = +b.dataset.v; $$(".opt").forEach(x => x.classList.toggle("on", x === b)); setTimeout(nextQuizStep, 180); });
    $$("[data-imp]").forEach(b => b.onclick = () => { Q.imp = Q.imp.filter(k => k !== q.key); if (b.dataset.imp === "1") Q.imp.push(q.key); $$("[data-imp]").forEach(x => x.classList.toggle("on", x === b)); });
  }
  $("#qBack").onclick = () => { Q.step--; renderQuiz(); };
  $("#qNext").onclick = nextQuizStep;
  $("#qDemo").onclick = e => { e.preventDefault(); ME = JSON.parse(JSON.stringify(DEMO_ME)); saveMe(); Q = null; location.hash = "#/ket-qua"; };
}
function nextQuizStep() {
  if (Q.step === 0) {
    const i = Q.info;
    i.name = $("#iName").value.trim(); i.age = +$("#iAge").value; i.gender = $("#iGender").value; i.pref = $("#iPref").value;
    i.job = $("#iJob").value; i.area = $("#iArea").value; i.bmin = +$("#iBmin").value; i.bmax = +$("#iBmax").value; i.bio = $("#iBio").value.trim();
    if (!i.name) return toast("Bạn nhập tên hiển thị nhé 🙂");
    if (!(i.bmax >= i.bmin)) return toast("Ngân sách “đến” phải lớn hơn “từ”.");
  } else if (!Q.a[QUESTIONS[Q.step - 1].key]) return toast("Chọn một đáp án để tiếp tục.");
  if (Q.step === QUESTIONS.length) {
    const i = Q.info;
    ME = { ...(ME || { id: "me", accountRole: "user", posterType: "nguoi-thue", tier: "basic" }), name: i.name, gender: i.gender, age: i.age, job: i.job, area: i.area, budget: [i.bmin, i.bmax], pref: i.pref, bio: i.bio || "Đang tìm bạn ở ghép phù hợp trên HOMIE.", a: { ...Q.a }, imp: [...Q.imp] };
    saveMe(); Q = null; location.hash = "#/ket-qua"; return;
  }
  Q.step++; renderQuiz();
}
function persona(p) {
  const s = p?.a?.sleep || 3, c = p?.a?.clean || 3, so = p?.a?.social || 3;
  const chrono = s >= 4 ? ["Cú đêm", "🦉"] : s <= 2 ? ["Chim sớm", "🐦"] : ["Nhịp điều độ", "⏱️"];
  const tidy = c >= 4 ? "Ngăn nắp" : c <= 2 ? "Phóng khoáng" : "Cân bằng";
  return { name: `${chrono[0]} ${tidy}`, icon: chrono[1], vibe: so >= 4 ? "hòa đồng" : so <= 2 ? "độc lập" : "thân thiện" };
}
function pageResult() {
  if (!ME?.a) { location.hash = "#/hop-nha"; return; }
  const ps = persona(ME);
  const top = getProfiles().filter(x => x.status !== "locked" && (!ME.pref || ME.pref === "all" || x.gender === ME.pref)).map(x => ({ p: x, r: Match.compute(ME, x) })).sort((a, b) => b.r.overall - a.r.overall).slice(0, 3);
  app.innerHTML = `<div class="container" style="padding:36px 0 70px"><div class="result-grid">
    <div>
      <span class="eyebrow">🎉 Hồ sơ lối sống đã sẵn sàng</span>
      <h1 style="font-size:2rem">Bạn là <span class="hl">${ps.icon} ${ps.name}</span></h1>
      <p class="muted">Kiểu người ${ps.vibe}, ngân sách ${Match.fmtBudget(ME.budget)}/tháng, ưu tiên khu ${esc(ME.area)}.</p>
      <div class="card card-pad" style="margin:18px 0"><h3>Top 3 bạn ở ghép hợp nhất</h3>
        ${top.map(({ p, r }) => `<a href="#/ho-so/${p.id}" style="display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line);color:inherit;text-decoration:none">${avatar(p, "sm")}<div style="flex:1"><b>${esc(p.name)}</b><div class="xs muted">${esc(p.job)} · ${esc(p.area)}</div></div><div class="match-pill ${level(r.overall)}" style="width:50px;height:50px">${r.overall}%</div></a>`).join("")}
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-primary" href="#/o-ghep">Xem phòng & bạn ở ghép →</a><a class="btn btn-ghost" href="#/tai-khoan">👤 Tài khoản</a><a class="btn btn-ghost" href="#/hop-nha" id="redo">Làm lại</a></div>
    </div>
    <div class="card card-pad center"><h3>Thẻ hồ sơ lối sống</h3><p class="small muted">Tải PNG chia sẻ tìm bạn ở ghép – không lộ SĐT.</p><canvas id="lifeCard" width="840" height="1100"></canvas><button class="btn btn-primary" id="dl" style="margin-top:14px">⬇️ Tải thẻ (PNG)</button></div>
  </div></div>`;
  $("#redo").onclick = () => { Q = null; };
  drawCard(ME, ps);
  $("#dl").onclick = () => { try { const a = document.createElement("a"); a.download = "homie-the-loi-song.png"; a.href = $("#lifeCard").toDataURL("image/png"); a.click(); } catch { toast("Hãy chụp màn hình thẻ nhé."); } };
}
function drawCard(p, ps) {
  const c = $("#lifeCard"), x = c.getContext("2d"), W = c.width, H = c.height;
  const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0f8bea"); g.addColorStop(1, "#39b8ff");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const Fn = "'Be Vietnam Pro', system-ui, sans-serif";
  x.fillStyle = "#fff"; x.font = `800 54px ${Fn}`; x.fillText("HOMIE", 60, 100);
  x.fillStyle = "#ffc928"; x.font = `600 22px ${Fn}`; x.fillText("HAPPY LIVING · THẺ HỒ SƠ LỐI SỐNG", 60, 138);
  x.fillStyle = "#fff"; x.beginPath(); x.roundRect(40, 180, W - 80, H - 240, 36); x.fill();
  x.fillStyle = "#ffc928"; x.beginPath(); x.arc(150, 300, 70, 0, 7); x.fill();
  x.fillStyle = "#0a2a4a"; x.font = `800 52px ${Fn}`; x.textAlign = "center"; x.fillText(initials(p.name), 150, 318); x.textAlign = "left";
  x.fillStyle = "#102a43"; x.font = `800 44px ${Fn}`; x.fillText(p.name.slice(0, 18), 250, 290);
  x.fillStyle = "#486581"; x.font = `500 26px ${Fn}`; x.fillText(`${p.age} tuổi · ${p.job}`.slice(0, 34), 250, 334);
  x.fillStyle = "#e3f3ff"; x.beginPath(); x.roundRect(80, 400, W - 160, 110, 24); x.fill();
  x.fillStyle = "#0868b8"; x.font = `800 44px ${Fn}`; x.fillText(`${ps.icon} ${ps.name}`, 110, 470);
  const rows = [["⏰ Ngủ", QUESTIONS[0].options[p.a.sleep - 1][1]], ["🧹 Vệ sinh", QUESTIONS[2].options[p.a.clean - 1][1]], ["🔇 Tiếng ồn", QUESTIONS[3].options[p.a.noise - 1][1]],
    ["🚪 Khách", QUESTIONS[4].options[p.a.guests - 1][1]], ["🍳 Nấu ăn", QUESTIONS[5].options[p.a.cook - 1][1]], ["🚭 Thuốc lá", QUESTIONS[9].options[p.a.smoke - 1][1]], ["🐾 Thú cưng", QUESTIONS[10].options[p.a.pets - 1][1]]];
  rows.forEach(([k, v], i) => { const y = 580 + i * 58; x.fillStyle = "#829ab1"; x.font = `600 25px ${Fn}`; x.fillText(k, 90, y); x.fillStyle = "#102a43"; x.font = `700 25px ${Fn}`; x.fillText(v.slice(0, 30), 300, y); });
  x.fillStyle = "#486581"; x.font = `600 22px ${Fn}`; x.fillText(`💰 ${Match.fmtBudget(p.budget)} · 📍 ${p.area}`, 90, 1008);
  x.fillStyle = "#fff"; x.font = `700 22px ${Fn}`; x.textAlign = "center"; x.fillText("Đo độ Hợp Nhà tại homie.vn ✨", W / 2, H - 22); x.textAlign = "left";
}

/* =========================================================
   4. HỒ SƠ NGƯỜI DÙNG / CHỦ TRỌ
   ========================================================= */
function radar(dims) {
  const keys = Object.keys(DIMS), n = keys.length, cx = 160, cy = 150, R = 105;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
  let grid = "";
  [0.25, 0.5, 0.75, 1].forEach(l => grid += `<polygon points="${keys.map((_, i) => pt(i, l).join(",")).join(" ")}" fill="none" stroke="#d9e8f5"/>`);
  const axes = keys.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, 1)[0]}" y2="${pt(i, 1)[1]}" stroke="#d9e8f5"/>`).join("");
  const poly = keys.map((k, i) => pt(i, dims[k] / 100).join(",")).join(" ");
  const labels = keys.map((k, i) => { const [x, y] = pt(i, 1.24); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${DIMS[k].label} ${dims[k]}%</text>`; }).join("");
  const dots = keys.map((k, i) => { const [x, y] = pt(i, dims[k] / 100); return `<circle cx="${x}" cy="${y}" r="4" fill="${dims[k] < 55 ? "#e0443e" : dims[k] < 75 ? "#ffc928" : "#0f8bea"}" stroke="#fff" stroke-width="2"/>`; }).join("");
  return `<svg class="radar" viewBox="-40 0 400 300" width="100%" style="max-width:420px">${grid}${axes}<polygon points="${poly}" fill="rgba(15,139,234,.22)" stroke="#0f8bea" stroke-width="2.5"/>${dots}${labels}</svg>`;
}
const segHtml = g => g.to >= g.from ? `<div class="ds-seg ${g.cls}" style="left:${g.from}%;width:${g.to - g.from}%"></div>` : `<div class="ds-seg ${g.cls}" style="left:${g.from}%;width:${100 - g.from}%"></div><div class="ds-seg ${g.cls}" style="left:0;width:${g.to}%"></div>`;
function daySimHtml(a, b) {
  const s = Match.daySim(a, b);
  const track = (d, extra = "") => `<div class="ds-track">${d.segs.map(segHtml).join("")}${extra}</div>`;
  const conf = s.conflicts.map(g => segHtml({ cls: "conflict", ...g })).join("");
  const nm = p => esc(p.name.replace(/\(.*\)/, "").trim().split(" ").slice(-1)[0]);
  const hrs = h => h < 0.25 ? "" : `${h.toFixed(1).replace(".0", "")} giờ`;
  const notes = [];
  notes.push(s.nightGap >= 1 ? `🌙 Buổi tối lệch <b>${hrs(s.nightGap)}</b> – nên dùng đèn bàn & tai nghe.` : `🌙 Giờ ngủ gần nhau – ít làm phiền nhau.`);
  if (s.morningGap >= 1) notes.push(`☀️ Buổi sáng lệch <b>${hrs(s.morningGap)}</b> – nên chuẩn bị đồ từ tối trước.`);
  if (s.bathroomClash) notes.push(`🚿 Trùng giờ dậy → nên chia lượt phòng tắm 15 phút.`);
  return `<div class="day-sim"><div class="ds-row"><span>${nm(a)}</span>${track(s.da, conf)}</div><div class="ds-row"><span>${nm(b)}</span>${track(s.db, conf)}</div>
    <div class="ds-axis"><div></div><div><span>18h</span><span>22h</span><span>2h</span><span>6h</span><span>10h</span><span>14h</span><span>18h</span></div></div>
    <div class="legend" style="margin:10px 0 12px"><span><i style="background:#2a5290"></i>Ngủ</span><span><i style="background:#39b8ff"></i>Phòng tắm</span><span><i style="background:#ffb703"></i>Nấu ăn</span><span><i style="background:rgba(224,68,62,.35)"></i>Lệch giờ</span></div>
    ${notes.map(t => `<div class="small" style="margin-bottom:5px">${t}</div>`).join("")}</div>`;
}

function pageProfile(id) {
  const landlord = getLandlords().find(l => l.id === id);
  if (landlord) {
    const owned = getRentalListings().filter(r => r.owner === landlord.id);
    const pt = POSTER_TYPES[landlord.posterType];
    app.innerHTML = `<div class="container profile-hero">
      <a href="#/cho-thue" class="small">← Quay lại danh sách Cho thuê</a>
      <div class="card ph-card" style="margin-top:10px">
        ${avatar(landlord, "lg")}
        <div><h1>${esc(landlord.name)}</h1><div class="muted small" style="margin-bottom:8px">${pt.icon} ${pt.label} · 📍 ${esc(landlord.area)} · Tham gia ${landlord.joined}</div><div class="tags">${badges(landlord)}</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" id="btnRevL">✍️ Viết đánh giá</button><button class="btn btn-ghost btn-sm" id="btnRepL">🚩 Báo cáo</button></div>
      </div>
    </div>
    <div class="container detail-grid">
      <div style="display:grid;gap:20px">
        <div class="card card-pad"><h3>Giới thiệu & Chính sách phí</h3><p class="small muted">${esc(landlord.bio)}</p><div class="fee-strip"><span>💼 Phí dịch vụ: <b>${esc(landlord.brokerFee)}</b></span><span>📞 Hotline ẩn: <b>${esc(landlord.phone.slice(0, 7))}***</b></span></div></div>
        <div><h3 style="margin-bottom:12px">Tin đang cho thuê (${owned.length})</h3><div class="grid g2">${owned.map(roomCard).join("")}</div></div>
      </div>
      <div class="sticky-col"><div class="card card-pad"><h3>⭐ Đánh giá uy tín (${landlord.reviews.length})</h3>
        <div class="trust-box" style="margin-bottom:12px"><div class="trust-score">${landlord.trust.toFixed(1)}</div><div>${stars(landlord.trust)}<div class="xs muted">${landlord.stays} giao dịch thành công</div></div></div>
        ${landlord.reviews.map(v => `<div class="review"><div class="rv-head"><span>${esc(v.by)}</span><span class="badge b-verified">${esc(v.when)}</span></div><div class="stars xs">${"★".repeat(Math.round(v.stars))}</div>${esc(v.text)}</div>`).join("")}
      </div></div>
    </div>`;
    bindCardActions();
    $("#btnRevL").onclick = () => reviewModal("profile", landlord.id, landlord.name);
    $("#btnRepL").onclick = () => reportModal(landlord.name);
    return;
  }

  const p = getProfiles().find(x => x.id === id);
  if (!p) { location.hash = "#/o-ghep"; return; }
  const room = roomOf(p.id);
  const r = ME?.a ? Match.compute(ME, p) : null;
  const ins = r ? Match.insights(r, ME, p) : [];
  const ans = q => QUESTIONS.find(x => x.key === q).options[p.a[q] - 1];

  app.innerHTML = `<div class="container profile-hero">
    <div style="margin-bottom:10px"><a href="#/o-ghep" class="small">← Quay lại chuyên mục Ở ghép</a></div>
    <div class="card ph-card">
      ${avatar(p, "lg")}
      <div><h1>${esc(p.name)}, ${p.age}</h1><div class="muted small" style="margin-bottom:8px">${esc(p.job)} · 📍 ${esc(p.area)} · 💰 ${Match.fmtBudget(p.budget)}</div><div class="tags">${badges(p)}</div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" id="btnInvite">🤝 Mời ở ghép</button><a class="btn btn-ghost" href="#/chat/${p.id}">💬 Nhắn tin</a><button class="btn btn-ghost btn-sm" id="btnReportP">🚩</button></div>
    </div>
  </div>
  <div class="container detail-grid">
    <div style="display:grid;gap:20px">
      <div class="card card-pad"><span class="eyebrow">✨ Chỉ số Hợp Nhà 2 chiều</span>
        ${r ? `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><div class="md-ring">${ring(r.overall)}<div class="val"><div><b style="color:${r.overall < 55 ? "var(--red-600)" : "var(--blue-600)"}">${r.overall}%</b><small>Hợp Nhà</small></div></div></div>
          <div style="flex:1;min-width:220px"><h3>${r.overall >= 80 ? "Rất hợp – nên kết nối sớm! 💙" : r.overall >= 65 ? "Khá hợp – cần thỏa thuận vài điểm" : "Khó hợp – cân nhắc kỹ"}</h3><p class="small muted" style="margin:0">Trung bình nhân hai chiều, trọng số x3 và chặn điểm loại ≤35%.</p></div></div>
          <div class="two-way"><div><b>${r.aToB}%</b><span>Bạn → ${esc(p.name.split(" ").slice(-1)[0])}</span></div><div><b>${r.bToA}%</b><span>${esc(p.name.split(" ").slice(-1)[0])} → Bạn</span></div></div>
          <div class="radar-wrap">${radar(r.dims)}</div>`
          : `<div class="empty"><div style="font-size:2.2rem">🔒</div><h3>Xem bạn hợp với ${esc(p.name)} bao nhiêu %</h3><p class="small">Làm trắc nghiệm lối sống 2 phút hoặc đăng nhập tài khoản mẫu.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary" href="#/hop-nha">Làm trắc nghiệm</a><button class="btn btn-ghost" id="pfDemo">🔐 Đăng nhập mẫu</button></div></div>`}
      </div>
      ${r ? `<div class="card card-pad"><h3>🔍 Phân tích & gợi ý thỏa thuận</h3>${ins.map(i => `<div class="insight ${i.type}"><span class="ii">${i.icon}</span><div><b>${i.title}</b>${i.text}</div></div>`).join("") || '<p class="muted">Không có xung đột đáng kể.</p>'}<a class="btn btn-ghost btn-sm" href="#/thoa-thuan/${p.id}">📝 Tạo Thỏa thuận sống chung →</a></div>
      <div class="card card-pad"><h3>🕒 Mô phỏng 24h sống chung</h3>${daySimHtml(ME, p)}</div>` : ""}
      <div class="card card-pad"><h3>🧾 Hồ sơ lối sống</h3><p class="muted">${esc(p.bio)}</p>
        <div class="grid g2" style="gap:9px">${QUESTIONS.map(q => `<div class="small" style="display:flex;gap:10px;align-items:center;padding:10px;border-radius:11px;background:var(--blue-50)"><span style="font-size:1.25rem">${ans(q.key)[0]}</span><div><div class="xs muted">${DIMS[q.dim].label}${p.imp.includes(q.key) ? " · ⭐ x3" : ""}</div><b>${ans(q.key)[1]}</b></div></div>`).join("")}</div>
      </div>
    </div>
    <div class="sticky-col">
      ${room ? `<div class="card photo-card"><a href="#/phong/${room.id}" style="color:inherit;text-decoration:none"><div class="pc-img" style="height:145px"><img src="${esc(room.img)}" alt=""></div><div class="pc-body" style="padding:14px"><div class="xs muted">🏠 Phòng đang tìm ghép</div><b class="small">${esc(room.title)}</b><div style="color:var(--blue-700);font-weight:800">${vnd(listingPrice(room).val)}/người</div></div></a></div>` : ""}
      <div class="card card-pad"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">🛡️ Lý lịch tín nhiệm</h3><button class="btn btn-ghost btn-xs" id="btnRevP">✍️ Đánh giá</button></div>
        <div class="trust-box"><div class="trust-score">${p.trust ? p.trust.toFixed(1) : "–"}</div><div>${stars(p.trust)}<div class="xs muted">${p.stays} kỳ ở ghép · ${p.reviews.length} đánh giá</div></div></div>
        <div style="margin-top:12px">${p.reviews.map(v => `<div class="review"><div class="rv-head"><span>${esc(v.by)}</span><span class="badge b-verified">${esc(v.when)}</span></div><div class="stars xs">${"★".repeat(Math.round(v.stars))}</div>${esc(v.text)}</div>`).join("") || '<p class="small muted">Chưa có đánh giá.</p>'}</div>
      </div>
    </div>
  </div>`;
  $("#btnInvite").onclick = () => sendInviteModal(p, room);
  $("#btnRevP").onclick = () => reviewModal("profile", p.id, p.name);
  $("#btnReportP").onclick = () => reportModal("Tài khoản " + p.name);
  const pd = $("#pfDemo"); if (pd) pd.onclick = () => openAuthModal("login");
}

/* =========================================================
   5. CHI TIẾT CHỖ Ở (PHÂN BIỆT RÕ CHO THUÊ vs Ở GHÉP)
   ========================================================= */
function pageRoom(id) {
  const r = getAllListings().find(x => x.id === id);
  if (!r) { location.hash = "#/cho-thue"; return; }
  addRecent(r.id);
  const o = byId(r.owner) || DEMO_ME;
  const isShare = r.mode === "o-ghep";
  const isMine = ME && (r.owner === ME.id || r.owner === "me");
  const m = (isShare && ME?.a && o?.a && o.id !== ME.id) ? Match.compute(ME, o) : null;
  const pt = PROPERTY_TYPES[r.type] || PROPERTY_TYPES["phong-tro"];
  const poster = POSTER_TYPES[r.posterType] || POSTER_TYPES["chu-tro"];
  const pr = listingPrice(r);
  const fees = r.fees || { elec: "3.500đ/kWh", water: "18.000đ/m³", wifi: "100.000đ", parking: "Miễn phí" };
  const as = r.areaScores || { security: 90, floodFree: 92, quiet: 86, convenience: 90 };
  const areaRef = AREA_PRICE_INDEX.find(a => a.area === r.area);
  let galIdx = 0;

  app.innerHTML = `
  <div class="container" style="padding:22px 0 0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
    <a href="${isShare ? "#/o-ghep" : "#/cho-thue"}" class="small">← Quay lại mục ${isShare ? "Ở ghép" : "Cho thuê"}</a>
    <div style="display:flex;gap:7px;flex-wrap:wrap">
      <button class="btn btn-ghost btn-sm" id="btnCmpRoom">${isCompared(r.id) ? "⚖️ Đã chọn so sánh" : "⚖️ So sánh"}</button>
      <button class="btn btn-ghost btn-sm" id="btnSaveRoom">${isSaved(r.id) ? "❤️ Đã lưu" : "🤍 Lưu tin"}</button>
      <button class="btn btn-ghost btn-sm" id="btnReportRoom">🚩 Báo cáo</button>
    </div>
  </div>
  <div class="container detail-grid">
    <div style="display:grid;gap:20px">
      <div class="card" style="overflow:hidden">
        <div class="gal-main">
          <img id="galImg" src="${esc(r.gallery[0])}" alt="${esc(r.title)}" />
          <div style="position:absolute;top:14px;left:14px;right:14px;z-index:3;display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge ${poster.cls}" style="background:rgba(255,255,255,.95)">${poster.icon} ${poster.label}</span>
            <span class="badge b-verified" style="background:rgba(255,255,255,.95)">${pt.icon} ${pt.label}</span>
            ${r.video ? '<span class="badge b-room" style="background:rgba(255,255,255,.95)">🎥 Video xác minh</span>' : ""}
            ${r.field ? '<span class="badge b-field" style="background:rgba(255,255,255,.95)">📍 Thực địa</span>' : ""}
          </div>
          ${r.gallery.length > 1 ? `<button type="button" class="gal-arrow prev" id="galPrev">‹</button><button type="button" class="gal-arrow next" id="galNext">›</button>` : ""}
          <span class="badge b-dark" id="galCnt" style="position:absolute;left:14px;bottom:14px;z-index:3">📷 1 / ${r.gallery.length}</span>
          <div style="position:absolute;right:14px;bottom:14px;z-index:3;display:flex;gap:7px">
            <a class="btn btn-white btn-sm" id="dlGalImg" href="${esc(r.gallery[0])}" download="homie-phong-${esc(r.id)}-1.jpg" title="Tải ảnh đang xem">⬇️ Tải ảnh</a>
            <button type="button" class="btn btn-white btn-sm" id="playVid">▶ Video thực tế</button>
          </div>
        </div>
        <div class="gal-thumbs" id="galThumbs">${r.gallery.map((src, i) => `<img src="${esc(src)}" class="${i === 0 ? "on" : ""}" data-gi="${i}" alt="Ảnh ${i + 1}" />`).join("")}</div>
        <div class="card-pad">
          <h1 style="font-size:1.52rem">${esc(r.title)}</h1>
          <div class="meta" style="font-size:.87rem;margin-bottom:12px">
            <span>📍 ${esc(formatArea(r.area))}</span><span>🎓 ${esc(r.near)}</span><span>📐 ${r.size}m²</span><span>🕒 ${esc(r.postedAgo || "Mới")}</span>
            ${isShare ? `<span>👥 Cần ${r.slots}/${r.cap} (${r.gender === "nu" ? "Nữ" : r.gender === "nam" ? "Nam" : "Nam/Nữ"})</span>` : ""}
          </div>
          ${!isShare && r.brokerFee ? `<div class="insight ${r.posterType === "moi-gioi" ? "warn" : "good"}" style="padding:10px 13px;margin-bottom:12px"><span class="ii">${poster.icon}</span><div class="small"><b>Nguồn tin: ${poster.label}</b> · Chính sách phí: <b>${esc(r.brokerFee)}</b></div></div>` : ""}
          <p class="small muted">${esc(r.desc)}</p>
          <h4 class="xs muted" style="text-transform:uppercase;margin:16px 0 8px">💡 Bảng chi phí cố định & dịch vụ minh bạch</h4>
          <div class="table-wrap" style="border:0">
            <table class="fee-table">
              <thead><tr><th>Khoản chi phí</th><th>Đơn giá công khai</th><th>Chu kỳ tính</th><th>Ghi chú minh bạch</th></tr></thead>
              <tbody>
                <tr><td><b>⚡ Tiền điện</b></td><td style="color:var(--blue-700);font-weight:700">${esc(fees.elec)}</td><td>Hàng tháng</td><td class="xs muted">Theo đồng hồ riêng, chốt số có ảnh</td></tr>
                <tr><td><b>💧 Tiền nước</b></td><td style="color:var(--blue-700);font-weight:700">${esc(fees.water)}</td><td>Hàng tháng</td><td class="xs muted">Nước máy sạch, không phụ thu</td></tr>
                <tr><td><b>📶 Internet / Wifi</b></td><td style="color:var(--blue-700);font-weight:700">${esc(fees.wifi)}</td><td>Hàng tháng</td><td class="xs muted">Cáp quang riêng từng tầng</td></tr>
                <tr><td><b>🛵 Gửi xe</b></td><td style="color:var(--blue-700);font-weight:700">${esc(fees.parking)}</td><td>Hàng tháng</td><td class="xs muted">Camera 24/7 + khóa vân tay</td></tr>
                <tr><td><b>🔐 Tiền đặt cọc</b></td><td style="color:var(--green-600);font-weight:800">${vnd(r.deposit)}</td><td>1 lần khi ký HĐ</td><td class="xs muted">Hoàn 100% khi hết hạn báo trước 30 ngày</td></tr>
              </tbody>
            </table>
          </div>
          <h4 class="xs muted" style="text-transform:uppercase;margin:16px 0 8px">Tiện nghi có sẵn</h4>
          <div class="tags">${r.amen.map(a => `<span class="tag">✓ ${esc(a)}</span>`).join("")}</div>
        </div>
      </div>

      <!-- Tiện ích xung quanh (AI tóm tắt – thu gọn mặc định 2 nhóm) -->
      <div class="card card-pad" id="nearbyCard">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div>
            <h3 style="margin:0">✨ Tiện ích xung quanh (AI tóm tắt)</h3>
            <span class="xs muted">Tổng hợp bán kính 1,5km quanh ${esc(formatArea(r.area))}</span>
          </div>
          <span class="badge b-verified">${(NEARBY_PLACES[r.area] || NEARBY_PLACES["Linh Trung"]).length} nhóm tiện ích</span>
        </div>
        <div class="nb-grid" id="nearbyGrid"></div>
        <button type="button" class="btn btn-ghost btn-xs" id="toggleNearby" style="margin-top:10px"></button>
      </div>

      <!-- Bản đồ vị trí nhúng nội tuyến -->
      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <h3 style="margin:0">🗺️ Vị trí tương đối tại TP. Thủ Đức</h3>
          <button type="button" class="btn btn-ghost btn-xs" id="roomMidBtn">🎯 Tìm phòng ở giữa với bạn</button>
        </div>
        <div class="mini-map-box">
          <div class="mp-grid-bg"></div>
          ${MAP_LANDMARKS.slice(0, 6).map(lm => `<div class="mp-node" style="left:${lm.x}%;top:${lm.y}%;background:rgba(7,36,63,.76);font-size:.66rem">${lm.icon} ${esc(lm.name)}</div>`).join("")}
          <div class="mp-centroid" style="left:${r.coords?.x || 50}%;top:${r.coords?.y || 45}%;background:var(--blue-600);color:#fff" title="${esc(r.title)}">📍</div>
          <div style="position:absolute;left:12px;bottom:10px;background:rgba(255,255,255,.94);padding:5px 11px;border-radius:10px;font-size:.75rem;font-weight:700;color:var(--ink);box-shadow:var(--shadow-sm)">📍 ${esc(formatArea(r.area))} · ${esc(r.near)}</div>
        </div>
      </div>

      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <h3 style="margin:0">🌆 Đánh giá khu vực · ${esc(r.area)}</h3>
          ${areaRef ? `<span class="badge b-verified">Giá TB: ${areaRef.avg.toLocaleString("vi-VN")} tr/người</span>` : ""}
        </div>
        <div style="display:grid;gap:9px">${barRow("🛡️ An ninh", as.security)}${barRow("☔ Chống ngập", as.floodFree)}${barRow("🔇 Yên tĩnh", as.quiet)}${barRow("🛒 Tiện ích", as.convenience)}</div>
      </div>

      <div class="card card-pad">
        <h3>🧮 ${isShare ? "Máy tính tiết kiệm khi ở ghép" : "Ước tính chi phí thuê"}</h3>
        <div class="form-grid">
          <div class="field"><label>Tiền thuê / tháng</label><input class="input" id="cRent" type="number" step="100000" value="${r.rent}"></div>
          <div class="field"><label>Điện nước ước tính</label><input class="input" id="cUtil" type="number" step="50000" value="${r.util}"></div>
        </div>
        <div class="calc-out" id="calcOut"></div>
      </div>

      <div class="card card-pad">
        <h3>🧾 Kiểm duyệt QC3</h3>
        <ul class="verify-list">
          <li class="ok"><span class="vi">✓</span>Xác minh nguồn đăng rõ ràng: <b>${poster.label}</b></li>
          <li class="${r.video ? "ok" : "no"}"><span class="vi">${r.video ? "✓" : "–"}</span>Video quay trực tiếp không gian, WC và lối thoát hiểm</li>
          <li class="ok"><span class="vi">✓</span>Công khai giá thuê, tiền cọc (${vnd(r.deposit)}) & chính sách phí dịch vụ</li>
          <li class="ok"><span class="vi">✓</span>Xác nhận “còn trống” ${r.confirm === 0 ? "hôm nay" : r.confirm + " ngày trước"}</li>
        </ul>
      </div>

      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">⭐ Đánh giá (${r.reviews.length})</h3><button class="btn btn-ghost btn-xs" id="btnRevRoom">✍️ Viết đánh giá</button></div>
        ${r.reviews.map(v => `<div class="review"><div class="rv-head"><span>${esc(v.by)}</span><span class="badge b-verified">${esc(v.when)}</span></div><div class="stars xs">${"★".repeat(Math.round(v.stars))}</div>${esc(v.text)}</div>`).join("") || '<p class="small muted">Chưa có đánh giá cho tin này.</p>'}
      </div>
    </div>

    <div class="sticky-col">
      <div class="card card-pad">
        <span class="badge ${poster.cls}" style="margin-bottom:8px">${poster.icon} ${poster.label}</span>
        <div style="font-size:1.72rem;font-weight:800;color:var(--blue-700)">${vnd(pr.val)} <small class="small muted">${pr.unit}</small></div>
        <div class="xs muted" style="margin-bottom:14px">${isShare ? `Tổng ${vnd(r.rent)}/tháng chia ${r.cap} người · Cọc ${vnd(r.deposit)}` : `Cọc ${vnd(r.deposit)} · ${vnd(Math.round(r.rent / r.size))}/m²`}</div>
        ${isMine ? `<a class="btn btn-primary btn-block" href="#/tai-khoan">⚙️ Quản lý tin của bạn</a>`
          : isShare ? `<button class="btn btn-primary btn-block" id="btnRoomInv">🤝 Gửi lời mời ở ghép</button><a class="btn btn-ghost btn-block" style="margin-top:8px" href="#/chat/${o.id}">💬 Nhắn tin ẩn SĐT</a>`
          : `<button class="btn btn-primary btn-block" id="btnBookView">📅 Đặt lịch hẹn xem phòng</button><button class="btn btn-ghost btn-block" style="margin-top:8px" id="btnCallHost">📞 Hiện SĐT liên hệ (an toàn)</button>`}
        ${!isShare && r.type !== "mat-bang" ? `<button type="button" class="btn btn-yellow btn-block btn-sm" style="margin-top:8px" id="btnSplitRoom">🤝 Rủ bạn cùng thuê phòng này (Chia tiền)</button>` : ""}
        <button class="btn btn-ghost btn-block btn-sm" style="margin-top:8px" id="bookField">📍 Kiểm tra phòng ưu tiên (≤24h)</button>
        <a class="btn btn-ghost btn-block btn-sm" style="margin-top:8px" href="#/dich-vu">🚚 Đặt dịch vụ chuyển nhà / vệ sinh</a>
      </div>

      <div class="card card-pad">
        <h3>${isShare ? "Người đang thuê (tìm bạn ghép)" : poster.label}</h3>
        <a href="${isMine ? "#/tai-khoan" : "#/ho-so/" + o.id}" style="display:flex;gap:12px;align-items:center;color:inherit;text-decoration:none;margin-bottom:10px">${avatar(o)}<div><b>${esc(o.name)}</b><div class="xs muted">${esc(o.job)}</div><div class="xs">${stars(o.trust || 4.8)}</div></div></a>
        ${m ? `<div style="display:flex;align-items:center;gap:12px"><div class="match-pill ${level(m.overall)}">${m.overall}%<small>HỢP NHÀ</small></div><div class="small">${Object.entries(m.dims).sort((a, b) => a[1] - b[1]).slice(0, 1).map(([d, v]) => `Lưu ý: <b>${DIMS[d].label} (${v}%)</b>`).join("")}</div></div><a class="btn btn-ghost btn-sm btn-block" style="margin-top:10px" href="#/ho-so/${o.id}">Xem phân tích Hợp Nhà →</a>`
          : isShare && !isMine ? `<a class="btn btn-yellow btn-sm btn-block" href="#/hop-nha">✨ Xem % Hợp Nhà với ${esc(o.name)}</a>`
          : !isMine ? `<a class="btn btn-ghost btn-sm btn-block" href="#/ho-so/${o.id}">Xem hồ sơ & tin khác →</a>` : ""}
      </div>
    </div>
  </div>`;

  const setGal = i => {
    galIdx = (i + r.gallery.length) % r.gallery.length;
    $("#galImg").src = r.gallery[galIdx];
    $("#galCnt").textContent = `📷 ${galIdx + 1} / ${r.gallery.length}`;
    const dl = $("#dlGalImg");
    if (dl) { dl.href = r.gallery[galIdx]; dl.download = `homie-phong-${r.id}-${galIdx + 1}.jpg`; }
    $$("#galThumbs img").forEach((img, k) => img.classList.toggle("on", k === galIdx));
  };
  $$("#galThumbs img").forEach(img => img.onclick = () => setGal(+img.dataset.gi));
  const gp = $("#galPrev"); if (gp) gp.onclick = () => setGal(galIdx - 1);
  const gn = $("#galNext"); if (gn) gn.onclick = () => setGal(galIdx + 1);

  /* Tiện ích xung quanh thu gọn mặc định 2 nhóm */
  const nearbyList = NEARBY_PLACES[r.area] || NEARBY_PLACES["Linh Trung"];
  let nbExpanded = false;
  const renderNearby = () => {
    const shown = nbExpanded ? nearbyList : nearbyList.slice(0, 2);
    $("#nearbyGrid").innerHTML = shown.map(g => `<div class="nb-card"><b>${g.icon} ${esc(g.cat)}</b><ul>${g.items.map(it => `<li>${esc(it)}</li>`).join("")}</ul></div>`).join("");
    const btn = $("#toggleNearby");
    if (nearbyList.length <= 2) btn.hidden = true;
    else btn.textContent = nbExpanded ? "Thu gọn tiện ích ▴" : `Xem đủ ${nearbyList.length} nhóm tiện ích xung quanh ▾`;
  };
  renderNearby();
  $("#toggleNearby").onclick = () => { nbExpanded = !nbExpanded; renderNearby(); };
  $("#roomMidBtn").onclick = () => { if (typeof window.openMidpointModal === "function") window.openMidpointModal(); };

  const bsr = $("#btnSplitRoom");
  if (bsr) bsr.onclick = () => {
    try { sessionStorage.setItem("homie.prefillRoom", JSON.stringify(r)); } catch {}
    toast("🤝 Đã nạp thông tin phòng vào biểu mẫu Tìm bạn ở ghép!");
    location.hash = "#/dang-tin/o-ghep";
  };

  const calc = () => {
    const rent = +$("#cRent").value || 0, util = +$("#cUtil").value || 0, total = rent + util;
    $("#calcOut").innerHTML = isShare && r.cap > 1
      ? `<div><span class="xs muted">Ở một mình</span><b>${vnd(total)}</b></div><div><span class="xs muted">Ở ghép ${r.cap} người</span><b>${vnd(total / r.cap)}</b></div><div class="save" style="grid-column:1/-1"><span class="xs muted">Tiết kiệm / năm</span><b>${vnd((total - total / r.cap) * 12)}</b></div>`
      : `<div><span class="xs muted">Tổng / tháng</span><b>${vnd(total)}</b></div><div><span class="xs muted">Tháng đầu (+ cọc)</span><b>${vnd(total + r.deposit)}</b></div>`;
  };
  $("#cRent").oninput = $("#cUtil").oninput = calc; calc();

  $("#btnSaveRoom").onclick = () => { toggleSave(r.id); router(); };
  $("#btnCmpRoom").onclick = () => { toggleCompare(r.id); router(); };
  $("#btnReportRoom").onclick = () => reportModal("Tin: " + r.title);
  $("#btnRevRoom").onclick = () => reviewModal("room", r.id, r.title);
  const bri = $("#btnRoomInv"); if (bri) bri.onclick = () => sendInviteModal(o, r);
  const bbv = $("#btnBookView"); if (bbv) bbv.onclick = () => bookViewingModal(r, o);
  const bch = $("#btnCallHost"); if (bch) bch.onclick = () => {
    if (!ME) return openAuthModal("login", "Đăng nhập để xem số điện thoại liên hệ của người cho thuê.");
    modal(`<h3>📞 Liên hệ ${esc(o.name)}</h3><p class="small muted">${poster.icon} ${poster.label} · ${esc(r.brokerFee || "")}</p>
      <div class="card card-pad center" style="background:var(--blue-50);box-shadow:none;margin-bottom:12px"><div style="font-size:1.5rem;font-weight:800;color:var(--blue-700)">${esc(o.phone || "0912 345 678")}</div><div class="xs muted">Số điện thoại đã xác thực OTP trên HOMIE</div></div>
      <div class="insight warn" style="font-size:.8rem"><span class="ii">⚠️</span><div><b>Không chuyển khoản giữ chỗ</b> trước khi xem phòng trực tiếp và ký hợp đồng.</div></div>
      <button class="btn btn-primary btn-block" data-close>Đóng</button>`);
  };
  $("#playVid").onclick = () => modal(`<h3>🎥 Video xác minh chỗ ở</h3><div style="position:relative;border-radius:14px;overflow:hidden;height:240px"><img src="${esc(r.img)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.65)"><div style="position:absolute;inset:0;display:grid;place-items:center;color:#fff;text-align:center"><div><div style="font-size:3rem">▶</div><div class="small"><b>Video do Chuyên viên HOMIE ghi trực tiếp</b><br>(Bản demo minh họa)</div></div></div></div><button class="btn btn-primary btn-block" style="margin-top:12px" data-close>Đóng</button>`);
  $("#bookField").onclick = () => {
    if (!ME || !isVerified(ME)) {
      modal(`<h3>📍 Kiểm tra phòng ưu tiên (≤24h)</h3><p class="muted small">Dành cho tài khoản HOMIE Verified.</p><div style="display:grid;gap:8px"><a class="btn btn-primary btn-block" href="#/xac-thuc" data-close>Xác thực 3 lớp</a><button class="btn btn-yellow btn-block" id="bfDemo">⚡ Bật Verified (Demo)</button></div>`);
      $("#bfDemo").onclick = () => { closeModal(); quickDemoVerify(); };
      return;
    }
    toast("📍 Đã đặt kiểm tra phòng ưu tiên (báo cáo trong ≤24h)!");
  };
}

/* =========================================================
   6. XÁC THỰC 3 LỚP & BẢNG GIÁ (CẬP NHẬT MINH BẠCH CHỦ TRỌ & MÔI GIỚI)
   ========================================================= */
function pageVerify() {
  const l1 = !!ME, l2 = isVerified(ME), l3 = ME?.roomVerified;
  app.innerHTML = `<div class="container" style="padding:34px 0 70px">
    <div class="section-head"><span class="eyebrow">🛡️ Xác minh & Bảo mật dữ liệu</span>
      <h1 style="font-size:2.1rem">Xác thực 3 lớp – người thật, phòng thật</h1>
      <p class="muted">HOMIE <b>không chụp, không lưu ảnh CCCD</b> – chỉ đối chiếu trực tiếp qua video 10–15’ tuân thủ Luật 91/2025 & NĐ 356/2025.</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">
        ${!l2 ? '<button class="btn btn-yellow btn-sm" id="quickVerDemo">⚡ Kích hoạt Verified nhanh (Demo)</button>' : '<span class="badge b-verified" style="padding:8px 14px">✓ Tài khoản đã là HOMIE Verified</span>'}
        <a class="btn btn-ghost btn-sm" href="#/bang-gia">💳 Bảng giá & Lộ trình</a>
      </div>
    </div>
    <div class="layers">
      <div class="card layer ${l1 ? "done" : ""}"><div class="lv">Lớp 1 · Miễn phí</div><h3>OTP SĐT + Email</h3><p class="small muted">Xác thực SĐT & email trường/cá nhân. Phân rõ vai trò Thành viên hoặc Chủ trọ/Môi giới.</p>${l1 ? '<span class="badge b-basic">✓ Hoàn tất</span>' : '<button class="btn btn-primary btn-sm" id="doL1">Xác thực OTP</button>'}</div>
      <div class="card layer ${l2 ? "done" : ""}"><div class="lv">Lớp 2 · Gói Verified (150k)</div><h3>Phỏng vấn video 10–15’</h3><p class="small muted">Đối chiếu giấy tờ bản gốc trực tiếp – <b>0 lưu ảnh CCCD</b>. Mở chat ẩn SĐT & Video 3 bên.</p>${l2 ? '<span class="badge b-verified">✓ Verified</span>' : `<button class="btn btn-yellow btn-sm" id="doL2" ${l1 ? "" : "disabled"}>Đặt lịch · 150.000đ</button>`}</div>
      <div class="card layer ${l3 ? "done" : ""}"><div class="lv">Lớp 3 · Người có phòng / Chủ trọ</div><h3>Video xác minh chỗ ở</h3><p class="small muted">Quay video phòng 15–20’ + giấy tờ/ủy quyền cho thuê (che thông tin nhạy cảm).</p>${l3 ? '<span class="badge b-room">🎥 Đã xác minh</span>' : `<button class="btn btn-ghost btn-sm" id="doL3" ${l2 ? "" : "disabled"}>Gửi video phòng</button>`}</div>
    </div>
    <div class="card card-pad" style="margin-top:24px"><h3>5 chốt kiểm soát chất lượng (QC)</h3>
      <div class="qc-flow">
        <div class="qc"><b>QC1</b>Kỹ thuật & pháp lý đạt chuẩn</div>
        <div class="qc"><b>QC2</b>Xác minh danh tính người dùng, chủ trọ & môi giới</div>
        <div class="qc"><b>QC3</b>Tin đúng thực tế, nhãn nguồn đăng & phí công khai</div>
        <div class="qc"><b>QC4</b>Chat ẩn SĐT + cảnh báo từ khóa cọc</div>
        <div class="qc"><b>QC5</b>Đánh giá 2 chiều D+7/D+30 & đối tác ≥3,5★</div>
      </div>
    </div>
  </div>`;
  const qvd = $("#quickVerDemo"); if (qvd) qvd.onclick = quickDemoVerify;
  const b1 = $("#doL1"); if (b1) b1.onclick = () => openAuthModal("login");
  const b2 = $("#doL2"); if (b2) b2.onclick = () => slotModal("📹 Đặt lịch phỏng vấn xác minh", "10–15 phút qua video – <b>0 lưu ảnh CCCD</b>.", () => { ME.tier = "verified"; saveMe(); toast("🎉 Đã hoàn tất HOMIE Verified (mô phỏng)!"); router(); });
  const b3 = $("#doL3"); if (b3) b3.onclick = () => { ME.roomVerified = true; saveMe(); toast("🎥 Đã cập nhật xác minh phòng!"); router(); };
}

function pagePricing() {
  app.innerHTML = `<div class="container" style="padding:34px 0 70px">
    <div class="section-head"><span class="eyebrow">Gói dịch vụ minh bạch</span><h1 style="font-size:2.1rem">Khám phá miễn phí. Nâng cấp khi cần <span class="hl">an toàn & nổi bật</span>.</h1></div>
    <div class="grid g3">
      <div class="card price-card"><h3>Miễn phí</h3><div class="price">0đ</div><p class="small muted">Tài khoản Cơ bản</p>
        <ul class="ul-check"><li>Xem toàn bộ tin Cho thuê & Ở ghép</li><li>Bản đồ giá, so sánh phòng & Trợ lý AI</li><li>Đo Chỉ số Hợp Nhà 2 chiều</li><li>Đăng tin cơ bản (qua duyệt QC3)</li><li class="no">Chat trực tiếp ẩn SĐT</li></ul>
        <a class="btn btn-ghost btn-block" href="#/o-ghep">Bắt đầu miễn phí</a></div>
      <div class="card price-card featured"><span class="ribbon">Phổ biến nhất</span><h3>HOMIE Verified</h3><div class="price">150k <small>/gói</small></div><p class="small muted">Dành cho người ở ghép an toàn</p>
        <ul class="ul-check"><li>Phỏng vấn video xác minh (0 lưu CCCD)</li><li>Chat ẩn SĐT + radar cảnh báo cọc</li><li>Video 3 bên với Host & Thỏa thuận sống chung</li><li>Kiểm tra phòng ưu tiên ≤24h</li><li>Tặng 5 thùng carton khi đặt Chuyển Trọ</li></ul>
        <a class="btn btn-primary btn-block" href="#/xac-thuc">Nâng cấp ngay</a></div>
      <div class="card price-card"><h3>Chủ trọ & Môi giới</h3><div class="price" style="font-size:1.55rem">Từ 299k<small>/tháng</small></div><p class="small muted">Đối tác cho thuê xác thực</p>
        <ul class="ul-check"><li>Nhãn riêng: 🏠 Chính chủ / 💼 Môi giới xác thực</li><li>Quản lý nhiều tin & lịch hẹn xem phòng</li><li>Hỗ trợ quay video xác minh thực tế</li><li>Bắt buộc công khai giá & phí minh bạch</li></ul>
        <a class="btn btn-ghost btn-block" href="#/dang-tin/cho-thue">Đăng tin cho thuê →</a></div>
    </div>
  </div>`;
}
