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
function toast(msg) { const t = $("#toast"); t.innerHTML = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 3300); }
function modal(html, wide = false) {
  const m = $("#modal"); m.innerHTML = `<div class="modal-box ${wide ? "wide" : ""}">${html}</div>`; m.hidden = false;
  m.onclick = e => { if (e.target === m || e.target.closest("[data-close]")) closeModal(); };
}
function closeModal() { $("#modal").hidden = true; $("#modal").innerHTML = ""; }
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeModal(); const d = $("#aiDrawer"); if (d) d.hidden = true; } });

/* ---------------- Thanh thông báo, Banner Admin & Header ---------------- */
function renderAnnounce() {
  const bar = $("#announceBar");
  const txt = store.get("announcement", SEED_ANNOUNCEMENT);
  if (!txt || sessionStorage.getItem("homie.annClosed")) { bar.hidden = true; return; }
  bar.hidden = false;
  bar.innerHTML = `<span>${esc(txt)}</span><button id="closeAnn" title="Ẩn">✕</button>`;
  $("#closeAnn").onclick = () => { sessionStorage.setItem("homie.annClosed", "1"); bar.hidden = true; };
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
}
const renderUserChip = renderAuthChrome;
$("#burger").onclick = () => $("#nav").classList.toggle("open");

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
  const [, name = "", param] = location.hash.replace(/^#/, "").split("/");
  (routes[name] || pageHome)(param);
  const navKey = name === "an-toan" ? "ho-tro" : name === "kham-pha" ? "cho-thue" : name === "hop-nha" ? "o-ghep" : name;
  $$("#nav a").forEach(a => a.classList.toggle("active", a.dataset.nav === navKey));
  $("#nav").classList.remove("open");
  window.scrollTo(0, 0);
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
        <div class="meta"><span>📍 ${esc(r.area)}</span><span>🎓 ${esc(r.near)}</span></div>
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
   1. TRANG CHỦ GỌN ĐẸP, TÁCH RÕ CHO THUÊ & Ở GHÉP, 0 TÊN ĐỐI THỦ
   ========================================================= */
let heroDemoId = "p9";
let homeRentTab = "all";

function pageHome() {
  const rentals = getRentalListings();
  const shares = getShareListings();
  const allPublic = getPublicListings();
  const profiles = getProfiles().filter(p => p.status !== "locked");

  const demoA = (ME && ME.a) ? ME : DEMO_ME;
  const demoChoices = [profiles.find(p => p.id === "p9"), profiles.find(p => p.id === "p1"), profiles.find(p => p.id === "p6")].filter(Boolean);
  const demoB = demoChoices.find(p => p.id === heroDemoId) || demoChoices[0];
  const r = Match.compute(demoA, demoB);
  const isDeal = r.dealbreakers.length > 0;

  const spotlight = rentals.find(x => x.id === "c1") || rentals[0];
  let rentGrid = rentals.filter(x => homeRentTab !== "all" || x.id !== spotlight?.id);
  if (homeRentTab === "chu-tro") rentGrid = rentals.filter(x => x.posterType === "chu-tro" || x.posterType === "quan-ly");
  else if (homeRentTab === "moi-gioi") rentGrid = rentals.filter(x => x.posterType === "moi-gioi");
  else if (homeRentTab === "video") rentGrid = rentals.filter(x => x.video);
  rentGrid = rentGrid.slice(0, 4);

  const countRentType = t => rentals.filter(x => x.type === t).length;
  const recentRooms = getRecentIds().map(id => allPublic.find(x => x.id === id)).filter(Boolean);
  const newestSide = [...allPublic].sort((a, b) => (a.postedHours || 99) - (b.postedHours || 99)).slice(0, 4);

  app.innerHTML = `
  <!-- HERO ẢNH NỀN TOÀN CẢNH -->
  <section class="hero-photo">
    <div class="container hero-inner">
      <div class="hero-pill">🏡 Cụm ĐH TP. Thủ Đức · Xác thực 3 lớp · 0 lưu ảnh CCCD</div>
      <h1>Tìm Chỗ Ở Thật,<br><span class="hl-y">Ghép Bạn Hợp Tính</span> Từ Gốc</h1>
      <p class="lead">Tách biệt rõ ràng hai nhu cầu: <b>Cho thuê phòng/nhà minh bạch</b> từ chủ trọ & đối tác xác thực, và <b>Tìm bạn ở ghép hợp lối sống</b> qua Chỉ số Hợp Nhà 2 chiều.</p>
      <div class="hero-actions">
        <a class="btn btn-white" href="#/cho-thue">🔑 Xem phòng cho thuê</a>
        <a class="btn btn-yellow" href="#/o-ghep">🤝 Tìm bạn ở ghép</a>
        <a class="btn btn-glass" href="#/dang-tin">➕ Đăng tin miễn phí</a>
      </div>

      <!-- Cầu nối Matching 2 chiều tương tác -->
      <div class="match-bridge-wrap">
        <div class="mb-top">
          <span>Thử đo Chỉ số Hợp Nhà 2 chiều với:</span>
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
      </div>
    </div>
  </section>

  <!-- THANH TÌM KIẾM NỔI (TÁCH RÕ CHO THUÊ vs Ở GHÉP) -->
  <div class="container hero-float-search">
    <div class="hfs-card">
      <div class="hfs-modes">
        <button type="button" class="on" data-hmode="cho-thue">🔑 Cho thuê (Chủ trọ / Môi giới)</button>
        <button type="button" data-hmode="share-rooms">🤝 Phòng tìm người ở ghép</button>
        <button type="button" data-hmode="share-people">👥 Hồ sơ bạn cùng đi thuê</button>
      </div>
      <div class="hfs-top">
        <input class="input" id="hsKw" placeholder="🔍 Tìm theo tên đường, gần trường ĐH, máy lạnh, gác gỗ, ban công…" />
        <button type="button" class="btn btn-primary" id="hsGo">Tìm kiếm</button>
      </div>
      <div class="hfs-filters">
        <select class="input" id="hsArea">
          <option value="">📍 Tất cả khu vực (Thủ Đức)</option>
          ${AREAS.map(a => `<option>${a}</option>`).join("")}
        </select>
        <select class="input" id="hsSchool">
          <option value="">🎓 Gần trường Đại học</option>
          ${UNIVERSITIES.map(u => `<option>${u}</option>`).join("")}
        </select>
        <select class="input" id="hsMax">
          <option value="15000000">💰 Mức giá: Tất cả</option>
          <option value="2000000">Dưới 2 triệu</option>
          <option value="3500000">Dưới 3,5 triệu</option>
          <option value="6000000">Dưới 6 triệu</option>
          <option value="10000000">Dưới 10 triệu</option>
        </select>
        <select class="input" id="hsType">
          <option value="">🏢 Loại hình: Tất cả</option>
          ${Object.entries(PROPERTY_TYPES).map(([k, v]) => `<option value="${k}">${v.icon} ${v.label}</option>`).join("")}
        </select>
      </div>
    </div>
  </div>

  <!-- DOCK 8 DANH MỤC ICON -->
  <div class="container" style="margin-bottom:24px">
    <div class="cat-dock">
      <a href="#/cho-thue" class="cd-item" data-jrent="type:phong-tro"><div class="cd-ico">🛏️</div><b>Phòng trọ</b><small>${countRentType("phong-tro")} tin thuê</small></a>
      <a href="#/cho-thue" class="cd-item" data-jrent="type:can-ho"><div class="cd-ico">🏢</div><b>Căn hộ</b><small>${countRentType("can-ho")} tin thuê</small></a>
      <a href="#/cho-thue" class="cd-item" data-jrent="type:nha-nguyen-can"><div class="cd-ico">🏡</div><b>Nhà nguyên căn</b><small>${countRentType("nha-nguyen-can")} tin thuê</small></a>
      <a href="#/cho-thue" class="cd-item" data-jrent="type:mat-bang"><div class="cd-ico">🏪</div><b>Mặt bằng</b><small>${countRentType("mat-bang")} tin thuê</small></a>
      <a href="#/o-ghep" class="cd-item" data-jshare="rooms"><div class="cd-ico">🤝</div><b>Phòng ở ghép</b><small>${shares.length} phòng</small></a>
      <a href="#/o-ghep" class="cd-item" data-jshare="people"><div class="cd-ico">👥</div><b>Bạn ở ghép</b><small>${profiles.length} hồ sơ</small></a>
      <a href="#/cho-thue" class="cd-item" data-jrent="view:map"><div class="cd-ico">🗺️</div><b>Bản đồ giá</b><small>Tương tác</small></a>
      <a href="#/dich-vu" class="cd-item"><div class="cd-ico">🚚</div><b>Dịch vụ nhà</b><small>≥ 3,5★</small></a>
    </div>
  </div>

  <!-- KHU VỰC 1: CHO THUÊ CHỖ Ở (TIN TỪ CHỦ TRỌ / QUẢN LÝ / MÔI GIỚI XÁC THỰC) -->
  <section style="padding-top:10px">
    <div class="container home-feed">
      <div>
        <div class="toolbar">
          <div>
            <span class="eyebrow">🔑 Mục 1 · Cho thuê chỗ ở</span>
            <h2 style="margin:0;font-size:1.52rem">Tin cho thuê từ Chủ trọ & Đối tác xác thực</h2>
            <p class="xs muted" style="margin:3px 0 0">Gắn nhãn minh bạch <b>Chính chủ · Quản lý · Môi giới xác thực</b> & công khai phí ngay trên tin</p>
          </div>
          <div class="tabs">
            <button type="button" class="${homeRentTab === "all" ? "on" : ""}" data-hrt="all">✨ Đề xuất</button>
            <button type="button" class="${homeRentTab === "chu-tro" ? "on" : ""}" data-hrt="chu-tro">🏠 Chính chủ</button>
            <button type="button" class="${homeRentTab === "moi-gioi" ? "on" : ""}" data-hrt="moi-gioi">💼 Môi giới</button>
            <button type="button" class="${homeRentTab === "video" ? "on" : ""}" data-hrt="video">🎥 Có video</button>
          </div>
        </div>

        ${homeRentTab === "all" && spotlight ? `
        <!-- Thẻ Spotlight 3 ảnh đã khóa cứng khung, 0% tràn chữ -->
        <article class="card collage-card">
          <a href="#/phong/${spotlight.id}" style="color:inherit;text-decoration:none;display:block">
            <div class="collage-grid">
              <div class="cg-main"><img src="${esc(spotlight.gallery[0])}" alt="${esc(spotlight.title)}" /></div>
              <div class="collage-sub">
                <div class="cg-cell"><img src="${esc(spotlight.gallery[1] || spotlight.img)}" alt="Khu bếp" /></div>
                <div class="cg-cell"><img src="${esc(spotlight.gallery[2] || spotlight.img)}" alt="Nhà vệ sinh" /></div>
              </div>
              <div class="vip-ribbon">
                <span class="badge" style="background:var(--yellow-500);color:var(--blue-950)">⭐ NỔI BẬT · QC3</span>
                <span class="badge b-room" style="background:rgba(255,255,255,.95)">🏠 Chủ trọ chính chủ</span>
                <span class="badge b-verified" style="background:rgba(255,255,255,.95)">🎥 Video xác minh</span>
              </div>
            </div>
            <div class="card-pad" style="padding:16px 20px;background:#fff;position:relative;z-index:2">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px">
                <span style="font-size:1.28rem;font-weight:800;color:var(--blue-700)">${vnd(spotlight.rent)} <small class="xs muted">/tháng</small></span>
                <span class="badge b-verified">📐 ${spotlight.size}m² · 📍 ${esc(spotlight.area)} · 🎓 ${esc(spotlight.near)}</span>
              </div>
              <h3 style="font-size:1.1rem;margin-bottom:6px">${esc(spotlight.title)}</h3>
              <p class="small muted" style="margin-bottom:10px">${esc(spotlight.desc)}</p>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
                <div class="fee-strip"><span>⚡ ${esc(spotlight.fees.elec)}</span><span>💧 ${esc(spotlight.fees.water)}</span><span>🛵 ${esc(spotlight.fees.parking)}</span></div>
                <span class="xs" style="color:var(--blue-700);font-weight:700">Xem chi tiết & Đặt lịch xem →</span>
              </div>
            </div>
          </a>
          <div class="card-acts">
            <button type="button" class="act-icon ${isCompared(spotlight.id) ? "cmp-on" : ""}" data-cmp="${spotlight.id}" title="So sánh">⚖️</button>
            <button type="button" class="act-icon ${isSaved(spotlight.id) ? "saved" : ""}" data-save="${spotlight.id}" title="Lưu tin">${isSaved(spotlight.id) ? "❤️" : "🤍"}</button>
          </div>
        </article>` : ""}

        <div class="grid g2">${rentGrid.map(roomCard).join("")}</div>

        <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-primary btn-sm" href="#/cho-thue">Xem toàn bộ ${rentals.length} tin Cho thuê →</a>
          <a class="btn btn-ghost btn-sm" href="#/dang-tin/cho-thue">➕ Đăng tin cho thuê (Chủ trọ / Môi giới)</a>
        </div>
      </div>

      <!-- SIDEBAR TRA CỨU NHANH -->
      <aside class="sticky-col">
        <div class="card side-box">
          <h3>💰 Khoảng giá cho thuê</h3>
          <div class="quick-links">
            <a href="#/cho-thue" data-qprice="0:3500000">Dưới 3,5 triệu</a>
            <a href="#/cho-thue" data-qprice="3500000:5000000">Từ 3,5 – 5 triệu</a>
            <a href="#/cho-thue" data-qprice="5000000:7000000">Từ 5 – 7 triệu</a>
            <a href="#/cho-thue" data-qprice="7000000:10000000">Từ 7 – 10 triệu</a>
            <a href="#/cho-thue" data-qprice="10000000:15000000">Trên 10 triệu</a>
            <a href="#/o-ghep" data-jshare="rooms">Ở ghép 1,5 – 3tr</a>
          </div>
          <h3 style="margin-top:16px">📐 Theo diện tích</h3>
          <div class="quick-links">
            <a href="#/cho-thue" data-qsize="0">Dưới 25 m²</a>
            <a href="#/cho-thue" data-qsize="25">Từ 25 m²</a>
            <a href="#/cho-thue" data-qsize="35">Từ 35 m²</a>
            <a href="#/cho-thue" data-qsize="50">Từ 50 m²</a>
            <a href="#/cho-thue" data-qsize="70">Rộng ≥ 70 m²</a>
          </div>
        </div>

        <div class="card side-box">
          <h3>📊 Giá thuê tham khảo / khu vực</h3>
          <p class="xs muted" style="margin-bottom:10px">Mức trung bình / người giúp tránh thuê hớ:</p>
          ${AREA_PRICE_INDEX.map(a => `
            <div class="pi-row">
              <a href="#/cho-thue" data-qarea="${esc(a.area)}" style="color:var(--ink);font-weight:700">${esc(a.area.replace(" (gần KTX)", ""))}</a>
              <span><b style="color:var(--blue-700)">${a.avg.toLocaleString("vi-VN")} tr</b> <small style="color:var(--green-600)">${a.trend}</small></span>
              <div class="pi-track"><i style="width:${Math.round(a.avg / 3.6 * 100)}%"></i></div>
            </div>`).join("")}
        </div>

        <div class="card side-box">
          <h3>🆕 Tin mới đăng</h3>
          ${newestSide.map(x => `
            <a class="mini-room" href="#/phong/${x.id}">
              <img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy" />
              <div>
                <b>${esc(x.title)}</b>
                <div class="mr-price">${vnd(listingPrice(x).val)}${x.mode === "o-ghep" ? "/ng" : "/th"}</div>
                <div class="xs muted">${x.mode === "o-ghep" ? "🤝 Ở ghép" : "🔑 Cho thuê"} · ${esc(x.postedAgo || "Mới")}</div>
              </div>
            </a>`).join("")}
        </div>

        ${recentRooms.length ? `
        <div class="card side-box">
          <h3>🕘 Bạn vừa xem gần đây</h3>
          ${recentRooms.map(x => `
            <a class="mini-room" href="#/phong/${x.id}">
              <img src="${esc(x.img)}" alt="${esc(x.title)}" loading="lazy" />
              <div><b>${esc(x.title)}</b><div class="mr-price">${vnd(listingPrice(x).val)}</div></div>
            </a>`).join("")}
        </div>` : ""}
      </aside>
    </div>
  </section>

  <!-- KHU VỰC 2: TÌM NGƯỜI Ở GHÉP & MATCHING (TÁCH RIÊNG BIỆT) -->
  <section style="background:#fff;border-top:1px solid var(--line);border-bottom:1px solid var(--line)">
    <div class="container">
      <div class="toolbar">
        <div>
          <span class="eyebrow" style="background:var(--purple-100);color:var(--purple-600)">🤝 Mục 2 · Tìm người ở ghép (Matching)</span>
          <h2 style="margin:0">Phòng cần tìm bạn ghép & Hồ sơ hợp tính</h2>
          <p class="xs muted" style="margin:3px 0 0">Do <b>người đang thuê</b> đăng tải (tách riêng với tin chủ trọ) · Gắn <b>Chỉ số Hợp Nhà 2 chiều</b></p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-primary btn-sm" href="#/hop-nha">✨ Đo % Hợp Nhà (2 phút)</a>
          <a class="btn btn-ghost btn-sm" href="#/o-ghep">Mở chuyên mục Ở ghép →</a>
        </div>
      </div>

      <h3 class="small muted" style="text-transform:uppercase;letter-spacing:.05em;margin-bottom:12px">🏠 Phòng đang tìm thêm bạn ở cùng (${shares.length})</h3>
      <div class="grid g3" style="margin-bottom:24px">${shares.slice(0, 3).map(roomCard).join("")}</div>

      <h3 class="small muted" style="text-transform:uppercase;letter-spacing:.05em;margin-bottom:12px">👥 Bạn đang tìm phòng để cùng đi thuê (${profiles.length})</h3>
      <div class="grid g3">${profiles.filter(p => isVerified(p)).slice(0, 3).map(personCard).join("")}</div>
    </div>
  </section>

  <!-- KHU VỰC NỔI BẬT -->
  <section>
    <div class="container">
      <div class="toolbar">
        <div><span class="eyebrow">📍 Khám phá theo phường</span><h2 style="margin:0">Khu vực thuê trọ sôi động tại TP. Thủ Đức</h2></div>
        <a class="btn btn-ghost btn-sm" href="#/cho-thue" data-jrent="view:map">Mở bản đồ tương tác →</a>
      </div>
      <div class="grid g4">
        ${AREA_PRICE_INDEX.slice(0, 4).map(a => `
          <a href="#/cho-thue" class="area-card" data-qarea="${esc(a.area)}">
            <img src="${esc(a.img)}" alt="${esc(a.area)}" loading="lazy" />
            <div>
              <span class="badge" style="background:var(--yellow-500);color:var(--blue-950);margin-bottom:6px">TB ${a.avg.toLocaleString("vi-VN")} tr/ng</span>
              <b>${esc(a.area)}</b>
              <span>${esc(a.note)}</span>
            </div>
          </a>`).join("")}
      </div>
    </div>
  </section>

  <!-- 6 CAM KẾT CỐT LÕI CỦA HOMIE (NỀN ẢNH SINH VIÊN – 0 TÊN ĐỐI THỦ) -->
  <section style="padding-top:0">
    <div class="container unique-photo">
      <div class="section-head" style="margin-bottom:28px">
        <span class="eyebrow">⭐ 6 cam kết an toàn từ HOMIE</span>
        <h2>Không chỉ là tin đăng.<br>HOMIE bảo vệ bạn <span style="color:var(--yellow-400)">từ lúc tìm đến khi dọn vào</span>.</h2>
        <p class="muted">Thiết kế chuyên biệt để loại bỏ tin mập mờ, rủi ro cọc và xung đột lối sống khi sống chung.</p>
      </div>
      <div class="grid g3">
        ${[
          ["Tách biệt & Minh bạch nguồn tin", "Tin Cho thuê gắn nhãn rõ Chính chủ / Quản lý / Môi giới xác thực (kèm phí); tin Ở ghép tách riêng 100%."],
          ["Chỉ số Hợp Nhà 2 chiều", "Đo % hợp trên 8 trục lối sống có trọng số x3 và chặn điểm loại (hút thuốc/thú cưng ≤35%)."],
          ["Mô phỏng 24h sống chung", "So sánh lịch ngủ, dậy, giờ phòng tắm & nấu ăn để phát hiện xung đột sinh hoạt trước khi dọn vào."],
          ["Xác thực 3 lớp · 0 lưu CCCD", "OTP + phỏng vấn video trực tiếp (không chụp, không lưu ảnh CCCD) + video phòng & kiểm tra thực địa."],
          ["Chat ẩn SĐT + Radar cọc", "Che số điện thoại tự động, cảnh báo đỏ ngay khi xuất hiện từ khóa chuyển khoản, đặt cọc, giữ chỗ."],
          ["Đồng hành sau dọn vào", "Thỏa thuận sống chung tự sinh, nút “Tôi đã an toàn”, Lý lịch tín nhiệm D+7/D+30, xử lý khẩn ≤2h."],
        ].map((x, i) => `<div class="u-item"><h3><span class="num">${i + 1}</span>${x[0]}</h3><p>${x[1]}</p></div>`).join("")}
      </div>
    </div>
  </section>

  <!-- DỊCH VỤ HỖ TRỢ & CẨM NANG -->
  <section style="padding-top:0">
    <div class="container">
      <div class="toolbar">
        <div><span class="eyebrow">🛠️ Dịch vụ hỗ trợ dọn nhà</span><h2 style="margin:0">Đối tác niêm yết giá chuẩn ≥3,5★</h2></div>
        <a class="btn btn-ghost btn-sm" href="#/dich-vu">Xem & Đặt lịch →</a>
      </div>
      <div class="grid g4">
        ${Object.entries(SERVICE_CATS).map(([k, v]) => `
          <a href="#/dich-vu" class="card photo-card">
            <div class="pc-img"><img src="${esc(v.img)}" alt="${esc(v.label)}" loading="lazy" /></div>
            <div class="pc-body">
              <span class="badge b-room" style="align-self:flex-start">${v.icon} Đối tác xác minh</span>
              <h3 style="margin:2px 0 0">${v.label}</h3>
              <p class="xs muted" style="margin:0">${esc(v.sub)}</p>
            </div>
          </a>`).join("")}
      </div>
    </div>
  </section>

  <section style="padding-top:0">
    <div class="container">
      <div class="toolbar">
        <div><span class="eyebrow">📚 Kinh nghiệm hữu ích</span><h2 style="margin:0">Cẩm nang thuê trọ & ở ghép an toàn</h2></div>
        <a class="btn btn-ghost btn-sm" href="#/cam-nang">Xem tất cả →</a>
      </div>
      <div class="grid g3">
        ${BLOG_POSTS.slice(0, 3).map(b => `
          <a href="#/cam-nang" class="card photo-card" data-open-blog="${b.id}">
            <div class="pc-img"><img src="${esc(b.img)}" alt="${esc(b.title)}" loading="lazy" /></div>
            <div class="pc-body">
              <div style="display:flex;justify-content:space-between;align-items:center"><span class="badge b-verified">${esc(b.tag)}</span><span class="xs muted">${b.readTime}</span></div>
              <h3 style="font-size:.95rem;margin:2px 0 0">${esc(b.title)}</h3>
              <p class="xs muted" style="margin:0">${esc(b.excerpt)}</p>
            </div>
          </a>`).join("")}
      </div>
    </div>
  </section>

  <!-- CTA KÉP CUỐI TRANG -->
  <section style="padding-top:0">
    <div class="container">
      <div class="cta-photo">
        <div>
          <h2>Bạn là Chủ trọ cần cho thuê hay Sinh viên tìm bạn ở ghép?</h2>
          <p>Chọn đúng nhu cầu của bạn — đăng tin nhanh chóng, minh bạch và hoàn toàn miễn phí.</p>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-white" href="#/dang-tin/cho-thue">🏠 Đăng tin Cho thuê</a>
          <a class="btn btn-yellow" href="#/dang-tin/o-ghep">🤝 Đăng tin Ở ghép</a>
        </div>
      </div>
    </div>
  </section>`;

  bindCardActions();
  $$("[data-demo]").forEach(b => b.onclick = () => { heroDemoId = b.dataset.demo; pageHome(); });
  $$("[data-hrt]").forEach(b => b.onclick = () => { homeRentTab = b.dataset.hrt; pageHome(); });

  let hMode = "cho-thue";
  $$("[data-hmode]").forEach(b => b.onclick = () => {
    hMode = b.dataset.hmode;
    $$("[data-hmode]").forEach(x => x.classList.toggle("on", x === b));
    $("#hsType").disabled = hMode === "share-people";
  });
  $("#hsGo").onclick = () => {
    const kw = $("#hsKw").value.trim(), area = $("#hsArea").value, school = $("#hsSchool").value, max = +$("#hsMax").value, type = $("#hsType").value;
    if (hMode === "cho-thue") {
      resetRF(); Object.assign(RF, { q: kw, area, school, max, type });
      location.hash = "#/cho-thue";
    } else {
      resetSF(); Object.assign(SF, { tab: hMode === "share-people" ? "people" : "rooms", q: kw, area, school, max, type });
      location.hash = "#/o-ghep";
    }
  };
  $$("[data-jrent]").forEach(a => a.onclick = () => {
    resetRF();
    const [k, v] = a.dataset.jrent.split(":");
    if (k === "type") RF.type = v;
    if (k === "view") RF.view = v;
  });
  $$("[data-jshare]").forEach(a => a.onclick = () => { resetSF(); SF.tab = a.dataset.jshare; });
  $$("[data-qprice]").forEach(a => a.onclick = () => { resetRF(); const [mn, mx] = a.dataset.qprice.split(":").map(Number); RF.minPrice = mn; RF.max = mx; });
  $$("[data-qsize]").forEach(a => a.onclick = () => { resetRF(); RF.minSize = +a.dataset.qsize; });
  $$("[data-qarea]").forEach(a => a.onclick = () => { resetRF(); RF.area = a.dataset.qarea; });
  $$("[data-open-blog]").forEach(a => a.onclick = e => { e.preventDefault(); openBlogModal(a.dataset.openBlog); });
}

/* =========================================================
   2A. CHUYÊN MỤC RIÊNG: CHO THUÊ PHÒNG / NHÀ / CĂN HỘ / MẶT BẰNG (#/cho-thue)
   ========================================================= */
const RF = { view: "list", q: "", type: "", poster: "", area: "", school: "", minPrice: 0, max: 15000000, minSize: 0, amen: [], videoOnly: false, sort: "newest", mapSelected: "c1" };
function resetRF() { Object.assign(RF, { view: "list", q: "", type: "", poster: "", area: "", school: "", minPrice: 0, max: 15000000, minSize: 0, amen: [], videoOnly: false, sort: "newest" }); }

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
      <a class="btn btn-yellow btn-sm" href="#/dang-tin/cho-thue">➕ Đăng tin cho thuê</a>
    </div>
  </div>

  <div class="container explore-layout">
    <aside class="card filters">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <b class="small">🎛️ Bộ lọc Cho thuê</b>
        <button type="button" class="btn btn-ghost btn-xs" id="rfReset">↺ Đặt lại</button>
      </div>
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
      <h4>Khu vực (Phường)</h4>
      <select class="input" id="rfArea"><option value="">Tất cả TP. Thủ Đức</option>${AREAS.map(a => `<option ${RF.area === a ? "selected" : ""}>${a}</option>`).join("")}</select>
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
      <h4>Xác minh</h4>
      <label class="small" style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="rfVid" ${RF.videoOnly ? "checked" : ""}> Chỉ tin có video quay thực tế 🎥</label>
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
  $("#rfQ").oninput = e => { RF.q = e.target.value; drawRentals(); };
  $("#rfPoster").onchange = e => { RF.poster = e.target.value; pageRentals(); };
  $("#rfType").onchange = e => { RF.type = e.target.value; drawRentals(); };
  $("#rfArea").onchange = e => { RF.area = e.target.value; drawRentals(); };
  $("#rfSchool").onchange = e => { RF.school = e.target.value; drawRentals(); };
  $("#rfMax").oninput = e => { RF.max = +e.target.value; RF.minPrice = 0; $("#rfMaxV").textContent = RF.max >= 15000000 ? "Mọi mức giá" : "≤ " + vnd(RF.max); drawRentals(); };
  $("#rfSize").oninput = e => { RF.minSize = +e.target.value; $("#rfSizeV").textContent = RF.minSize ? `Từ ${RF.minSize}m²` : "Mọi diện tích"; drawRentals(); };
  $("#rfVid").onchange = e => { RF.videoOnly = e.target.checked; drawRentals(); };
  $("#rfSort").onchange = e => { RF.sort = e.target.value; drawRentals(); };
  $$("[data-rp]").forEach(b => b.onclick = () => { RF.poster = b.dataset.rp; pageRentals(); });
  $$("[data-rview]").forEach(b => b.onclick = () => { RF.view = b.dataset.rview; $$("[data-rview]").forEach(x => x.classList.toggle("on", x === b)); drawRentals(); });
  $$("[data-ramen]").forEach(b => b.onclick = () => { const a = b.dataset.ramen; RF.amen = RF.amen.includes(a) ? RF.amen.filter(x => x !== a) : [...RF.amen, a]; b.classList.toggle("on", RF.amen.includes(a)); drawRentals(); });
  drawRentals();
}

function drawRentals() {
  const kw = RF.q.trim().toLowerCase();
  const list = getRentalListings().filter(r => {
    const matchKw = !kw || [r.title, r.area, r.near, r.school, r.desc, ...(r.amen || [])].join(" ").toLowerCase().includes(kw);
    const matchAmen = !RF.amen.length || RF.amen.every(a => (r.amen || []).includes(a));
    const matchSchool = !RF.school || r.school === RF.school || (r.near || "").toLowerCase().includes(RF.school.toLowerCase().slice(0, 8));
    return matchKw && matchAmen && matchSchool
      && (!RF.poster || r.posterType === RF.poster)
      && (!RF.type || r.type === RF.type)
      && (!RF.area || r.area === RF.area)
      && r.rent >= RF.minPrice && r.rent <= RF.max
      && r.size >= RF.minSize
      && (!RF.videoOnly || r.video);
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
          <button type="button" class="btn btn-white btn-sm" style="position:absolute;right:14px;bottom:14px;z-index:3" id="playVid">▶ Video thực tế</button>
        </div>
        <div class="gal-thumbs" id="galThumbs">${r.gallery.map((src, i) => `<img src="${esc(src)}" class="${i === 0 ? "on" : ""}" data-gi="${i}" alt="Ảnh ${i + 1}" />`).join("")}</div>
        <div class="card-pad">
          <h1 style="font-size:1.52rem">${esc(r.title)}</h1>
          <div class="meta" style="font-size:.87rem;margin-bottom:12px">
            <span>📍 ${esc(r.area)}</span><span>🎓 ${esc(r.near)}</span><span>📐 ${r.size}m²</span><span>🕒 ${esc(r.postedAgo || "Mới")}</span>
            ${isShare ? `<span>👥 Cần ${r.slots}/${r.cap} (${r.gender === "nu" ? "Nữ" : r.gender === "nam" ? "Nam" : "Nam/Nữ"})</span>` : ""}
          </div>
          ${!isShare && r.brokerFee ? `<div class="insight ${r.posterType === "moi-gioi" ? "warn" : "good"}" style="padding:10px 13px;margin-bottom:12px"><span class="ii">${poster.icon}</span><div class="small"><b>Nguồn tin: ${poster.label}</b> · Chính sách phí: <b>${esc(r.brokerFee)}</b></div></div>` : ""}
          <p class="small muted">${esc(r.desc)}</p>
          <h4 class="xs muted" style="text-transform:uppercase;margin:16px 0 8px">💡 Chi phí cố định & dịch vụ minh bạch</h4>
          <div class="fee-grid">
            <div class="fee-box"><span>⚡ Tiền điện</span><b>${esc(fees.elec)}</b></div>
            <div class="fee-box"><span>💧 Tiền nước</span><b>${esc(fees.water)}</b></div>
            <div class="fee-box"><span>📶 Internet</span><b>${esc(fees.wifi)}</b></div>
            <div class="fee-box"><span>🛵 Gửi xe</span><b>${esc(fees.parking)}</b></div>
          </div>
          <h4 class="xs muted" style="text-transform:uppercase;margin:16px 0 8px">Tiện nghi có sẵn</h4>
          <div class="tags">${r.amen.map(a => `<span class="tag">✓ ${esc(a)}</span>`).join("")}</div>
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

  const setGal = i => { galIdx = (i + r.gallery.length) % r.gallery.length; $("#galImg").src = r.gallery[galIdx]; $("#galCnt").textContent = `📷 ${galIdx + 1} / ${r.gallery.length}`; $$("#galThumbs img").forEach((img, k) => img.classList.toggle("on", k === galIdx)); };
  $$("#galThumbs img").forEach(img => img.onclick = () => setGal(+img.dataset.gi));
  const gp = $("#galPrev"); if (gp) gp.onclick = () => setGal(galIdx - 1);
  const gn = $("#galNext"); if (gn) gn.onclick = () => setGal(galIdx + 1);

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
