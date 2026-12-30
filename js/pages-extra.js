/* ==========================================================
   HOMIE – Đăng tin 2 luồng + Tài khoản phân quyền + Admin Guard
   ========================================================== */

/* =========================================================
   CHỨC NĂNG 3: ĐĂNG TIN TÁCH BIỆT 2 LUỒNG (#/dang-tin/:flow)
   - #/dang-tin           → Màn hình chọn luồng rõ ràng
   - #/dang-tin/cho-thue  → Chủ trọ / Quản lý / Môi giới xác thực
   - #/dang-tin/o-ghep    → Người đang thuê tìm bạn ở ghép
   ========================================================= */
function pagePostListing(flow) {
  if (!flow || (flow !== "cho-thue" && flow !== "o-ghep")) {
    app.innerHTML = `<div class="container page-head" style="padding-bottom:68px">
      <div class="section-head" style="margin-bottom:28px">
        <span class="eyebrow">➕ Đăng tin minh bạch · Kiểm duyệt QC3</span>
        <h1 style="font-size:2.05rem">Bạn muốn đăng loại tin nào?</h1>
        <p class="muted">HOMIE tách riêng 2 chuyên mục để người tìm phòng dễ lọc và tránh nhầm lẫn giữa tin cho thuê với tin tìm bạn ở ghép.</p>
      </div>
      <div class="split-choice" style="max-width:920px;margin:0 auto">
        <a class="card sc-card" href="#/dang-tin/cho-thue">
          <div class="sc-ico" style="background:var(--green-100)">🏠</div>
          <span class="badge b-room" style="align-self:flex-start">Dành cho Chủ trọ · Quản lý · Môi giới</span>
          <h2 style="font-size:1.35rem;margin:4px 0">Đăng tin Cho thuê chỗ ở</h2>
          <p class="small muted" style="margin:0">Cho thuê nguyên phòng trọ, căn hộ, nhà nguyên căn hoặc mặt bằng kinh doanh. Hiển thị tại mục <b>Cho thuê</b>.</p>
          <ul class="ul-check" style="margin:8px 0">
            <li>Gắn nhãn nguồn tin: <b>Chính chủ / Quản lý / Môi giới xác thực</b></li>
            <li>Công khai phí dịch vụ & đơn giá điện, nước, gửi xe</li>
            <li>Nhận lịch hẹn xem phòng trực tiếp trong Tài khoản</li>
          </ul>
          <span class="btn btn-primary btn-block" style="margin-top:auto">Tiếp tục đăng tin Cho thuê →</span>
        </a>

        <a class="card sc-card" href="#/dang-tin/o-ghep">
          <div class="sc-ico" style="background:var(--purple-100)">🤝</div>
          <span class="badge b-purple" style="align-self:flex-start">Dành cho Người đang thuê phòng</span>
          <h2 style="font-size:1.35rem;margin:4px 0">Đăng tin Tìm người ở ghép</h2>
          <p class="small muted" style="margin:0">Bạn đang thuê phòng/căn hộ và cần tìm thêm 1–2 bạn cùng chia tiền phòng. Hiển thị tại mục <b>Ở ghép</b>.</p>
          <ul class="ul-check" style="margin:8px 0">
            <li>Tự động gắn <b>Chỉ số Hợp Nhà 2 chiều (%)</b> theo lối sống</li>
            <li>Chọn ưu tiên giới tính, sức chứa & tự chia tiền / người</li>
            <li>Chat ẩn SĐT + Thỏa thuận sống chung tự sinh</li>
          </ul>
          <span class="btn btn-yellow btn-block" style="margin-top:auto">Tiếp tục đăng tin Ở ghép →</span>
        </a>
      </div>
    </div>`;
    return;
  }

  const isRental = flow === "cho-thue";
  const needHostRole = isRental && !isHost();

  let prefill = null;
  if (!isRental) {
    try {
      const rawPf = sessionStorage.getItem("homie.prefillRoom");
      if (rawPf) { prefill = JSON.parse(rawPf); sessionStorage.removeItem("homie.prefillRoom"); }
    } catch {}
  }

  const draft = {
    mode: flow,
    posterType: isRental ? (ME?.posterType && ME.posterType !== "nguoi-thue" ? ME.posterType : "chu-tro") : "nguoi-thue",
    type: prefill ? (prefill.type === "mat-bang" ? "phong-tro" : (prefill.type || "phong-tro")) : "phong-tro",
    img: prefill?.img || STOCK_ROOM_PHOTOS[0].src,
    rent: prefill?.rent || (isRental ? 4500000 : 4000000),
    deposit: prefill ? Math.round((prefill.rent || 4000000) / 2) : (isRental ? 4500000 : 2000000),
    util: prefill?.util || 450000,
    size: prefill?.size || 26,
    cap: isRental ? 1 : (prefill?.size >= 60 ? 4 : 2),
    slots: 1,
    gender: isRental ? "all" : "nu",
    amen: prefill?.amen?.length ? [...prefill.amen] : ["Máy lạnh", "WC riêng", "Wifi mạnh"],
  };

  app.innerHTML = `<div class="container page-head">
    <div style="margin-bottom:8px"><a href="#/dang-tin" class="small">← Chọn lại loại tin đăng</a></div>
    <span class="eyebrow" style="${isRental ? "background:var(--green-100);color:var(--green-600)" : "background:var(--purple-100);color:var(--purple-600)"}">
      ${isRental ? "🏠 Luồng Cho thuê · Chủ trọ / Quản lý / Môi giới" : "🤝 Luồng Ở ghép · Người đang thuê phòng"}
    </span>
    <h1 style="font-size:1.9rem;margin-bottom:4px">${isRental ? "Đăng tin Cho thuê chỗ ở" : "Đăng tin Tìm người ở ghép"}</h1>
    <p class="muted small">${isRental
      ? "Tin đăng sẽ hiển thị tại chuyên mục <b>Cho thuê</b> kèm nhãn nguồn tin minh bạch."
      : "Tin đăng sẽ hiển thị tại chuyên mục <b>Ở ghép</b> và tự động tính % Hợp Nhà với người xem."}</p>
    ${prefill ? `<div class="insight good" style="margin-top:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--purple-100);border-color:#d8b4fe;color:#4c1d95">
      <div style="display:flex;gap:10px;align-items:center"><span class="ii">🤝</span>
        <div class="small"><b>Đã tự động nạp phòng từ mục Cho thuê:</b> <a href="#/phong/${esc(prefill.id)}" style="color:#5b21b6;font-weight:700">${esc(prefill.title)}</a> · Tổng <b>${vnd(prefill.rent)}/th</b> (chia ${draft.cap} chỉ còn <b>${vnd(prefill.rent / draft.cap)}/người</b>!).</div>
      </div>
      <button type="button" class="btn btn-ghost btn-xs" id="clearPrefill">✕ Nhập mới</button>
    </div>` : ""}
    ${needHostRole ? `<div class="insight warn" style="margin-top:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">
      <div style="display:flex;gap:10px;align-items:center"><span class="ii">🔑</span>
        <div class="small"><b>Lưu ý phân quyền:</b> Mục đăng tin Cho thuê dành cho vai trò <b>Chủ trọ / Môi giới xác thực</b>. ${ME ? `Bạn đang đăng nhập vai <b>${ROLE_META[getRole()].short}</b>.` : "Bạn chưa đăng nhập."}</div>
      </div>
      <div style="display:flex;gap:7px;flex-wrap:wrap">
        <button type="button" class="btn btn-primary btn-xs" id="switchHostOwner">🏠 Dùng TK Chủ trọ (Demo)</button>
        <button type="button" class="btn btn-ghost btn-xs" id="switchHostBroker">💼 Dùng TK Môi giới (Demo)</button>
        ${ME ? `<button type="button" class="btn btn-yellow btn-xs" id="upgradeToHost">✨ Nâng cấp TK này thành Chủ trọ</button>` : ""}
      </div>
    </div>` : ""}
  </div>

  <div class="container post-layout">
    <form class="card card-pad" id="postForm">
      ${isRental ? `
      <h3>1. Xác nhận vai trò người đăng (Bắt buộc)</h3>
      <div class="tags" style="margin-bottom:14px">
        <button type="button" class="chip ${draft.posterType === "chu-tro" ? "on" : ""}" data-pt="chu-tro">🏠 Chủ trọ chính chủ</button>
        <button type="button" class="chip ${draft.posterType === "quan-ly" ? "on" : ""}" data-pt="quan-ly">🏢 Quản lý tòa nhà / CHDV</button>
        <button type="button" class="chip ${draft.posterType === "moi-gioi" ? "on" : ""}" data-pt="moi-gioi">💼 Môi giới đã xác thực</button>
      </div>
      <div class="field" id="brokerFeeWrap" style="${draft.posterType === "moi-gioi" ? "" : "display:none"}">
        <label>Chính sách phí dịch vụ / hoa hồng (công khai trên tin) *</label>
        <input class="input" id="pBrokerFee" value="Miễn phí cho người thuê (chủ nhà chi trả)" placeholder="VD: Miễn phí xem phòng, không thu phí khách thuê…">
      </div>
      ` : ""}

      <h3>${isRental ? "2" : "1"}. Chọn loại hình chỗ ở</h3>
      <div class="type-grid" style="margin-bottom:16px">
        ${Object.entries(PROPERTY_TYPES)
          .filter(([k]) => isRental || k !== "mat-bang")
          .map(([k, v]) => `<button type="button" class="type-opt ${k === draft.type ? "on" : ""}" data-ptype="${k}"><span class="to-i">${v.icon}</span><b>${v.label}</b></button>`).join("")}
      </div>

      <h3>${isRental ? "3" : "2"}. Hình ảnh thực tế</h3>
      <div class="field">
        <label>Chọn ảnh mẫu hoặc tải ảnh từ máy tính</label>
        <div class="photo-pick-grid">
          ${STOCK_ROOM_PHOTOS.map((p, i) => `<button type="button" class="pp-item ${i === 0 ? "on" : ""}" data-pimg="${esc(p.src)}"><img src="${esc(p.src)}" alt="${esc(p.label)}" /><span>${esc(p.label)}</span></button>`).join("")}
        </div>
        <div style="margin-top:8px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <input type="file" id="pFile" accept="image/*" class="small" />
          <span class="xs muted" id="pFileMsg">Hỗ trợ JPG/PNG (≤ 1.8MB)</span>
        </div>
      </div>

      <h3>${isRental ? "4" : "3"}. Thông tin chỗ ở & giá</h3>
      <div class="field"><label>Tiêu đề tin đăng *</label><input class="input" id="pTitle" placeholder="${isRental ? "VD: Cho thuê phòng trọ có gác chính chủ, gần ĐH CNTT (UIT)" : "VD: Tìm 1 bạn nữ ở ghép phòng có gác sạch đẹp – Linh Trung"}" maxlength="95" required></div>
      <div class="form-grid">
        <div class="field"><label>Khu vực *</label><select class="input" id="pArea">${AREAS.map(a => `<option>${a}</option>`).join("")}</select></div>
        <div class="field"><label>Gần trường Đại học</label><select class="input" id="pSchool">${UNIVERSITIES.map(u => `<option>${u}</option>`).join("")}</select></div>
        <div class="field"><label>Khoảng cách chi tiết *</label><input class="input" id="pNear" placeholder="VD: ĐH CNTT (UIT) · 600m" required></div>
        <div class="field"><label>Diện tích (m²) *</label><input class="input" id="pSize" type="number" min="8" max="500" value="${draft.size}" required></div>
        <div class="field"><label>${isRental ? "Giá cho thuê / tháng (VNĐ) *" : "Tổng tiền phòng / tháng (VNĐ) *"}</label><input class="input" id="pRent" type="number" step="100000" min="500000" value="${draft.rent}" required></div>
        <div class="field"><label>Tiền cọc (VNĐ)</label><input class="input" id="pDep" type="number" step="100000" min="0" value="${draft.deposit}"></div>
      </div>

      ${!isRental ? `
      <div class="form-grid">
        <div class="field"><label>Tổng sức chứa (người/phòng)</label><input class="input" id="pCap" type="number" min="2" max="8" value="2"></div>
        <div class="field"><label>Cần tìm thêm (bạn)</label><input class="input" id="pSlots" type="number" min="1" max="6" value="1"></div>
        <div class="field"><label>Ưu tiên giới tính</label><select class="input" id="pGen"><option value="nu">👩 Nữ</option><option value="nam">👨 Nam</option><option value="all">👥 Nam/Nữ</option></select></div>
        <div class="field"><label>Điện nước ước tính / tháng</label><input class="input" id="pUtil" type="number" step="50000" value="${draft.util}"></div>
      </div>` : `<input type="hidden" id="pCap" value="1"><input type="hidden" id="pSlots" value="1"><input type="hidden" id="pUtil" value="450000">`}

      <h3>${isRental ? "5" : "4"}. Bảng chi phí dịch vụ minh bạch</h3>
      <div class="form-grid">
        <div class="field"><label>⚡ Tiền điện</label><input class="input" id="pElec" value="3.500đ/kWh"></div>
        <div class="field"><label>💧 Tiền nước</label><input class="input" id="pWater" value="18.000đ/m³"></div>
        <div class="field"><label>📶 Internet / Wifi</label><input class="input" id="pWifi" value="${isRental ? "100.000đ/phòng" : "50.000đ/người"}"></div>
        <div class="field"><label>🛵 Gửi xe</label><input class="input" id="pPark" value="Miễn phí"></div>
      </div>

      <h3>${isRental ? "6" : "5"}. Tiện nghi có sẵn</h3>
      <div class="tags" style="margin-bottom:14px">
        ${AMENITIES_LIST.map(a => `<button type="button" class="chip ${draft.amen.includes(a) ? "on" : ""}" data-pamen="${esc(a)}">${esc(a)}</button>`).join("")}
      </div>

      <div class="field"><label>Mô tả chi tiết *</label><textarea class="input" id="pDesc" rows="3" placeholder="${isRental ? "Tình trạng phòng, hợp đồng tối thiểu, có cho phép ở ghép không, an ninh…" : "Thói quen sinh hoạt của bạn, nội quy phòng, yêu cầu với bạn ở ghép…"}" required></textarea></div>

      <label class="small" style="display:flex;gap:8px;align-items:flex-start;margin-bottom:8px;cursor:pointer">
        <input type="checkbox" id="pQc" checked> ${isRental
          ? "Tôi cam kết cung cấp đúng nhãn nguồn đăng (Chính chủ / Quản lý / Môi giới), giá & phí dịch vụ khớp thực tế và có quyền cho thuê hợp pháp."
          : "Tôi cam kết là người đang thuê hợp lệ, chủ nhà đã đồng ý cho ở ghép và không thu phí dẫn xem."}
      </label>
      <label class="small" style="display:flex;gap:8px;align-items:flex-start;margin-bottom:16px;cursor:pointer">
        <input type="checkbox" id="pInstant" checked> <span class="muted"><b>Chế độ Demo:</b> Tự duyệt QC3 để hiển thị ngay (bỏ chọn nếu muốn dùng tài khoản Admin để duyệt).</span>
      </label>

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="submit" class="btn btn-primary" ${needHostRole ? "disabled" : ""}>🚀 ${isRental ? "Đăng tin Cho thuê" : "Đăng tin Ở ghép"}</button>
        <a class="btn btn-ghost" href="${isRental ? "#/cho-thue" : "#/o-ghep"}">Huỷ</a>
      </div>
    </form>

    <div class="sticky-col">
      <div class="card card-pad">
        <div class="xs muted" style="font-weight:700;text-transform:uppercase;margin-bottom:10px">👁️ Xem trước thẻ tin đăng</div>
        <div id="postPreview"></div>
      </div>
    </div>
  </div>`;

  const sho = $("#switchHostOwner"); if (sho) sho.onclick = () => { ME = JSON.parse(JSON.stringify(DEMO_ACCOUNTS[1])); saveMe(); toast("🏠 Đã chuyển sang tài khoản Chủ trọ chính chủ!"); pagePostListing("cho-thue"); };
  const shb = $("#switchHostBroker"); if (shb) shb.onclick = () => { ME = JSON.parse(JSON.stringify(DEMO_ACCOUNTS[2])); saveMe(); toast("💼 Đã chuyển sang tài khoản Môi giới xác thực!"); pagePostListing("cho-thue"); };
  const uth = $("#upgradeToHost"); if (uth) uth.onclick = () => { ME.accountRole = "host"; ME.posterType = "chu-tro"; saveMe(); toast("✓ Đã mở quyền đăng tin Cho thuê cho tài khoản của bạn!"); pagePostListing("cho-thue"); };
  const cpf = $("#clearPrefill"); if (cpf) cpf.onclick = () => pagePostListing("o-ghep");

  if (prefill) {
    $("#pTitle").value = (`Rủ bạn cùng thuê: ${prefill.title}`).slice(0, 95);
    if (AREAS.includes(prefill.area)) $("#pArea").value = prefill.area;
    if (UNIVERSITIES.includes(prefill.school)) $("#pSchool").value = prefill.school;
    $("#pNear").value = prefill.near || prefill.school || "";
    $("#pCap").value = draft.cap;
    if (prefill.fees) {
      $("#pElec").value = prefill.fees.elec || "3.500đ/kWh";
      $("#pWater").value = prefill.fees.water || "18.000đ/m³";
      $("#pWifi").value = prefill.fees.wifi || "50.000đ/người";
      $("#pPark").value = prefill.fees.parking || "Miễn phí";
    }
    $("#pDesc").value = `Mình đang quan tâm căn #${prefill.id} (${prefill.size}m² tại ${prefill.area}, tổng ${vnd(prefill.rent)}/tháng) đã duyệt QC3 trên HOMIE. Muốn rủ thêm ${draft.cap - 1} bạn hợp lối sống đi xem trực tiếp cùng và chia đều tiền phòng!`;
    $$("[data-pimg]").forEach(x => x.classList.toggle("on", x.dataset.pimg === draft.img));
  }

  function updatePreview() {
    const pt = PROPERTY_TYPES[draft.type];
    const poster = POSTER_TYPES[draft.posterType];
    const title = $("#pTitle").value.trim() || `${pt.label} sáng thoáng tại ${$("#pArea").value}`;
    const rent = +$("#pRent").value || 0;
    const cap = Math.max(1, +$("#pCap").value || 1);
    const size = +$("#pSize").value || 20;
    const per = isRental ? rent : rent / cap;
    $("#postPreview").innerHTML = `
      <div class="card listing" style="box-shadow:none">
        <div class="room-photo" style="height:175px">
          <img class="rp-img" src="${esc(draft.img)}" alt="Xem trước" />
          <div class="rp-badges"><span class="badge ${poster.cls}">${poster.icon} ${poster.short}</span></div>
          <div class="rp-bottom"><span class="rp-type">${pt.label} · ${size}m²</span></div>
        </div>
        <div class="listing-body" style="padding:14px">
          <div class="price-line"><span>${vnd(per)} <small>${isRental ? "/tháng" : "/người/tháng"}</small></span><small>Vừa xong</small></div>
          <h3 style="font-size:.94rem">${esc(title)}</h3>
          <div class="meta"><span>📍 ${esc($("#pArea").value)}</span><span>📐 ${size}m²</span></div>
          <div class="fee-strip"><span>⚡ ${esc($("#pElec").value)}</span><span>💧 ${esc($("#pWater").value)}</span></div>
          <div class="tags">${draft.amen.slice(0, 3).map(a => `<span class="tag">${esc(a)}</span>`).join("")}</div>
        </div>
      </div>`;
  }

  $$("[data-pt]").forEach(b => b.onclick = () => {
    draft.posterType = b.dataset.pt;
    $$("[data-pt]").forEach(x => x.classList.toggle("on", x === b));
    const bw = $("#brokerFeeWrap"); if (bw) bw.style.display = draft.posterType === "moi-gioi" ? "" : "none";
    updatePreview();
  });
  $$("[data-pimg]").forEach(b => b.onclick = () => { draft.img = b.dataset.pimg; $$("[data-pimg]").forEach(x => x.classList.toggle("on", x === b)); updatePreview(); });
  $("#pFile").onchange = e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (file.size > 1800000) return toast("Ảnh nên nhỏ hơn 1.8MB.");
    const rd = new FileReader();
    rd.onload = ev => { draft.img = ev.target.result; $$("[data-pimg]").forEach(x => x.classList.remove("on")); $("#pFileMsg").textContent = "✓ Đã tải: " + file.name; updatePreview(); };
    rd.readAsDataURL(file);
  };
  $$("[data-ptype]").forEach(b => b.onclick = () => {
    draft.type = b.dataset.ptype;
    $$("[data-ptype]").forEach(x => x.classList.toggle("on", x === b));
    draft.img = PROPERTY_TYPES[draft.type].img;
    $$("[data-pimg]").forEach(x => x.classList.toggle("on", x.dataset.pimg === draft.img));
    updatePreview();
  });
  $$("[data-pamen]").forEach(b => b.onclick = () => {
    const a = b.dataset.pamen;
    draft.amen = draft.amen.includes(a) ? draft.amen.filter(x => x !== a) : [...draft.amen, a];
    b.classList.toggle("on", draft.amen.includes(a)); updatePreview();
  });
  ["#pTitle", "#pArea", "#pRent", "#pCap", "#pSize", "#pElec", "#pWater"].forEach(s => { const el = $(s); if (el) el.oninput = updatePreview; });
  updatePreview();

  $("#postForm").onsubmit = e => {
    e.preventDefault();
    if (needHostRole) return toast("Vui lòng chuyển sang vai trò Chủ trọ / Môi giới ở khung phía trên.");
    if (!$("#pQc").checked) return toast("Vui lòng xác nhận cam kết QC3.");
    if (!ME) { ME = JSON.parse(JSON.stringify(DEMO_ME)); saveMe(); }
    const instant = $("#pInstant").checked;
    const brokerFee = isRental
      ? (draft.posterType === "moi-gioi" ? ($("#pBrokerFee")?.value.trim() || "Thỏa thuận minh bạch") : `Miễn phí (${POSTER_TYPES[draft.posterType].short.toLowerCase()})`)
      : "";
    const newItem = {
      id: (isRental ? "cu" : "ru") + Date.now().toString().slice(-5),
      owner: ME.id, posterType: draft.posterType, brokerFee,
      type: draft.type, mode: flow, status: instant ? "approved" : "pending",
      title: $("#pTitle").value.trim(), area: $("#pArea").value, school: $("#pSchool").value,
      near: $("#pNear").value.trim() || $("#pSchool").value,
      postedAgo: "Vừa xong", postedHours: 0,
      coords: { x: 25 + Math.floor(Math.random() * 52), y: 24 + Math.floor(Math.random() * 48) },
      img: draft.img, gallery: [draft.img, "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
      rent: +$("#pRent").value, deposit: +$("#pDep").value || 0, util: +$("#pUtil").value || 450000,
      size: +$("#pSize").value || 22,
      cap: isRental ? 1 : Math.max(2, +$("#pCap").value || 2),
      slots: isRental ? 1 : Math.max(1, +$("#pSlots").value || 1),
      gender: isRental ? "all" : ($("#pGen")?.value || "all"),
      fees: { elec: $("#pElec").value.trim(), water: $("#pWater").value.trim(), wifi: $("#pWifi").value.trim(), parking: $("#pPark").value.trim() },
      areaScores: { security: 91, floodFree: 92, quiet: 88, convenience: 91 },
      amen: draft.amen.length ? draft.amen : ["Wifi mạnh"],
      desc: $("#pDesc").value.trim(), video: !!ME.roomVerified, field: false, confirm: 0, reviews: [],
    };
    const list = store.get("userListings", []);
    list.unshift(newItem);
    store.set("userListings", list);
    toast(instant ? `🎉 Đã đăng tin vào mục <b>${isRental ? "Cho thuê" : "Ở ghép"}</b>!` : "⏳ Đã gửi tin chờ Admin duyệt QC3!");
    location.hash = instant ? "#/phong/" + newItem.id : "#/tai-khoan";
  };
}

/* =========================================================
   CHỨC NĂNG 5: HỘP THƯ NHẮN TIN & LỜI MỜI KẾT NỐI
   ========================================================= */
let inboxTab = "messages";
function pageInbox(activeId) {
  const invites = getInvites(), pendingIn = invites.filter(i => i.dir === "in" && i.status === "pending");
  const chats = getChats(), profiles = getProfiles();
  const threadIds = [...new Set([
    ...(activeId && profiles.some(p => p.id === activeId) ? [activeId] : []),
    ...Object.keys(chats),
    ...invites.filter(i => i.status === "accepted").map(i => i.dir === "in" ? i.from : i.to),
    "p1", "p9", "p4"
  ])].filter(id => profiles.some(p => p.id === id));
  const currentId = activeId && profiles.some(p => p.id === activeId) ? activeId : threadIds[0];

  app.innerHTML = `<div class="container page-head"><div class="toolbar" style="margin-bottom:0">
    <div><span class="eyebrow">💬 Nhắn tin & Kết nối an toàn</span><h1 style="font-size:1.9rem;margin-bottom:0">Hộp thư & Lời mời kết nối</h1></div>
    <div class="tabs">
      <button class="${inboxTab === "messages" ? "on" : ""}" data-itab="messages">💬 Trò chuyện (${threadIds.length})</button>
      <button class="${inboxTab === "invites" ? "on" : ""}" data-itab="invites">🤝 Lời mời ở ghép ${pendingIn.length ? `(${pendingIn.length} mới)` : ""}</button>
    </div>
  </div></div><div class="container" id="inboxContent"></div>`;
  $$("[data-itab]").forEach(b => b.onclick = () => { inboxTab = b.dataset.itab; pageInbox(currentId); });
  if (inboxTab === "invites") renderInvitesTab(); else renderChatWorkspace(threadIds, currentId);
}

function renderInvitesTab() {
  const invites = getInvites(), incoming = invites.filter(i => i.dir === "in"), outgoing = invites.filter(i => i.dir === "out");
  const stBadge = s => s === "accepted" ? '<span class="badge b-room">✓ Đã kết nối</span>' : s === "declined" ? '<span class="badge b-basic">Đã từ chối</span>' : '<span class="badge b-field">⏳ Đang chờ</span>';
  $("#inboxContent").innerHTML = `<div class="grid g2" style="padding:18px 0 64px">
    <div class="card card-pad"><h3>📥 Lời mời đã nhận (${incoming.length})</h3>
      ${incoming.map(inv => { const p = byId(inv.from); if (!p) return ""; return `<div class="card card-pad" style="box-shadow:none;margin-bottom:12px;background:var(--blue-50)">
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:7px">${avatar(p, "sm")}<div style="flex:1"><a href="#/ho-so/${p.id}"><b>${esc(p.name)}</b></a><div class="xs muted">${esc(p.job)} · ${fmtTime(inv.at)}</div></div>${stBadge(inv.status)}</div>
        <p class="small" style="margin-bottom:9px">“${esc(inv.msg)}”</p>
        <div style="display:flex;gap:7px;flex-wrap:wrap">${inv.status === "pending" ? `<button class="btn btn-primary btn-xs" data-acc="${inv.id}">✓ Chấp nhận</button><button class="btn btn-ghost btn-xs" data-dec="${inv.id}">Từ chối</button>` : inv.status === "accepted" ? `<a class="btn btn-primary btn-xs" href="#/chat/${p.id}">💬 Nhắn tin</a>` : ""}<a class="btn btn-ghost btn-xs" href="#/ho-so/${p.id}">Hồ sơ</a></div>
      </div>`; }).join("") || '<p class="small muted">Chưa có lời mời.</p>'}
    </div>
    <div class="card card-pad"><h3>📤 Lời mời bạn đã gửi (${outgoing.length})</h3>
      ${outgoing.map(inv => { const p = byId(inv.to); if (!p) return ""; return `<div class="card card-pad" style="box-shadow:none;margin-bottom:12px">
        <div style="display:flex;gap:10px;align-items:center;margin-bottom:7px">${avatar(p, "sm")}<div style="flex:1"><a href="#/ho-so/${p.id}"><b>${esc(p.name)}</b></a><div class="xs muted">${fmtTime(inv.at)}</div></div>${stBadge(inv.status)}</div>
        <p class="small muted" style="margin-bottom:9px">“${esc(inv.msg)}”</p>
        <div style="display:flex;gap:7px"><a class="btn btn-ghost btn-xs" href="#/chat/${p.id}">💬 Hội thoại</a>${inv.status === "pending" ? `<button class="btn btn-ghost btn-xs" data-cancel="${inv.id}">Thu hồi</button>` : ""}</div>
      </div>`; }).join("") || `<div class="empty" style="padding:22px 0"><p class="small">Bạn chưa gửi lời mời nào.</p><a class="btn btn-primary btn-sm" href="#/o-ghep">Tìm bạn ở ghép</a></div>`}
    </div>
  </div>`;
  $$("[data-acc]").forEach(b => b.onclick = () => { const list = getInvites(), it = list.find(x => x.id === b.dataset.acc); if (it) { it.status = "accepted"; saveInvites(list); toast("🎉 Đã chấp nhận kết nối!"); inboxTab = "messages"; location.hash = "#/chat/" + it.from; } });
  $$("[data-dec]").forEach(b => b.onclick = () => { const list = getInvites(), it = list.find(x => x.id === b.dataset.dec); if (it) { it.status = "declined"; saveInvites(list); renderInvitesTab(); } });
  $$("[data-cancel]").forEach(b => b.onclick = () => { saveInvites(getInvites().filter(x => x.id !== b.dataset.cancel)); renderInvitesTab(); });
}

function renderChatWorkspace(threadIds, id) {
  const p = byId(id); if (!p) return;
  const CHATS = getChats();
  if (!CHATS[id]) {
    CHATS[id] = [
      { t: "sys", x: "🔒 Cuộc trò chuyện được bảo vệ: SĐT và kênh liên hệ ngoài được ẩn tự động. Không chuyển cọc trước khi xem phòng & ký hợp đồng." },
      { t: "them", x: `Chào bạn 👋 Mình là ${p.name.split(" ").slice(-1)[0]}. Bạn muốn trao đổi thêm về việc ở ghép không?` }
    ];
    saveChats(CHATS);
  }
  const canChat = ME && isVerified(ME) && isVerified(p);
  const m = ME?.a && p.a ? Match.compute(ME, p) : null;
  const room = roomOf(p.id);

  $("#inboxContent").innerHTML = `<div class="inbox-layout">
    <aside class="card"><div style="padding:13px 15px;border-bottom:1px solid var(--line);font-weight:700;font-size:.88rem">Hội thoại</div>
      <div class="thread-list">${threadIds.map(tid => { const tp = byId(tid); if (!tp) return ""; const last = (CHATS[tid] || []).slice(-1)[0]; return `<a class="thread-item ${tid === id ? "on" : ""}" href="#/chat/${tid}">${avatar(tp, "sm")}<div class="ti-meta"><b>${esc(tp.name)}</b><div class="ti-last">${esc(last ? String(last.x).replace(/<[^>]*>/g, "") : "…")}</div></div></a>`; }).join("")}</div>
    </aside>
    <div class="${canChat ? "" : "locked"}" style="position:relative">
      ${!canChat ? `<div class="lock-overlay"><div class="card">${!ME
        ? `<div style="font-size:2rem">🔐</div><h3>Đăng nhập để nhắn tin an toàn</h3><p class="small muted">Đăng nhập và xác thực Verified để mở chat ẩn SĐT + cảnh báo cọc.</p><div style="display:grid;gap:8px"><button class="btn btn-primary btn-block" id="chatLogin">Đăng nhập tài khoản</button><button class="btn btn-yellow btn-block" id="chatDemoVer">⚡ Bật Verified (Demo) ngay</button></div>`
        : !isVerified(ME)
        ? `<div style="font-size:2rem">🔐</div><h3>Mở khóa Chat với HOMIE Verified</h3><p class="small muted">Xác thực video 10–15’ (0 lưu ảnh CCCD) giúp lọc tài khoản ảo.</p><div style="display:grid;gap:8px"><a class="btn btn-primary btn-block" href="#/xac-thuc">Xác thực 3 lớp – 150.000đ</a><button class="btn btn-yellow btn-block" id="chatDemoVer">⚡ Mở khóa Verified (Demo)</button></div>`
        : `<div style="font-size:2rem">⏳</div><h3>${esc(p.name)} chưa xác thực Verified</h3><p class="small muted">HOMIE chỉ mở chat giữa hai tài khoản Verified.</p><a class="btn btn-ghost btn-block" href="#/o-ghep">Xem người khác</a>`}</div></div>` : ""}
      <div class="card chat">
        <div class="chat-head">${avatar(p, "sm")}<div style="flex:1"><a href="#/ho-so/${p.id}" style="color:inherit"><b>${esc(p.name)}</b></a><div class="sub">● Đang hoạt động · SĐT đã ẩn</div></div>${m ? `<span class="badge b-verified">${m.overall}% Hợp Nhà</span>` : ""}<button class="btn btn-ghost btn-xs" id="reportChat">🚩</button></div>
        <div class="chat-body" id="chatBody"></div>
        <div class="quick">
          <button class="chip" data-q="Giờ giấc sinh hoạt của bạn thế nào?">⏰ Hỏi giờ giấc</button>
          <button class="chip" data-q="Điện nước bên mình chia thế nào vậy?">💰 Hỏi chia tiền</button>
          <button class="chip" data-q="Liên hệ mình qua số 0901234567 nhé">📱 Thử gửi SĐT</button>
          <button class="chip" data-q="Mình chuyển khoản cọc trước để giữ chỗ được không?">⚠️ Thử nói về cọc</button>
        </div>
        <form class="chat-input" id="chatForm"><input class="input" id="chatIn" placeholder="Nhập tin nhắn…" autocomplete="off" maxlength="300"><button class="btn btn-primary">Gửi</button></form>
      </div>
    </div>
    <div style="display:grid;gap:14px;align-content:start">
      <div class="card card-pad"><h3>🛡️ Lộ trình an toàn</h3>
        <div class="timeline">
          <div class="tl"><div class="when">≤48h</div><div class="what"><b>Chat làm quen</b>Hỏi lối sống, kiểm tra độ hợp.</div></div>
          <div class="tl"><div class="when">15–20’</div><div class="what"><b>Video 3 bên với Host</b>Thống nhất nội quy & ký thỏa thuận.</div></div>
          <div class="tl"><div class="when">Gặp mặt</div><div class="what"><b>Xem phòng ban ngày</b>Bấm “Tôi đã an toàn”.</div></div>
        </div>
        <button class="btn btn-primary btn-block btn-sm" id="bookHost">🎥 Đặt lịch Video 3 bên</button>
        <a class="btn btn-ghost btn-block btn-sm" style="margin-top:7px" href="#/thoa-thuan/${p.id}">📝 Soạn Thỏa thuận sống chung</a>
        <button class="btn btn-ghost btn-block btn-sm" style="margin-top:7px" id="withdraw">↩️ Rút lui an toàn</button>
      </div>
      ${room ? `<a class="card photo-card" href="#/phong/${room.id}"><div class="pc-img" style="height:110px"><img src="${esc(room.img)}" alt=""></div><div class="pc-body" style="padding:12px"><div class="xs muted">Phòng đang trao đổi</div><b class="xs">${esc(room.title)}</b><div style="color:var(--blue-700);font-weight:800;font-size:.86rem">${vnd(listingPrice(room).val)}/người</div></div></a>` : ""}
    </div>
  </div>`;

  const cl = $("#chatLogin"); if (cl) cl.onclick = () => openAuthModal("login");
  const cdv = $("#chatDemoVer"); if (cdv) cdv.onclick = quickDemoVerify;
  const body = $("#chatBody");
  const draw = () => { body.innerHTML = CHATS[id].map(msg => `<div class="msg ${msg.t}">${msg.t === "me" ? maskPhones(esc(msg.x)) : msg.x}</div>`).join(""); body.scrollTop = body.scrollHeight; };
  draw();
  const send = text => {
    if (!canChat || !text.trim()) return;
    CHATS[id].push({ t: "me", x: text });
    const risk = scanRisk(text);
    if (risk.phone) CHATS[id].push({ t: "alert", x: "📵 <b>SĐT / thông tin liên hệ ngoài đã được ẩn.</b> Giữ trao đổi trên HOMIE để hệ thống lưu nhật ký bảo vệ bạn." });
    if (risk.money) CHATS[id].push({ t: "alert", x: `⚠️ <b>Cảnh báo rủi ro cọc:</b> phát hiện từ khóa “${esc(risk.money)}”. Tuyệt đối <b>không chuyển tiền trước khi xem phòng & ký hợp đồng</b>.` });
    saveChats(CHATS); draw();
    setTimeout(() => { CHATS[id].push({ t: "them", x: botReply(p, text, risk) }); saveChats(CHATS); draw(); }, 700);
  };
  $("#chatForm").onsubmit = e => { e.preventDefault(); send($("#chatIn").value); $("#chatIn").value = ""; };
  $$("[data-q]").forEach(b => b.onclick = () => send(b.dataset.q));
  $("#reportChat").onclick = () => reportModal("Hội thoại với " + p.name);
  $("#withdraw").onclick = () => { delete CHATS[id]; saveChats(CHATS); toast("Đã rút lui an toàn 💙"); location.hash = "#/o-ghep"; };
  $("#bookHost").onclick = () => { if (!canChat) return toast("Cần cả hai Verified."); slotModal("🎥 Đặt Video 3 bên với Host HOMIE", "15–20 phút · Miễn phí trong gói Verified.", s => { CHATS[id].push({ t: "sys", x: `📅 Đã đặt Video 3 bên lúc <b>${s}</b>.` }); saveChats(CHATS); draw(); }); };
}
function pageChat(id) { inboxTab = "messages"; pageInbox(id); }

const PHONE_RE = /(\+?84|0)[\s.]?\d{2,3}[\s.]?\d{3}[\s.]?\d{3,4}/g;
const PHONE_TEST = new RegExp(PHONE_RE.source);
const maskPhones = s => s.replace(PHONE_RE, '<span class="masked">••• ẩn SĐT •••</span>');
function scanRisk(t) {
  const low = t.toLowerCase();
  const offWords = ["zalo", "facebook", "fb", "sđt", "sdt", "số điện thoại"];
  const contact = RISK_WORDS.filter(w => offWords.includes(w)).find(w => new RegExp(`(^|\\W)${w}(\\W|$)`, "i").test(low));
  const money = RISK_WORDS.filter(w => !offWords.includes(w)).find(w => low.includes(w));
  return { phone: PHONE_TEST.test(t) || !!contact, money };
}
function botReply(p, text, risk) {
  const t = text.toLowerCase();
  if (risk.money) return "Mình cũng theo quy định HOMIE: hẹn xem trực tiếp, ký hợp đồng rõ ràng rồi mới cọc nha 😊";
  if (risk.phone) return "Mình cứ nhắn trực tiếp trên HOMIE cho an toàn và có lưu lịch sử nhé!";
  if (/giờ|ngủ|dậy/.test(t)) return `Mình thường ngủ ${QUESTIONS[0].options[p.a.sleep - 1][1].toLowerCase()} và dậy ${QUESTIONS[1].options[p.a.wake - 1][1].toLowerCase()}.`;
  if (/tiền|điện|nước|chia/.test(t)) return `Về chi phí: ${QUESTIONS[7].options[p.a.money - 1][1].toLowerCase()}.`;
  return "Ok bạn! Bạn muốn đặt lịch Video 3 bên với Host HOMIE cuối tuần này không? 🙌";
}

function pageAgreement(id) {
  const p = getProfiles().find(x => x.id === id);
  if (!p) { location.hash = "#/o-ghep"; return; }
  if (!ME?.a) { app.innerHTML = `<div class="container agreement"><div class="card empty"><h3>Cần hồ sơ lối sống để tạo thỏa thuận</h3><a class="btn btn-primary" href="#/hop-nha">Tạo hồ sơ ngay</a></div></div>`; return; }
  const r = Match.compute(ME, p), t2 = (isVerified(ME) && ME?.sjt && p.sjt) ? Match.computeTier2(ME, p) : null;
  const sorted = Object.entries(r.dims).sort((a, b) => a[1] - b[1]);
  const key = "agree." + id, saved = store.get(key, { me: false, them: false }), today = new Date().toLocaleDateString("vi-VN");
  const topPartners = getServices().filter(s => s.status === "active" && s.rating >= 4.0).slice(0, 4);
  app.innerHTML = `<div class="container agreement"><a href="#/ho-so/${p.id}" class="small">← Quay lại hồ sơ</a>
    <div class="card doc" style="margin-top:12px">
      <div style="display:flex;justify-content:center;margin-bottom:10px"><img src="assets/logo.png" alt="" style="width:60px;border-radius:50%"></div>
      <h2>THỎA THUẬN SỐNG CHUNG ĐIỆN TỬ</h2><div class="doc-sub">HOMIE · ${today} · Chỉ số Hợp Nhà: <b>${r.overall}%</b>${t2 ? ` · Quiz Tầng 2: <b>${t2.score}%</b>` : ""}</div>
      <div class="grid g2" style="gap:12px;margin-bottom:18px">
        <div class="card card-pad" style="box-shadow:none"><div class="xs muted">BÊN A</div><b>${esc(ME.name)}</b></div>
        <div class="card card-pad" style="box-shadow:none"><div class="xs muted">BÊN B</div><b>${esc(p.name)}</b></div>
      </div>
      ${t2 && t2.autoClauses.length ? `
        <h3 style="margin-bottom:8px;color:var(--purple-600)">🧠 Điều khoản bù trừ tự động từ Quiz Tầng 2 (${t2.autoClauses.length} điểm lệch)</h3>
        ${t2.autoClauses.map(c => `<label class="clause auto" style="border-color:${c.severe ? "#fca5a5" : "#d8b4fe"};background:${c.severe ? "#fef2f2" : "#faf5ff"}"><input type="checkbox" checked ${saved.me ? "disabled" : ""}><div><div class="src" style="color:${c.severe ? "var(--red-600)" : "var(--purple-600)"}">${c.icon} ${esc(c.axis)} · ${c.severe ? "🚩 Ưu tiên chốt cứng" : "⚡ Quy tắc bù trừ Host"}</div><div class="ct">${esc(c.text)}</div></div></label>`).join("")}
      ` : ""}
      <h3 style="margin-top:14px;margin-bottom:8px">✨ Điều khoản theo 8 trục lối sống (Tầng 1)</h3>
      ${sorted.map(([d, v]) => `<label class="clause ${v < 80 ? "auto" : ""}"><input type="checkbox" ${v < 80 ? "checked" : ""} ${saved.me ? "disabled" : ""}><div><div class="src">${DIMS[d].icon} ${DIMS[d].label} · ${v}%</div><div class="ct">${CLAUSES[d]}</div></div></label>`).join("")}
      <h3 style="margin-top:16px">Điều khoản chung & Bảo vệ trước khi cọc</h3>${BASE_CLAUSES.map(c => `<label class="clause"><input type="checkbox" checked disabled><div class="ct">${c}</div></label>`).join("")}
      <div class="sign-row">
        <div class="sign-box ${saved.me ? "signed" : ""}">${saved.me ? `<div><div class="signature">${esc(ME.name)}</div><div class="xs">✓ Đã ký · ${today}</div></div>` : `<div><input class="input" id="signName" value="${esc(ME.name)}"><button class="btn btn-primary btn-sm" style="margin-top:8px" id="signBtn">✍️ Ký điện tử</button></div>`}</div>
        <div class="sign-box ${saved.them ? "signed" : ""}">${saved.them ? `<div><div class="signature">${esc(p.name)}</div><div class="xs">✓ Đã ký · ${today}</div></div>` : `<div class="muted small">⏳ Chờ ${esc(p.name)} ký</div>`}</div>
      </div>
    </div>

    ${saved.me ? `
    <div class="movein-box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <span class="ed-tag-dark" style="margin-bottom:6px">📦 Mở khóa sau khi ký Thỏa thuận</span>
          <h3 style="margin:0;color:#fff;font-size:1.25rem">Checklist Dọn Vào Phòng Mới (Đối tác ≥ 4,0★ khuyên dùng)</h3>
          <p class="xs" style="color:rgba(214,234,255,.84);margin:4px 0 0">Dùng mã độc quyền <b style="color:var(--yellow-400)">HOMIE-DONVAO</b> để nhận 5 thùng carton miễn phí & giá niêm yết công khai (đối tác &lt; 3,5★ tự ẩn).</p>
        </div>
        <a class="btn btn-yellow btn-sm" href="#/dich-vu">Mở toàn bộ dịch vụ →</a>
      </div>
      <div class="grid g2" style="gap:12px">
        ${topPartners.map(s => `<div class="movein-card">
          <div style="display:flex;justify-content:space-between;align-items:center"><span class="xs" style="color:var(--yellow-400);font-weight:700">${SERVICE_CATS[s.cat].icon} ${SERVICE_CATS[s.cat].label} · ★ ${s.rating.toFixed(1)}</span><b style="color:#fff">${vnd(s.price)}</b></div>
          <b class="small">${esc(s.name)} — ${esc(s.title)}</b>
          <span class="xs" style="opacity:.8">⏱️ ${esc(s.sla)} · Mã: <b>HOMIE-DONVAO</b></span>
          <a href="#/dich-vu" class="btn-dock-glass" style="align-self:flex-start;padding:5px 11px;font-size:.73rem;margin-top:4px">Đặt lịch ngay →</a>
        </div>`).join("")}
      </div>
    </div>` : ""}

    <div style="display:flex;gap:10px;justify-content:center;margin-top:14px"><button class="btn btn-ghost" onclick="window.print()">🖨️ In / PDF</button><a class="btn btn-primary" href="#/tai-khoan">Tài khoản →</a></div>
  </div>`;
  const b = $("#signBtn");
  if (b) b.onclick = () => { store.set(key, { me: true, them: false, name: p.name, date: today }); toast("✍️ Đã ký! Mở khóa Checklist Dọn Vào Phòng Mới bên dưới."); router(); setTimeout(() => { store.set(key, { me: true, them: true, name: p.name, date: today }); if (location.hash === "#/thoa-thuan/" + id) router(); }, 1500); };
}

/* =========================================================
   CHỨC NĂNG 7: DỊCH VỤ HỖ TRỢ & CẨM NANG
   ========================================================= */
let svCat = "", showHiddenSv = false;
function pageServices() {
  const all = getServices(), visible = all.filter(s => (!svCat || s.cat === svCat) && (showHiddenSv || s.status === "active"));
  app.innerHTML = `<div class="container page-head"><span class="eyebrow">🛠️ Hệ sinh thái dọn nhà</span><h1 style="font-size:2rem;margin-bottom:4px">Dịch vụ chuyển nhà, vệ sinh, sửa chữa & nội thất</h1><p class="muted small">Niêm yết giá minh bạch. Đối tác dưới <b>3,5★</b> tự động tạm ẩn.</p></div>
  <div class="container" style="padding-bottom:68px">
    <div class="toolbar"><div class="tabs"><button class="${svCat === "" ? "on" : ""}" data-svcat="">Tất cả (${all.filter(x => x.status === "active").length})</button>${Object.entries(SERVICE_CATS).map(([k, v]) => `<button class="${svCat === k ? "on" : ""}" data-svcat="${k}">${v.icon} ${v.label}</button>`).join("")}</div>
      <label class="small muted" style="display:flex;gap:7px;align-items:center;cursor:pointer"><input type="checkbox" id="toggleHidSv" ${showHiddenSv ? "checked" : ""}> Hiện cả đối tác tạm ẩn (&lt;3,5★)</label></div>
    <div class="grid g2">${visible.map(s => {
      const cat = SERVICE_CATS[s.cat], hidden = s.status !== "active" || s.rating < 3.5;
      return `<div class="card photo-card" style="${hidden ? "opacity:.6;filter:grayscale(.35)" : ""}">
        <div class="pc-img" style="height:185px"><img src="${esc(s.img || cat.img)}" alt="${esc(s.title)}" loading="lazy" />
          <div style="position:absolute;top:11px;left:11px;z-index:2;display:flex;gap:6px"><span class="badge" style="background:rgba(255,255,255,.94);color:var(--ink)">${cat.icon} ${cat.label}</span>${hidden ? '<span class="badge b-warn">Tạm ẩn (<3,5★)</span>' : '<span class="badge b-room" style="background:rgba(255,255,255,.94)">✓ Xác minh</span>'}</div>
        </div>
        <div class="pc-body" style="padding:18px 20px"><div class="xs muted"><b>${esc(s.name)}</b> · ⏱️ ${esc(s.sla)}</div><h3>${esc(s.title)}</h3><p class="small muted" style="margin:0 0 8px">${esc(s.desc)}</p>
          <div class="meta" style="margin-bottom:10px"><span>${stars(s.rating)}</span><span>📦 ${s.orders} đơn</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px dashed var(--line);margin-top:auto"><div><b style="font-size:1.18rem;color:var(--blue-700)">${vnd(s.price)}</b> <span class="xs muted">/ ${esc(s.unit)}</span></div>${hidden ? '<button class="btn btn-ghost btn-sm" disabled>Tạm ngưng</button>' : `<button class="btn btn-primary btn-sm" data-book="${s.id}">📅 Đặt lịch</button>`}</div>
        </div></div>`;
    }).join("")}</div>
  </div>`;
  $$("[data-svcat]").forEach(b => b.onclick = () => { svCat = b.dataset.svcat; pageServices(); });
  $("#toggleHidSv").onchange = e => { showHiddenSv = e.target.checked; pageServices(); };
  $$("[data-book]").forEach(b => b.onclick = () => {
    const s = all.find(x => x.id === b.dataset.book); if (!s) return;
    modal(`<h3>📅 Đặt dịch vụ · ${esc(s.name)}</h3><p class="small muted">${esc(s.title)} · <b>${vnd(s.price)}</b></p>
      <div class="field"><label>Thời gian *</label><input class="input" type="datetime-local" id="bkTime"></div>
      <div class="field"><label>Địa chỉ *</label><input class="input" id="bkAddr" placeholder="VD: Đường Linh Trung, TP. Thủ Đức"></div>
      <div class="field"><label>SĐT *</label><input class="input" id="bkPhone" value="${esc(ME?.phone || "0909123456")}"></div>
      <div style="display:flex;gap:10px"><button class="btn btn-ghost" data-close>Huỷ</button><button class="btn btn-primary" id="bkOk">Xác nhận</button></div>`);
    $("#bkOk").onclick = () => { if (!$("#bkTime").value || !$("#bkAddr").value.trim()) return toast("Điền đủ thời gian & địa chỉ."); const bk = getBookings(); bk.unshift({ id: "DV-" + Math.floor(1000 + Math.random() * 8999), partner: s.name, title: s.title, price: s.price, when: $("#bkTime").value.replace("T", " "), addr: $("#bkAddr").value.trim(), at: Date.now() }); saveBookings(bk); closeModal(); toast("🎉 Đặt dịch vụ thành công!"); };
  });
}

let blogTag = "";
function pageBlog() {
  const tags = [...new Set(BLOG_POSTS.map(b => b.tag))], list = BLOG_POSTS.filter(b => !blogTag || b.tag === blogTag);
  app.innerHTML = `<div class="container page-head"><span class="eyebrow">📚 Kinh nghiệm hữu ích</span><h1 style="font-size:2rem;margin-bottom:4px">Cẩm nang thuê trọ & ở ghép an toàn</h1><p class="muted small">Mẹo chống lừa cọc, checklist kiểm tra phòng & hợp đồng, và bí kíp sống chung hòa thuận.</p></div>
  <div class="container" style="padding-bottom:68px">
    <div class="toolbar"><div class="tabs"><button class="${blogTag === "" ? "on" : ""}" data-btag="">Tất cả (${BLOG_POSTS.length})</button>${tags.map(t => `<button class="${blogTag === t ? "on" : ""}" data-btag="${esc(t)}">${esc(t)}</button>`).join("")}</div></div>
    <div class="grid g2">${list.map(b => `<article class="card photo-card" style="cursor:pointer" data-read-blog="${b.id}"><div class="pc-img" style="height:210px"><img src="${esc(b.img)}" alt="${esc(b.title)}" /></div><div class="pc-body" style="padding:20px"><div style="display:flex;justify-content:space-between"><span class="badge b-verified">${esc(b.tag)}</span><span class="xs muted">${b.date} · ${b.readTime}</span></div><h2 style="font-size:1.18rem;margin:6px 0">${esc(b.title)}</h2><p class="small muted">${esc(b.excerpt)}</p><span class="small" style="color:var(--blue-700);font-weight:700;margin-top:auto">Đọc chi tiết →</span></div></article>`).join("")}</div>
  </div>`;
  $$("[data-btag]").forEach(b => b.onclick = () => { blogTag = b.dataset.btag; pageBlog(); });
  $$("[data-read-blog]").forEach(c => c.onclick = () => openBlogModal(c.dataset.readBlog));
}

/* =========================================================
   CHỨC NĂNG 4 & 8: TÀI KHOẢN THEO PHÂN QUYỀN (#/tai-khoan)
   ========================================================= */
let accTab = "profile";
window.openSavedTab = () => { accTab = "saved"; location.hash = "#/tai-khoan"; if (location.hash === "#/tai-khoan") pageAccount(); };

function pageAccount() {
  const savedListings = getAllListings().filter(r => getSavedIds().includes(r.id));
  if (!ME) {
    if (accTab === "saved") {
      app.innerHTML = `<div class="container" style="padding:32px 0 70px">
        <div class="toolbar"><div><span class="eyebrow">❤️ Danh sách yêu thích</span><h1 style="font-size:1.85rem;margin:0">Tin đã lưu (${savedListings.length})</h1></div><button class="btn btn-primary btn-sm" id="accLogin">🔐 Đăng nhập tài khoản</button></div>
        ${savedListings.length ? `<div class="grid g3">${savedListings.map(roomCard).join("")}</div>` : `<div class="card empty"><h3>Chưa có tin đã lưu</h3></div>`}
      </div>`;
      bindCardActions(); $("#accLogin").onclick = () => openAuthModal("login");
      return;
    }
    app.innerHTML = `<div class="container" style="padding:40px 0 70px">
      <div class="card card-pad center" style="max-width:680px;margin:0 auto;padding:36px 26px">
        <div style="font-size:2.8rem;margin-bottom:8px">🔐</div>
        <h1>Đăng nhập vào HOMIE</h1>
        <p class="muted small">Hệ thống phân quyền rõ ràng: <b>Thành viên tìm phòng/ở ghép</b>, <b>Chủ trọ / Môi giới xác thực</b> và <b>Quản trị viên (Admin)</b>.</p>
        <div class="role-pick-grid" style="margin:20px 0;text-align:left">
          <button type="button" class="rp-btn" data-acclog="0"><span class="ri">👤</span><div><b>Minh Anh · Thành viên / SV</b><small>Ở ghép & gói SV 99k · user@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-acclog="1"><span class="ri">🏠</span><div><b>Chú Hùng · Chủ trọ</b><small>Gói Chính chủ 199k · chutro@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-acclog="2"><span class="ri">💼</span><div><b>Anh Tuấn · Môi giới</b><small>Gói Đối tác 299k · moigioi@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-acclog="3"><span class="ri">🚚</span><div><b>Chuyển Trọ 247 · Đối tác</b><small>Checklist dọn phòng · doitac@homie.vn</small></div></button>
          <button type="button" class="rp-btn" data-acclog="4" style="border-color:#fecdd3;background:#fff1f2;grid-column:1/-1"><span class="ri">⚙️</span><div><b>Quản trị viên (Admin)</b><small>Mở cổng Quản trị · admin@homie.vn</small></div></button>
        </div>
        <button class="btn btn-primary" id="openAuthMain">Đăng nhập / Đăng ký bằng Email</button>
      </div>
    </div>`;
    $$("[data-acclog]").forEach(b => b.onclick = () => loginAs(DEMO_ACCOUNTS[+b.dataset.acclog]));
    $("#openAuthMain").onclick = () => openAuthModal("login");
    return;
  }

  const role = getRole(), rm = ROLE_META[role];
  const myListings = getAllListings().filter(r => r.owner === ME.id || (role === "user" && r.owner === "me"));
  const myIds = new Set(myListings.map(r => r.id));
  const viewReqs = getViewReqs().filter(v => isAdmin() || myIds.has(v.listingId));
  const invites = getInvites(), bookings = getBookings();
  const ps = persona(ME);

  app.innerHTML = `<div class="container" style="padding:26px 0 70px">
    <div class="dash-head">
      <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
        ${avatar(ME, "lg")}
        <div>
          <span class="eyebrow" style="background:rgba(255,255,255,.18);color:#ffd85c;margin-bottom:6px">${rm.icon} ${rm.label}</span>
          <h1 style="font-size:1.7rem">${esc(ME.name)}</h1>
          <div class="muted small">${esc(ME.email || "")} · ${esc(ME.job || "")} · 📍 ${esc(ME.area || "TP. Thủ Đức")}</div>
          <div class="tags" style="margin-top:8px">${badges(ME)}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${isAdmin() ? '<a class="btn btn-danger btn-sm" href="#/quan-tri">⚙️ Mở Bảng Quản trị</a>' : ""}
        <a class="btn btn-yellow btn-sm" href="${isHost() ? "#/dang-tin/cho-thue" : "#/dang-tin/o-ghep"}">➕ Đăng tin mới</a>
        <button class="btn btn-white btn-sm" id="btnSwitchRole">🔁 Đổi vai trò</button>
        <button class="btn btn-glass btn-sm" id="btnLogout">Đăng xuất</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="card kpi"><div class="kl">Tin đã đăng</div><div class="kv">${myListings.length}</div><div class="ks">${isHost() ? "Cho thuê của bạn" : "Tin ở ghép"}</div></div>
      <div class="card kpi"><div class="kl">${isHost() ? "Lịch hẹn xem phòng" : "Tin đã lưu ❤️"}</div><div class="kv">${isHost() ? viewReqs.length : savedListings.length}</div><div class="ks">${isHost() ? "Khách thuê gửi tới" : "Danh sách yêu thích"}</div></div>
      <div class="card kpi"><div class="kl">Lời mời ở ghép</div><div class="kv">${invites.length}</div><div class="ks">Lịch sử kết nối</div></div>
      <div class="card kpi"><div class="kl">Dịch vụ đã đặt</div><div class="kv">${bookings.length}</div><div class="ks">Chuyển nhà, vệ sinh…</div></div>
    </div>

    <div class="toolbar">
      <div class="tabs">
        <button class="${accTab === "profile" ? "on" : ""}" data-atab="profile">👤 Hồ sơ</button>
        <button class="${accTab === "plan" ? "on" : ""}" data-atab="plan">💎 Gói dịch vụ</button>
        <button class="${accTab === "posts" ? "on" : ""}" data-atab="posts">🏠 Tin đã đăng (${myListings.length})</button>
        ${isHost() ? `<button class="${accTab === "viewreqs" ? "on" : ""}" data-atab="viewreqs">📅 Khách hẹn xem (${viewReqs.length})</button>` : ""}
        <button class="${accTab === "saved" ? "on" : ""}" data-atab="saved">❤️ Đã lưu (${savedListings.length})</button>
        <button class="${accTab === "bookings" ? "on" : ""}" data-atab="bookings">🛠️ Dịch vụ (${bookings.length})</button>
      </div>
      <a class="btn btn-primary btn-xs" href="#/xac-thuc">💎 Đăng ký / Nâng cấp gói</a>
    </div>
    <div id="accBody"></div>
  </div>`;

  $("#btnSwitchRole").onclick = () => openAuthModal("login");
  $("#btnLogout").onclick = logout;
  $$("[data-atab]").forEach(b => b.onclick = () => { accTab = b.dataset.atab; pageAccount(); });
  const body = $("#accBody");

  if (accTab === "profile") {
    body.innerHTML = `<div class="grid g2">
      <form class="card card-pad" id="editProfileForm">
        <h3>✏️ Thông tin cá nhân</h3>
        <div class="form-grid">
          <div class="field"><label>Tên hiển thị</label><input class="input" id="epName" value="${esc(ME.name)}" required></div>
          <div class="field"><label>Số điện thoại</label><input class="input" id="epPhone" value="${esc(ME.phone || "")}"></div>
          <div class="field"><label>Khu vực chính</label><select class="input" id="epArea">${AREAS.map(a => `<option ${ME.area === a ? "selected" : ""}>${a}</option>`).join("")}</select></div>
          <div class="field"><label>Vai trò tài khoản</label><input class="input" value="${esc(rm.label)}" disabled></div>
        </div>
        <div class="field"><label>Giới thiệu</label><textarea class="input" id="epBio" rows="3">${esc(ME.bio || "")}</textarea></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" type="submit">💾 Lưu thay đổi</button>
          ${role === "user" ? '<button type="button" class="btn btn-ghost btn-sm" id="upHostBtn">🏠 Chuyển sang Chủ trọ</button>' : ""}
        </div>
      </form>
      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">${ps.icon} Phong cách: ${ps.name}</h3><a class="btn btn-ghost btn-xs" href="#/hop-nha">Cập nhật quiz</a></div>
        <p class="small muted">Dùng cho chuyên mục <b>Ở ghép</b> để tính Chỉ số Hợp Nhà 2 chiều với các hồ sơ khác.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/ket-qua">🪪 Tải thẻ lối sống PNG</a><a class="btn btn-ghost btn-sm" href="#/tin-nhan">💬 Mở hộp thư</a></div>
      </div>
    </div>`;
    $("#editProfileForm").onsubmit = e => { e.preventDefault(); ME.name = $("#epName").value.trim() || ME.name; ME.phone = $("#epPhone").value.trim(); ME.area = $("#epArea").value; ME.bio = $("#epBio").value.trim(); saveMe(); toast("✓ Đã lưu hồ sơ!"); pageAccount(); };
    const uh = $("#upHostBtn"); if (uh) uh.onclick = () => { ME.accountRole = "host"; ME.posterType = "chu-tro"; saveMe(); toast("🏠 Đã mở quyền Chủ trọ (đăng tin Cho thuê)!"); pageAccount(); };
  } else if (accTab === "posts") {
    body.innerHTML = myListings.length ? `<div class="grid g2">${myListings.map(r => {
      const poster = POSTER_TYPES[r.posterType] || POSTER_TYPES["chu-tro"];
      const st = r.status === "approved" ? '<span class="badge b-room">✓ Đang hiển thị</span>' : r.status === "pending" ? '<span class="badge b-field">⏳ Chờ duyệt QC3</span>' : '<span class="badge b-basic">Đang ẩn</span>';
      return `<div class="card photo-card">
        <div class="pc-img" style="height:150px"><img src="${esc(r.img)}" alt="" /></div>
        <div class="pc-body">
          <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><span class="badge ${poster.cls}">${poster.icon} ${r.mode === "o-ghep" ? "Ở ghép" : poster.short}</span>${st}</div>
          <h3 style="margin:4px 0"><a href="#/phong/${r.id}" style="color:inherit">${esc(r.title)}</a></h3>
          <div class="meta"><span>📍 ${esc(r.area)}</span><span>💰 ${vnd(listingPrice(r).val)}${listingPrice(r).unit}</span><span>📐 ${r.size}m²</span></div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px">
            <a class="btn btn-ghost btn-xs" href="#/phong/${r.id}">👁️ Xem</a>
            <button class="btn btn-primary btn-xs" data-confirm-r="${r.id}">✓ Còn trống</button>
            <button class="btn btn-ghost btn-xs" data-toggle-r="${r.id}">${r.status === "hidden" ? "Hiện lại" : "Tạm ẩn"}</button>
            ${r.id.startsWith("cu") || r.id.startsWith("ru") ? `<button class="btn btn-ghost btn-xs" style="color:var(--red-600)" data-del-r="${r.id}">🗑️</button>` : ""}
          </div>
        </div>
      </div>`;
    }).join("")}</div>` : `<div class="card empty"><h3>Bạn chưa đăng tin nào</h3><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn btn-primary btn-sm" href="#/dang-tin/cho-thue">🏠 Đăng tin Cho thuê</a><a class="btn btn-yellow btn-sm" href="#/dang-tin/o-ghep">🤝 Đăng tin Ở ghép</a></div></div>`;
    $$("[data-confirm-r]").forEach(b => b.onclick = () => { const id = b.dataset.confirmR, mods = store.get("listingMods", {}); mods[id] = { ...(mods[id] || {}), confirm: 0 }; store.set("listingMods", mods); toast("✓ Đã cập nhật 'Còn trống hôm nay'!"); pageAccount(); });
    $$("[data-toggle-r]").forEach(b => b.onclick = () => { const id = b.dataset.toggleR, cur = getAllListings().find(x => x.id === id), nextSt = cur?.status === "hidden" ? "approved" : "hidden"; const mods = store.get("listingMods", {}); mods[id] = { ...(mods[id] || {}), status: nextSt }; store.set("listingMods", mods); toast("Đã cập nhật hiển thị tin."); pageAccount(); });
    $$("[data-del-r]").forEach(b => b.onclick = () => { store.set("userListings", store.get("userListings", []).filter(x => x.id !== b.dataset.delR)); toast("Đã xóa tin."); pageAccount(); });
  } else if (accTab === "viewreqs" && isHost()) {
    body.innerHTML = viewReqs.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Tin cho thuê</th><th>Khách hẹn xem</th><th>Thời gian & Ghi chú</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${viewReqs.map(v => {
        const rmItem = getAllListings().find(x => x.id === v.listingId);
        return `<tr><td><a href="#/phong/${v.listingId}"><b>${esc(rmItem?.title || v.listingId)}</b></a></td><td><b>${esc(v.fromName)}</b><div class="xs muted">📞 ${esc(v.phone)}</div></td><td><b>${esc(v.when)}</b><div class="xs muted">${esc(v.note || "–")}</div></td><td>${v.status === "confirmed" ? '<span class="badge b-room">✓ Đã duyệt lịch</span>' : v.status === "declined" ? '<span class="badge b-basic">Đã từ chối</span>' : '<span class="badge b-field">⏳ Chờ xác nhận</span>'}</td>
          <td style="white-space:nowrap">${v.status === "pending" ? `<button class="btn btn-primary btn-xs" data-vr="confirmed|${v.id}">✓ Xác nhận</button> <button class="btn btn-ghost btn-xs" data-vr="declined|${v.id}">Huỷ</button>` : '<span class="xs muted">Đã xử lý</span>'}</td></tr>`;
      }).join("")}</tbody></table></div>` : `<div class="card empty"><h3>Chưa có yêu cầu hẹn xem phòng nào</h3></div>`;
    $$("[data-vr]").forEach(b => b.onclick = () => { const [st, id] = b.dataset.vr.split("|"), list = getViewReqs(), it = list.find(x => x.id === id); if (it) { it.status = st; saveViewReqs(list); toast("✓ Đã cập nhật lịch hẹn xem!"); pageAccount(); } });
  } else if (accTab === "saved") {
    body.innerHTML = savedListings.length ? `<div class="grid g2">${savedListings.map(roomCard).join("")}</div>` : `<div class="card empty"><h3>Chưa lưu tin nào</h3></div>`;
    bindCardActions(body);
  } else if (accTab === "plan") {
    const myOrders = getOrders().filter(o => o.userId === ME.id || isAdmin());
    body.innerHTML = `<div class="grid g2">
      <div class="card card-pad">
        <h3>💎 Gói hiện tại theo vai trò (${rm.short})</h3>
        <p class="small muted">Trạng thái: <b>${isVerified(ME) ? "✓ HOMIE Verified" : "Gói Khám phá (0đ)"}</b>${ME.activePlan ? ` · ${esc(ME.activePlan)}` : ""}${ME.b2bPlan ? ` · ${esc(ME.b2bPlan)}` : ""}</p>
        ${isEduVerified() ? `<div class="insight good" style="padding:9px 12px;margin-bottom:10px"><span class="ii">🎓</span><div class="xs">Email sinh viên: <b>${esc(getEduEmail())}</b> · Đã mở khóa ưu đãi 99k & gia hạn 69k!</div></div>` : ""}
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-primary btn-sm" href="#/xac-thuc">💎 Xem & Đăng ký gói cho ${rm.short} →</a>
          <button type="button" class="btn btn-ghost btn-sm" id="accParentCert">📄 Bản tóm tắt gửi phụ huynh</button>
          <a class="btn btn-ghost btn-sm" href="#/hop-nha/tang-2">🧠 Làm Quiz Tầng 2</a>
        </div>
      </div>
      <div class="card card-pad">
        <h3>🧾 Lịch sử đăng ký gói (${myOrders.length})</h3>
        ${myOrders.length ? myOrders.map(o => `<div class="review"><div class="rv-head"><span><b>${esc(o.id)}</b> · ${esc(o.planName)}</span><span class="badge b-room">${vnd(o.amount)}</span></div><div class="xs muted">${esc(o.cycle)}${o.eduEmail ? " · 🎓 " + esc(o.eduEmail) : ""} · ${fmtTime(o.at)}</div></div>`).join("") : '<p class="small muted">Chưa có giao dịch gói nào.</p>'}
      </div>
    </div>`;
    $("#accParentCert").onclick = openParentSummaryModal;
  } else if (accTab === "bookings") {
    body.innerHTML = bookings.length ? `<div class="grid g2">${bookings.map(bk => `<div class="card card-pad"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span class="badge b-verified">${bk.id}</span><span class="badge b-room">✓ Đã đặt</span></div><h3>${esc(bk.title)}</h3><div class="small muted">${esc(bk.partner)} · <b>${vnd(bk.price)}</b></div><div class="xs muted">📅 ${esc(bk.when)} · 📍 ${esc(bk.addr)}</div><button class="btn btn-ghost btn-xs" style="margin-top:9px;color:var(--red-600)" data-cbk="${bk.id}">Huỷ</button></div>`).join("")}</div>` : `<div class="card empty"><h3>Chưa đặt dịch vụ nào</h3><a class="btn btn-primary btn-sm" href="#/dich-vu">Xem dịch vụ</a></div>`;
    $$("[data-cbk]").forEach(b => b.onclick = () => { saveBookings(getBookings().filter(x => x.id !== b.dataset.cbk)); pageAccount(); });
  }
}

/* =========================================================
   CHỨC NĂNG 9: HỖ TRỢ KHÁCH HÀNG & TRUNG TÂM AN TOÀN
   ========================================================= */
let supTab = "safety";
function pageSupport() {
  const inc = store.get("incident"), move = store.get("moveIn"), safeLog = store.get("safeLog", []), tickets = getTickets();
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toLocaleDateString("vi-VN"); };
  const steps = [["B1. Tiếp nhận", "Khẩn ≤2h, thường ≤48h."], ["B2. Ngăn chặn", "Tạm ẩn tin / khóa tạm tài khoản."], ["B3. Xác minh", "Đối chiếu nhật ký, hòa giải."], ["B4. Hỗ trợ", "Gợi ý chỗ ở mới, cung cấp log."], ["B5. Lưu vết", "Cập nhật Blacklist."]];

  app.innerHTML = `<div class="container page-head"><div class="toolbar" style="margin-bottom:6px">
    <div><span class="eyebrow">🎧 CSKH & Bảo vệ 8h–22h</span><h1 style="font-size:1.95rem;margin-bottom:0">Trung tâm Hỗ trợ & An toàn HOMIE</h1></div>
    <div class="tabs">
      <button class="${supTab === "safety" ? "on" : ""}" data-stab="safety">🛡️ An toàn</button>
      <button class="${supTab === "ticket" ? "on" : ""}" data-stab="ticket">🎧 Phản ánh (${tickets.length})</button>
      <button class="${supTab === "faq" ? "on" : ""}" data-stab="faq">❓ FAQ</button>
    </div>
  </div></div><div class="container" style="padding-bottom:70px" id="supBody"></div>`;
  $$("[data-stab]").forEach(b => b.onclick = () => { supTab = b.dataset.stab; pageSupport(); });
  const body = $("#supBody");

  if (supTab === "safety") {
    body.innerHTML = `<div style="display:grid;gap:20px">
      <div class="safe-hero"><div><span class="eyebrow" style="background:rgba(255,255,255,.16);color:#ffd85c">🛡️ Đồng hành mọi bước</span><h2>Không bỏ rơi bạn sau khi gặp mặt hay dọn vào.</h2><p>Đi xem phòng? Bấm nút khi bạn đã về an toàn. HOMIE nhắc bạn & người thân nếu quá giờ hẹn.</p><p class="small">${safeLog.length ? `Lần bấm gần nhất: <b>${new Date(safeLog[safeLog.length - 1]).toLocaleString("vi-VN")}</b>` : "Bạn chưa có lịch gặp mặt nào."}</p><button class="btn btn-yellow btn-sm" id="planMeet">📅 Lên lịch gặp & chia sẻ</button></div><button class="safe-btn" id="safeBtn">✓<br>TÔI ĐÃ<br>AN TOÀN</button></div>
      <div class="grid g2">
        <div class="card card-pad"><h3>📍 Quy tắc xem phòng an toàn</h3><ul class="ul-check" style="margin:0"><li>Gặp vào ban ngày, nơi công cộng hoặc đi cùng bạn bè</li><li>Chia sẻ giờ & địa chỉ cho người thân qua HOMIE</li><li>Không chuyển cọc trước khi xem phòng & ký hợp đồng</li><li>Bấm “Tôi đã an toàn” sau khi kết thúc buổi hẹn</li></ul></div>
        <div class="card card-pad"><h3>🏠 Đồng hành sau dọn vào</h3>${move ? `<div class="timeline"><div class="tl"><div class="when">${new Date(move).toLocaleDateString("vi-VN")}</div><div class="what"><b>Ngày dọn vào</b>Đã lưu thỏa thuận.</div></div><div class="tl"><div class="when">${addDays(move, 7)}</div><div class="what"><b>D+7 · Hỏi thăm</b>Đánh giá nhanh.</div></div><div class="tl"><div class="when">${addDays(move, 30)}</div><div class="what"><b>D+30 · Đánh giá 2 chiều</b>Ghi Lý lịch tín nhiệm.</div></div></div><button class="btn btn-ghost btn-sm" id="mediate">🤝 Yêu cầu hòa giải (≤48h)</button>` : `<p class="small muted">Kích hoạt mốc D+7 và D+30 khi bạn chính thức dọn vào.</p><button class="btn btn-primary btn-sm" id="moveIn">🏠 Tôi đã dọn vào</button>`}</div>
      </div>
      <div class="card card-pad"><h3 style="margin-bottom:10px">⚖️ Quy trình hỗ trợ & xử lý sự cố 3 cấp độ sau khi dọn vào</h3>
        <div class="grid g3">${INCIDENT_3_LEVELS.map(lv => `<div class="card card-pad" style="box-shadow:none;background:var(--blue-50)"><div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:6px"><span class="badge ${lv.cls}">${esc(lv.lv)}</span><span class="xs" style="font-weight:700;color:var(--blue-700)">${esc(lv.sla)}</span></div><b class="small" style="display:block;margin-bottom:4px">${esc(lv.title)}</b><p class="xs muted" style="margin:0">${esc(lv.desc)}</p></div>`).join("")}</div>
      </div>
      <div class="card card-pad"><div class="toolbar"><div><h3 style="margin:0">🚨 Quy trình xử lý sự cố 5 bước</h3><p class="xs muted" style="margin:0">Khẩn ≤2h (8h–22h; ngoài giờ tự động tạm ẩn) · Hòa giải ≤48h</p></div><button class="btn btn-danger btn-sm" id="reportBtn">🚩 Báo cáo sự cố</button></div>
        ${inc ? `<div class="insight ${inc.khan ? "bad" : "warn"}"><span class="ii">${inc.khan ? "🔴" : "🟡"}</span><div><b>Mã ${esc(inc.id || "HM-NEW")} đang xử lý</b> · ${fmtTime(inc.at)}</div></div>` : ""}
        <div class="incident-steps">${steps.map((s, i) => `<div class="inc ${inc && i < inc.step ? "on" : ""}"><b>${s[0]}</b>${s[1]}</div>`).join("")}</div>
      </div>
    </div>`;
    $("#safeBtn").onclick = () => { safeLog.push(Date.now()); store.set("safeLog", safeLog); toast("💚 Đã ghi nhận bạn an toàn!"); pageSupport(); };
    $("#planMeet").onclick = () => { modal(`<h3>📅 Lên lịch gặp xem phòng</h3><div class="field"><label>Thời gian</label><input class="input" type="datetime-local" id="mtTime"></div><div class="field"><label>Địa điểm</label><input class="input" id="mtPlace" placeholder="Quán cafe gần khu trọ"></div><button class="btn btn-primary btn-block" id="mtOk">Lưu lịch hẹn</button>`); $("#mtOk").onclick = () => { if (!$("#mtTime").value) return toast("Chọn thời gian."); closeModal(); toast("✓ Đã lưu lịch hẹn an toàn!"); }; };
    const mi = $("#moveIn"); if (mi) mi.onclick = () => { store.set("moveIn", Date.now()); toast("🏠 Đã kích hoạt D+7 & D+30!"); pageSupport(); };
    const md = $("#mediate"); if (md) md.onclick = () => toast("🤝 Đã gửi yêu cầu hòa giải (≤48h)!");
    $("#reportBtn").onclick = () => reportModal(null);
  } else if (supTab === "ticket") {
    body.innerHTML = `<div class="grid g2"><form class="card card-pad" id="supForm"><h3>📩 Gửi phản ánh / yêu cầu hỗ trợ</h3>
      <div class="field"><label>Chủ đề</label><select class="input" id="tkCat"><option>Hỗ trợ tài khoản & xác thực</option><option>Phản ánh tin sai giá / sai nguồn đăng</option><option>Hòa giải ở ghép</option><option>Phản ánh đối tác dịch vụ</option></select></div>
      <div class="field"><label>Mức độ</label><select class="input" id="tkPri"><option value="thuong">🟡 Thường (≤48h)</option><option value="khan">🔴 Khẩn cấp (≤2h)</option></select></div>
      <div class="field"><label>Tiêu đề *</label><input class="input" id="tkSub" required></div>
      <div class="field"><label>Nội dung *</label><textarea class="input" id="tkDet" rows="3" required></textarea></div>
      <button class="btn btn-primary" type="submit">📨 Gửi yêu cầu</button></form>
      <div class="card card-pad"><h3>📋 Ticket đã gửi (${tickets.length})</h3>${tickets.map(t => `<div class="review"><div class="rv-head"><span>${t.priority === "khan" ? "🔴" : "🟡"} ${esc(t.id)} · ${esc(t.subject)}</span>${t.status === "resolved" ? '<span class="badge b-room">✓ Xong</span>' : `<span class="badge b-field">B${t.step}/5</span>`}</div><p class="xs muted" style="margin:4px 0 0">${esc(t.detail)}</p></div>`).join("")}</div>
    </div>`;
    $("#supForm").onsubmit = e => { e.preventDefault(); const id = "HM-" + Math.floor(3000 + Math.random() * 6900), l = getTickets(); l.unshift({ id, type: "support", priority: $("#tkPri").value, target: $("#tkCat").value, user: ME?.name || "Khách", subject: $("#tkSub").value.trim(), detail: $("#tkDet").value.trim(), status: "open", step: 1, at: Date.now() }); saveTickets(l); toast(`✓ Đã tạo mã <b>${id}</b>!`); pageSupport(); };
  } else {
    body.innerHTML = `<div style="max-width:860px;margin:0 auto">${FAQS.map((f, i) => `<div class="faq-item ${i === 0 ? "open" : ""}"><button class="faq-q" type="button"><span><span class="badge b-verified" style="margin-right:8px">${esc(f.cat)}</span>${esc(f.q)}</span><span>▾</span></button><div class="faq-a">${esc(f.a)}</div></div>`).join("")}</div>`;
    $$(".faq-q").forEach(b => b.onclick = () => b.parentElement.classList.toggle("open"));
  }
}

/* =========================================================
   CHỨC NĂNG 10: QUẢN TRỊ HỆ THỐNG – BẢO VỆ PHÂN QUYỀN ADMIN
   ========================================================= */
let admTab = "overview", admListFilter = "";
function pageAdmin() {
  // ROUTE GUARD: Chặn tuyệt đối Khách, Thành viên và Chủ trọ!
  if (!isAdmin()) {
    app.innerHTML = `<div class="container" style="padding:56px 0 80px">
      <div class="card card-pad center" style="max-width:540px;margin:0 auto;padding:42px 28px;border-color:#fecdd3">
        <div style="font-size:3.2rem;margin-bottom:10px">🔒</div>
        <span class="badge b-warn" style="margin-bottom:10px">403 · Hạn chế truy cập</span>
        <h1>Khu vực chỉ dành cho Quản trị viên</h1>
        <p class="muted small">${ME
          ? `Bạn đang đăng nhập với quyền <b>${ROLE_META[getRole()].label}</b>, không có quyền truy cập trang Quản trị hệ thống.`
          : "Trang này được ẩn khỏi người dùng thường. Vui lòng đăng nhập bằng tài khoản Quản trị viên (Admin) để tiếp tục."}</p>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:20px">
          <button class="btn btn-danger" id="guardAdminLogin">🔑 Đăng nhập Admin</button>
          <a class="btn btn-ghost" href="#/">← Về trang chủ</a>
        </div>
        <p class="xs muted" style="margin:14px 0 0">Demo: <code>admin@homie.vn</code> / <code>admin123</code></p>
      </div>
    </div>`;
    $("#guardAdminLogin").onclick = () => openAuthModal("login", "Chọn <b>Quản trị viên (Admin)</b> hoặc nhập <code>admin@homie.vn</code> / <code>admin123</code>.");
    return;
  }

  const listings = getAllListings(), profiles = getProfiles(), landlords = getLandlords(), tickets = getTickets(), services = getServices(), bookings = getBookings(), consigns = getConsignments(), orders = getOrders();
  const pendingRooms = listings.filter(r => r.status === "pending").length;
  const openTickets = tickets.filter(t => t.status !== "resolved").length;
  const pendingConsigns = consigns.filter(c => c.status === "pending").length;
  const totalOrderRev = orders.reduce((s, o) => s + (o.amount || 0), 0);

  app.innerHTML = `<div class="container" style="padding:26px 0 70px">
    <div class="dash-head">
      <div><span class="eyebrow" style="background:rgba(255,255,255,.18);color:#ffd85c;margin-bottom:6px">⚙️ HOMIE Admin Panel</span>
        <h1 style="font-size:1.8rem">Quản trị hệ thống & Kiểm duyệt QC</h1>
        <div class="muted small">Phiên đăng nhập: <b>${esc(ME.email)}</b> · Quản lý tin Cho thuê, Ở ghép, Ký gửi, Đơn gói doanh thu, Tài khoản & Báo cáo.</div>
      </div>
      <div style="display:flex;gap:8px"><button class="btn btn-white btn-sm" id="admSwitch">🔁 Đổi vai trò</button><button class="btn btn-glass btn-sm" id="admOut">Đăng xuất</button></div>
    </div>
    <div class="kpi-grid">
      <div class="card kpi"><div class="kl">Tin Cho thuê / Ở ghép</div><div class="kv">${listings.filter(x => x.mode === "cho-thue").length} / ${listings.filter(x => x.mode === "o-ghep").length}</div><div class="ks" style="color:${pendingRooms ? "var(--orange-500)" : "var(--green-600)"}">${pendingRooms ? `⏳ ${pendingRooms} tin chờ duyệt` : "✓ Đã duyệt 100%"}</div></div>
      <div class="card kpi"><div class="kl">Đơn gói & Doanh thu</div><div class="kv">${orders.length} đơn</div><div class="ks" style="color:var(--green-600)">${vnd(totalOrderRev)} · Biên 80–83%</div></div>
      <div class="card kpi"><div class="kl">Ký gửi chủ nhà</div><div class="kv">${consigns.length}</div><div class="ks" style="color:${pendingConsigns ? "var(--orange-500)" : "var(--green-600)"}">${pendingConsigns ? `⏳ ${pendingConsigns} yêu cầu mới` : "✓ Đã liên hệ hết"}</div></div>
      <div class="card kpi"><div class="kl">Báo cáo / Dịch vụ</div><div class="kv">${openTickets} / ${services.filter(s => s.status === "active").length}</div><div class="ks">${openTickets} ca mở · ${bookings.length} đơn DV</div></div>
    </div>
    <div class="toolbar"><div class="tabs">
      <button class="${admTab === "overview" ? "on" : ""}" data-admtab="overview">📊 Tổng quan</button>
      <button class="${admTab === "listings" ? "on" : ""}" data-admtab="listings">🏠 Duyệt tin (${listings.length})</button>
      <button class="${admTab === "orders" ? "on" : ""}" data-admtab="orders">💳 Đơn gói (${orders.length})</button>
      <button class="${admTab === "consigns" ? "on" : ""}" data-admtab="consigns">📋 Ký gửi (${consigns.length})</button>
      <button class="${admTab === "users" ? "on" : ""}" data-admtab="users">👥 Tài khoản (${profiles.length + landlords.length})</button>
      <button class="${admTab === "tickets" ? "on" : ""}" data-admtab="tickets">🚨 Báo cáo (${openTickets})</button>
      <button class="${admTab === "partners" ? "on" : ""}" data-admtab="partners">🛠️ Dịch vụ (${services.length})</button>
    </div></div>
    <div id="admBody"></div>
  </div>`;

  $("#admSwitch").onclick = () => openAuthModal("login");
  $("#admOut").onclick = logout;
  $$("[data-admtab]").forEach(b => b.onclick = () => { admTab = b.dataset.admtab; pageAdmin(); });
  const body = $("#admBody");

  if (admTab === "overview") {
    const week = [["T2", 46], ["T3", 62], ["T4", 55], ["T5", 78], ["T6", 94], ["T7", 118], ["CN", 104]];
    body.innerHTML = `<div class="grid g2">
      <div class="card card-pad"><h3>📈 Lượt kết nối & xem tin 7 ngày</h3><div class="chart-bars">${week.map(([d, v]) => `<div class="cb-col"><span class="cb-val">${v}</span><div class="cb-bar" style="height:${Math.round(v / 125 * 120)}px"></div><small>${d}</small></div>`).join("")}</div></div>
      <div class="card card-pad"><h3>🏘️ Phân bổ nguồn đăng tin</h3><div style="display:grid;gap:12px;margin-top:12px">${Object.entries(POSTER_TYPES).map(([k, v]) => { const cnt = listings.filter(r => r.posterType === k).length; return barRow(`${v.icon} ${v.short} (${cnt})`, Math.round(cnt / listings.length * 100)); }).join("")}</div></div>
      <div class="card card-pad" style="grid-column:1/-1"><h3>📢 Thanh thông báo toàn website</h3><div style="display:flex;gap:10px;flex-wrap:wrap"><input class="input" id="admAnn" value="${esc(store.get("announcement", SEED_ANNOUNCEMENT))}" style="flex:1;min-width:260px"><button class="btn btn-primary btn-sm" id="saveAnn">💾 Cập nhật</button></div></div>
    </div>`;
    $("#saveAnn").onclick = () => { store.set("announcement", $("#admAnn").value.trim()); sessionStorage.removeItem("homie.annClosed"); renderAnnounce(); toast("✓ Đã cập nhật thông báo!"); };
  } else if (admTab === "listings") {
    const shown = listings.filter(r => !admListFilter || r.mode === admListFilter);
    body.innerHTML = `<div class="tags" style="margin-bottom:12px">
      <button class="chip ${admListFilter === "" ? "on" : ""}" data-alf="">Tất cả (${listings.length})</button>
      <button class="chip ${admListFilter === "cho-thue" ? "on" : ""}" data-alf="cho-thue">🔑 Cho thuê (${listings.filter(x => x.mode === "cho-thue").length})</button>
      <button class="chip ${admListFilter === "o-ghep" ? "on" : ""}" data-alf="o-ghep">🤝 Ở ghép (${listings.filter(x => x.mode === "o-ghep").length})</button>
    </div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Tin đăng</th><th>Chuyên mục & Nguồn</th><th>Giá & Khu vực</th><th>QC3</th><th>Hành động</th></tr></thead>
      <tbody>${shown.map(r => { const ps = POSTER_TYPES[r.posterType] || POSTER_TYPES["chu-tro"]; return `<tr>
        <td><div style="display:flex;align-items:center;gap:10px"><img src="${esc(r.img)}" alt="" style="width:56px;height:42px;object-fit:cover;border-radius:8px;flex:none"><div><a href="#/phong/${r.id}"><b>${esc(r.title)}</b></a><div class="xs muted">${r.size}m² · ${r.field ? "📍 Thực địa" : "Chưa thực địa"}</div></div></div></td>
        <td><span class="badge ${ps.cls}">${ps.icon} ${ps.short}</span><div class="xs muted">${r.mode === "o-ghep" ? "Ở ghép" : "Cho thuê"}</div></td>
        <td><b>${vnd(listingPrice(r).val)}</b><div class="xs muted">${esc(r.area)}</div></td>
        <td>${r.status === "approved" ? '<span class="badge b-room">✓ Đã duyệt</span>' : r.status === "pending" ? '<span class="badge b-field">⏳ Chờ duyệt</span>' : '<span class="badge b-basic">Đang ẩn</span>'}</td>
        <td style="white-space:nowrap">${r.status !== "approved" ? `<button class="btn btn-primary btn-xs" data-lst="approved|${r.id}">✓ Duyệt</button>` : `<button class="btn btn-ghost btn-xs" data-lst="hidden|${r.id}">Ẩn</button>`} <button class="btn btn-ghost btn-xs" data-field="${r.id}">${r.field ? "Bỏ 📍" : "📍 Thực địa"}</button></td>
      </tr>`; }).join("")}</tbody></table></div>`;
    $$("[data-alf]").forEach(b => b.onclick = () => { admListFilter = b.dataset.alf; pageAdmin(); });
    $$("[data-lst]").forEach(b => b.onclick = () => { const [st, id] = b.dataset.lst.split("|"), m = store.get("listingMods", {}); m[id] = { ...(m[id] || {}), status: st }; store.set("listingMods", m); toast("✓ Đã cập nhật QC3!"); pageAdmin(); });
    $$("[data-field]").forEach(b => b.onclick = () => { const id = b.dataset.field, cur = listings.find(x => x.id === id), m = store.get("listingMods", {}); m[id] = { ...(m[id] || {}), field: !cur.field, video: true }; store.set("listingMods", m); pageAdmin(); });
  } else if (admTab === "users") {
    body.innerHTML = `<h3 style="margin-bottom:10px">🏠 Chủ trọ, Quản lý & Môi giới (${landlords.length})</h3>
    <div class="table-wrap" style="margin-bottom:20px"><table class="data-table"><thead><tr><th>Đối tác</th><th>Phân loại</th><th>Khu vực</th><th>Chính sách phí</th><th>Uy tín</th></tr></thead>
      <tbody>${landlords.map(l => `<tr><td><div style="display:flex;align-items:center;gap:9px">${avatar(l, "sm")}<a href="#/ho-so/${l.id}"><b>${esc(l.name)}</b></a></div></td><td><span class="badge ${POSTER_TYPES[l.posterType].cls}">${POSTER_TYPES[l.posterType].icon} ${POSTER_TYPES[l.posterType].label}</span></td><td>${esc(l.area)}</td><td class="xs">${esc(l.brokerFee)}</td><td>${stars(l.trust)}</td></tr>`).join("")}</tbody></table></div>
    <h3 style="margin-bottom:10px">👤 Thành viên tìm phòng & ở ghép (${profiles.length})</h3>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Thành viên</th><th>Trường / Khu vực</th><th>Tín nhiệm</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${profiles.map(p => `<tr><td><div style="display:flex;align-items:center;gap:9px">${avatar(p, "sm")}<a href="#/ho-so/${p.id}"><b>${esc(p.name)}</b></a></div></td><td>${esc(p.job)}<div class="xs muted">${esc(p.area)}</div></td><td>${stars(p.trust)}</td><td>${badges(p)}</td>
        <td style="white-space:nowrap"><button class="btn btn-ghost btn-xs" data-uver="${p.id}">${isVerified(p) ? "Hạ Cơ bản" : "✓ Verified"}</button> <button class="btn btn-ghost btn-xs" style="color:${p.status === "locked" ? "var(--green-600)" : "var(--red-600)"}" data-ulock="${p.id}">${p.status === "locked" ? "Mở" : "⛔ Khóa"}</button></td></tr>`).join("")}</tbody></table></div>`;
    $$("[data-uver]").forEach(b => b.onclick = () => { const id = b.dataset.uver, p = profiles.find(x => x.id === id), m = store.get("profileMods", {}); m[id] = { ...(m[id] || {}), tier: isVerified(p) ? "basic" : "verified" }; store.set("profileMods", m); pageAdmin(); });
    $$("[data-ulock]").forEach(b => b.onclick = () => { const id = b.dataset.ulock, p = profiles.find(x => x.id === id), m = store.get("profileMods", {}); m[id] = { ...(m[id] || {}), status: p.status === "locked" ? "active" : "locked" }; store.set("profileMods", m); pageAdmin(); });
  } else if (admTab === "tickets") {
    body.innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã</th><th>Nội dung</th><th>Người gửi</th><th>Trạng thái</th><th>Xử lý</th></tr></thead>
      <tbody>${tickets.map(t => `<tr><td><b>${esc(t.id)}</b></td><td>${t.priority === "khan" ? '<span class="badge b-warn">🔴 KHẨN</span>' : '<span class="badge b-basic">🟡 Thường</span>'} <b>${esc(t.subject)}</b><div class="xs muted">${esc(t.detail)}</div></td><td>${esc(t.user)}</td><td>${t.status === "resolved" ? '<span class="badge b-room">✓ Xong</span>' : `<span class="badge b-field">B${t.step}/5</span>`}</td>
        <td style="white-space:nowrap">${t.status !== "resolved" ? `<button class="btn btn-ghost btn-xs" data-tstep="${t.id}">Tiến →</button> <button class="btn btn-primary btn-xs" data-tsolve="${t.id}">✓ Xong</button>` : '<span class="xs muted">Đóng</span>'}</td></tr>`).join("")}</tbody></table></div>`;
    $$("[data-tstep]").forEach(b => b.onclick = () => { const l = getTickets(), t = l.find(x => x.id === b.dataset.tstep); if (t) { t.step = Math.min(5, (t.step || 1) + 1); t.status = t.step >= 5 ? "resolved" : "processing"; saveTickets(l); pageAdmin(); } });
    $$("[data-tsolve]").forEach(b => b.onclick = () => { const l = getTickets(), t = l.find(x => x.id === b.dataset.tsolve); if (t) { t.step = 5; t.status = "resolved"; saveTickets(l); pageAdmin(); } });
  } else if (admTab === "orders") {
    body.innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã đơn</th><th>Khách hàng & Vai trò</th><th>Gói dịch vụ</th><th>Email SV / Chu kỳ</th><th>Số tiền</th><th>Trạng thái</th></tr></thead>
      <tbody>${orders.map(o => `<tr>
        <td><b>${esc(o.id)}</b><div class="xs muted">${fmtTime(o.at)}</div></td>
        <td><b>${esc(o.userName)}</b><div class="xs muted">${ROLE_META[o.role]?.short || o.role}</div></td>
        <td><b>${esc(o.planName)}</b></td>
        <td class="xs">${o.eduEmail ? `<span class="badge b-room">🎓 ${esc(o.eduEmail)}</span><div class="muted">${esc(o.cycle)}</div>` : esc(o.cycle)}</td>
        <td><b style="color:var(--blue-700)">${vnd(o.amount)}</b></td>
        <td><span class="badge b-room">✓ Đang hoạt động</span></td>
      </tr>`).join("")}</tbody></table></div>`;
  } else if (admTab === "consigns") {
    const stLbl = { pending: '<span class="badge b-field">⏳ Mới gửi</span>', contacted: '<span class="badge b-verified">📞 Đã liên hệ</span>', approved: '<span class="badge b-room">✓ Đã nhận QC3</span>' };
    body.innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã</th><th>Chủ nhà / SĐT</th><th>Tài sản & Địa chỉ</th><th>Giá dự kiến</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${consigns.map(c => `<tr>
        <td><b>${esc(c.id)}</b><div class="xs muted">${fmtTime(c.at)}</div></td>
        <td><b>${esc(c.ownerName)}</b><div class="xs muted">${esc(c.phone)}</div></td>
        <td><b>${PROPERTY_TYPES[c.type]?.icon || "🏠"} ${c.count} ${PROPERTY_TYPES[c.type]?.label || "phòng"}</b> · ${esc(c.area)}${c.useMerged ? ' <span class="merged-pill">Sau sáp nhập</span>' : ""}<div class="xs muted">${esc(c.address || "")}</div><div class="xs muted">${esc(c.note || "")}</div></td>
        <td><b>${vnd(c.rent || 0)}</b><div class="xs muted">${c.service === "ky-gui-full" ? "Trọn gói" : "Quay QC3"}</div></td>
        <td>${stLbl[c.status] || stLbl.pending}</td>
        <td style="white-space:nowrap">
          ${c.status === "pending" ? `<button class="btn btn-ghost btn-xs" data-cgst="contacted|${c.id}">📞 Đã gọi</button> ` : ""}
          ${c.status !== "approved" ? `<button class="btn btn-primary btn-xs" data-cgst="approved|${c.id}">✓ Duyệt QC3</button>` : '<span class="xs muted">Hoàn tất</span>'}
        </td>
      </tr>`).join("")}</tbody></table></div>`;
    $$("[data-cgst]").forEach(b => b.onclick = () => {
      const [st, id] = b.dataset.cgst.split("|");
      const l = getConsignments(), it = l.find(x => x.id === id);
      if (it) { it.status = st; saveConsignments(l); toast(`✓ Đã cập nhật yêu cầu ký gửi ${id}!`); pageAdmin(); }
    });
  } else if (admTab === "partners") {
    body.innerHTML = `<div class="table-wrap"><table class="data-table"><thead><tr><th>Đối tác</th><th>Nhóm</th><th>Giá</th><th>Đánh giá</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
      <tbody>${services.map(s => `<tr><td><div style="display:flex;align-items:center;gap:9px"><img src="${esc(s.img)}" alt="" style="width:52px;height:38px;object-fit:cover;border-radius:7px"><div><b>${esc(s.name)}</b><div class="xs muted">${esc(s.title)}</div></div></div></td><td>${SERVICE_CATS[s.cat].label}</td><td><b>${vnd(s.price)}</b></td><td>${stars(s.rating)}</td><td>${s.status === "active" ? '<span class="badge b-room">✓ Hoạt động</span>' : '<span class="badge b-warn">Tạm ẩn</span>'}</td><td><button class="btn btn-ghost btn-xs" data-svtog="${s.id}">${s.status === "active" ? "Tạm ẩn" : "Mở lại"}</button></td></tr>`).join("")}</tbody></table></div>`;
    $$("[data-svtog]").forEach(b => b.onclick = () => { const l = getServices(), s = l.find(x => x.id === b.dataset.svtog); if (s) { s.status = s.status === "active" ? "hidden" : "active"; if (s.status === "active" && s.rating < 3.5) s.rating = 4.0; saveServices(l); pageAdmin(); } });
  }
}

/* =========================================================
   SO SÁNH TỐI ĐA 3 CHỖ Ở & TRỢ LÝ AI HOMIE
   ========================================================= */
function openCompareModal() {
  const items = getCompareIds().map(id => getAllListings().find(r => r.id === id)).filter(Boolean);
  if (!items.length) return toast("Bấm nút ⚖️ trên thẻ tin để chọn chỗ ở so sánh.");
  const rows = [
    ["Chuyên mục & Nguồn", r => { const ps = POSTER_TYPES[r.posterType] || POSTER_TYPES["chu-tro"]; return `<span class="badge ${ps.cls}">${ps.icon} ${ps.short}</span>`; }],
    ["Giá thuê", r => `<b style="color:var(--blue-700)">${vnd(listingPrice(r).val)}</b><div class="xs muted">${listingPrice(r).unit}</div>`],
    ["Diện tích / Đơn giá", r => `<b>${r.size}m²</b><div class="xs muted">${vnd(Math.round(r.rent / r.size))}/m²</div>`],
    ["Khu vực", r => `${esc(r.area)}<div class="xs muted">${esc(r.near)}</div>`],
    ["Điện / Nước", r => `⚡ ${esc(r.fees?.elec || "3.5k")}<br>💧 ${esc(r.fees?.water || "18k")}`],
    ["Tiền cọc", r => vnd(r.deposit)],
    ["Tiện nghi", r => r.amen.slice(0, 5).join(", ")],
  ];
  modal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0;font-size:1.3rem">⚖️ So sánh ${items.length} chỗ ở</h2><button class="btn btn-ghost btn-xs" id="clearCmp">Xóa tất cả</button></div>
  <div class="table-wrap"><table class="data-table" style="min-width:560px">
    <thead><tr><th>Tiêu chí</th>${items.map(r => `<th style="min-width:190px;text-transform:none"><div style="position:relative;height:96px;border-radius:10px;overflow:hidden;margin-bottom:6px"><img src="${esc(r.img)}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></div><a href="#/phong/${r.id}" data-close style="color:var(--ink);font-size:.82rem;display:block">${esc(r.title)}</a></th>`).join("")}</tr></thead>
    <tbody>${rows.map(([label, fn]) => `<tr><td><b>${label}</b></td>${items.map(r => `<td>${fn(r)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`, true);
  $("#clearCmp").onclick = () => { store.set("compare", []); updateCompareDock(); closeModal(); router(); };
}

function initAiDrawer() {
  const drawer = $("#aiDrawer"), body = $("#aiBody"), openBtn = $("#openAiBtn"), closeBtn = $("#closeAiBtn");
  if (!drawer || !openBtn) return;
  const msgs = [{ role: "bot", html: `Xin chào 👋 Mình là <b>HOMIE AI</b>! Bạn muốn tìm <b>phòng cho thuê</b> (chính chủ/môi giới) hay <b>phòng ở ghép</b>?` }];
  const render = () => { body.innerHTML = msgs.map(m => `<div class="ai-msg ${m.role}">${m.html}</div>`).join(""); body.scrollTop = body.scrollHeight; };
  const reply = q => {
    const t = q.toLowerCase();
    if (/cọc|lừa|an toàn/.test(t)) return `🛡️ <b>3 nguyên tắc tránh lừa cọc:</b><br>1. KHÔNG chuyển khoản giữ chỗ trước khi xem phòng trực tiếp.<br>2. Kiểm tra rõ nhãn Chính chủ / Môi giới xác thực & phí công khai.<br>3. Đọc thêm tại <a href="#/cam-nang">Cẩm nang an toàn →</a>`;
    let list = getPublicListings();
    if (/ở ghép|ghép/.test(t)) list = list.filter(r => r.mode === "o-ghep");
    else if (/cho thuê|chính chủ|chủ trọ|môi giới/.test(t)) list = list.filter(r => r.mode === "cho-thue");
    if (/chính chủ/.test(t)) list = list.filter(r => r.posterType === "chu-tro");
    if (/nhà.*mặt bằng/.test(t)) list = list.filter(r => r.type === "nha-nguyen-can" || r.type === "mat-bang");
    else if (/căn hộ|studio/.test(t)) list = list.filter(r => r.type === "can-ho");
    else if (/nhà nguyên căn/.test(t)) list = list.filter(r => r.type === "nha-nguyen-can");
    else if (/mặt bằng|cafe|văn phòng/.test(t)) list = list.filter(r => r.type === "mat-bang");
    if (/nữ/.test(t)) list = list.filter(r => r.gender === "nu" || r.gender === "all");
    if (/nam/.test(t) && !/nữ/.test(t)) list = list.filter(r => r.gender === "nam" || r.gender === "all");
    if (/mèo|chó|thú cưng/.test(t)) list = list.filter(r => r.amen.includes("Cho nuôi thú cưng"));
    const pm = t.match(/(\d+(?:[.,]\d+)?)\s*(tr|triệu)/);
    if (pm) list = list.filter(r => listingPrice(r).val <= parseFloat(pm[1].replace(",", ".")) * 1e6);
    if (!list.length) return `Chưa có tin khớp hoàn toàn. Bạn xem thêm tại <a href="#/cho-thue">Cho thuê</a> hoặc <a href="#/o-ghep">Ở ghép</a> nhé!`;
    return `Tìm thấy <b>${list.length} tin phù hợp</b>:` + list.slice(0, 2).map(r => `
      <a class="mini-room" href="#/phong/${r.id}" style="margin-top:6px;padding:7px;background:var(--blue-50);border-radius:10px;border:1px solid var(--line)">
        <img src="${esc(r.img)}" alt="" style="width:62px;height:48px" />
        <div><b>${esc(r.title)}</b><div class="mr-price">${vnd(listingPrice(r).val)}${listingPrice(r).unit}</div><div class="xs muted">${POSTER_TYPES[r.posterType]?.short} · ${esc(r.area)}</div></div>
      </a>`).join("");
  };
  const ask = txt => { if (!txt.trim()) return; msgs.push({ role: "usr", html: esc(txt) }); render(); setTimeout(() => { msgs.push({ role: "bot", html: reply(txt) }); render(); }, 280); };
  openBtn.onclick = () => { drawer.hidden = !drawer.hidden; if (!drawer.hidden) { render(); $("#aiIn").focus(); } };
  closeBtn.onclick = () => { drawer.hidden = true; };
  $("#aiForm").onsubmit = e => { e.preventDefault(); ask($("#aiIn").value); $("#aiIn").value = ""; };
  $$("[data-ai]").forEach(b => b.onclick = () => ask(b.dataset.ai));
  const cb = $("#openCmpBtn"); if (cb) cb.onclick = openCompareModal;
}

/* =========================================================
   TÍNH NĂNG MỚI 1: TÌM PHÒNG Ở GIỮA (2+ NGƯỜI) & BÁN KÍNH
   ========================================================= */
function openMidpointModal() {
  const colors = ["#0f8bea", "#14a56b", "#f59e0b", "#a855f7"];
  const labels = ["A", "B", "C", "D"];
  let mode = "multi"; // "single" | "multi"
  let points = ["uel", "ute"]; // mặc định UEL + ĐH SPKT
  let radiusKm = 2; // 1 | 2 | 3
  let maxPrice = 15000000;
  let listMode = "all"; // "all" | "cho-thue" | "o-ghep"
  const KM_PER_PCT = 0.055; // 100% map TP. Thủ Đức ≈ 5.5 km

  const getUni = id => UNI_COORDS.find(u => u.id === id) || UNI_COORDS[0];
  const distKm = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2) * KM_PER_PCT;

  modal(`<div class="mp-shell" id="mpShell"></div>`, "xl");

  const render = () => {
    const shell = $("#mpShell");
    if (!shell) return;
    const activeIds = mode === "single" ? [points[0]] : points;
    const activeUnis = activeIds.map(getUni);
    const cx = activeUnis.reduce((s, u) => s + u.x, 0) / activeUnis.length;
    const cy = activeUnis.reduce((s, u) => s + u.y, 0) / activeUnis.length;
    const radPct = radiusKm / KM_PER_PCT;

    const all = getPublicListings().filter(r =>
      (listMode === "all" || r.mode === listMode) && listingPrice(r).val <= maxPrice
    );
    const ranked = all.map(r => {
      const rx = r.coords?.x ?? 50, ry = r.coords?.y ?? 45;
      const dCenter = distKm(rx, ry, cx, cy);
      const maxCommute = Math.max(...activeUnis.map(u => distKm(rx, ry, u.x, u.y)));
      return { r, dCenter, maxCommute, inRad: dCenter <= radiusKm };
    }).sort((a, b) => a.dCenter - b.dCenter);
    const inCount = ranked.filter(x => x.inRad).length;

    const svgW = 600, svgH = 520;
    const sx = p => +(p / 100 * svgW).toFixed(1);
    const sy = p => +(p / 100 * svgH).toFixed(1);
    const sr = +Math.min(240, (radPct / 100) * Math.min(svgW, svgH)).toFixed(1);

    shell.innerHTML = `
      <div class="mp-side">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <h3>🎯 Tìm phòng theo vị trí</h3>
          <button type="button" class="mp-rm-btn" data-close style="color:#fff" title="Đóng">✕</button>
        </div>

        <div class="mp-tabs">
          <button type="button" class="${mode === "single" ? "on" : ""}" data-mpm="single">📍 1 Địa điểm</button>
          <button type="button" class="${mode === "multi" ? "on" : ""}" data-mpm="multi">🎯 Ở giữa (2+ người)</button>
        </div>

        <p class="xs" style="margin:0;color:rgba(214,234,255,.82)">
          ${mode === "multi"
            ? "Chọn 2–4 trường học / nơi làm việc của nhóm bạn. HOMIE tự tính <b>tâm điểm công bằng</b> & xếp hạng phòng gần nhất."
            : "Chọn 1 trường ĐH hoặc trạm Metro và bán kính mong muốn tại TP. Thủ Đức."}
        </p>

        <div style="display:grid;gap:7px">
          ${activeIds.map((uid, idx) => `
            <div class="mp-pt-row">
              <span class="mp-pt-badge" style="background:${colors[idx]}">${mode === "single" ? "📍" : labels[idx]}</span>
              <select data-mpsel="${idx}">
                ${UNI_COORDS.map(u => `<option value="${u.id}" ${u.id === uid ? "selected" : ""}>${esc(u.name)}</option>`).join("")}
              </select>
              ${mode === "multi" && points.length > 2 ? `<button type="button" class="mp-rm-btn" data-mprm="${idx}" title="Xóa điểm">×</button>` : ""}
            </div>`).join("")}
        </div>

        ${mode === "multi" && points.length < 4
          ? `<button type="button" class="btn-dock-glass" id="mpAddPt" style="justify-content:center;padding:7px;font-size:.77rem">+ Thêm người (${points.length}/4)</button>` : ""}

        <div>
          <div class="xs" style="color:rgba(214,234,255,.8);margin-bottom:5px;font-weight:700">Bán kính quanh ${mode === "multi" ? "tâm điểm" : "địa điểm"}:</div>
          <div class="mp-rad-row">
            ${[1, 2, 3].map(km => `<button type="button" class="${radiusKm === km ? "on" : ""}" data-mprad="${km}">${km} km</button>`).join("")}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div>
            <div class="xs" style="color:rgba(214,234,255,.78);margin-bottom:3px">Chuyên mục</div>
            <select id="mpListMode" style="width:100%">
              <option value="all" ${listMode === "all" ? "selected" : ""}>Tất cả tin</option>
              <option value="cho-thue" ${listMode === "cho-thue" ? "selected" : ""}>🔑 Cho thuê</option>
              <option value="o-ghep" ${listMode === "o-ghep" ? "selected" : ""}>🤝 Ở ghép</option>
            </select>
          </div>
          <div>
            <div class="xs" style="color:rgba(214,234,255,.78);margin-bottom:3px">Giá tối đa</div>
            <select id="mpMaxP" style="width:100%">
              <option value="15000000" ${maxPrice === 15000000 ? "selected" : ""}>Mọi mức giá</option>
              <option value="3000000" ${maxPrice === 3000000 ? "selected" : ""}>≤ 3 triệu</option>
              <option value="5000000" ${maxPrice === 5000000 ? "selected" : ""}>≤ 5 triệu</option>
              <option value="8000000" ${maxPrice === 8000000 ? "selected" : ""}>≤ 8 triệu</option>
            </select>
          </div>
        </div>

        <div style="border-top:1px solid rgba(255,255,255,.14);padding-top:10px">
          <div class="xs" style="display:flex;justify-content:space-between;margin-bottom:8px;color:#fff">
            <b>Kết quả: ${inCount} phòng trong ${radiusKm} km</b>
            <span style="opacity:.75">Tổng ${ranked.length} tin</span>
          </div>
          <div class="mp-res-list">
            ${ranked.slice(0, 6).map(({ r, dCenter, maxCommute, inRad }) => {
              const pr = listingPrice(r);
              return `<a href="#/phong/${r.id}" data-close class="mp-res-item" style="${inRad ? "border-color:rgba(73,191,255,.55)" : "opacity:.78"}">
                <div class="mp-res-thumb"><img src="${esc(r.img)}" alt=""></div>
                <div style="min-width:0;flex:1">
                  <b class="xs" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.title)}</b>
                  <div class="xs" style="color:var(--yellow-400);font-weight:800">${vnd(pr.val)}${r.mode === "o-ghep" ? "/ng" : "/th"}</div>
                  <div style="font-size:.67rem;color:rgba(214,234,255,.82)">
                    ${inRad ? "✓" : "○"} ~${dCenter.toFixed(1)} km từ tâm${mode === "multi" ? ` · xa nhất ${maxCommute.toFixed(1)} km` : ""}
                  </div>
                </div>
              </a>`;
            }).join("") || '<div class="xs muted">Không có phòng khớp mức giá đã chọn.</div>'}
          </div>
        </div>
      </div>

      <div class="mp-map-wrap">
        <div class="mp-grid-bg"></div>
        <div class="mp-map-top">
          <span class="badge" style="background:rgba(4,23,43,.84);color:#fff;padding:6px 12px;font-size:.74rem">
            🗺️ Bản đồ cụm TP. Thủ Đức · ${mode === "multi" ? `Tâm điểm ${activeUnis.length} người` : esc(activeUnis[0].short)} · R = ${radiusKm} km
          </span>
          <span class="badge b-room" style="background:rgba(255,255,255,.94)">★ Tâm tối ưu · 🔵 ${inCount} phòng trong vùng</span>
        </div>

        <!-- Nhãn phường mờ -->
        <div style="position:absolute;left:22%;top:14%;font-size:.7rem;font-weight:800;color:rgba(7,36,63,.22);text-transform:uppercase;letter-spacing:.08em">Linh Xuân</div>
        <div style="position:absolute;left:49%;top:12%;font-size:.7rem;font-weight:800;color:rgba(7,36,63,.22);text-transform:uppercase;letter-spacing:.08em">Làng ĐH · Linh Trung</div>
        <div style="position:absolute;left:14%;top:64%;font-size:.7rem;font-weight:800;color:rgba(7,36,63,.22);text-transform:uppercase;letter-spacing:.08em">Linh Chiểu · Bình Thọ</div>
        <div style="position:absolute;left:67%;top:50%;font-size:.7rem;font-weight:800;color:rgba(7,36,63,.22);text-transform:uppercase;letter-spacing:.08em">Hiệp Phú · Tăng Nhơn Phú</div>

        <svg class="mp-svg" viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none">
          <circle cx="${sx(cx)}" cy="${sy(cy)}" r="${sr}" fill="rgba(15,139,234,0.13)" stroke="#0f8bea" stroke-width="2" stroke-dasharray="6 5" />
          ${mode === "multi" ? activeUnis.map((u, idx) => `<line x1="${sx(u.x)}" y1="${sy(u.y)}" x2="${sx(cx)}" y2="${sy(cy)}" stroke="${colors[idx]}" stroke-width="2.5" stroke-dasharray="5 4" opacity="0.88" />`).join("") : ""}
        </svg>

        ${activeUnis.map((u, idx) => `
          <div class="mp-node" style="left:${u.x}%;top:${u.y}%;background:${colors[idx]}">
            <span>${mode === "single" ? u.icon : labels[idx]}</span> ${esc(u.short)}
          </div>`).join("")}

        <div class="mp-centroid" style="left:${cx}%;top:${cy}%" title="${mode === "multi" ? "Điểm ở giữa tối ưu cho nhóm bạn" : "Vị trí trung tâm"}">★</div>

        ${ranked.map(({ r, inRad }) => {
          const rx = r.coords?.x ?? 50, ry = r.coords?.y ?? 45;
          const pr = listingPrice(r);
          return `<a href="#/phong/${r.id}" data-close class="mp-room-pin ${inRad ? "in-rad" : ""}" style="left:${rx}%;top:${ry}%" title="${esc(r.title)}">${r.mode === "o-ghep" ? "🤝" : "🔑"} ${tr(pr.val)}</a>`;
        }).join("")}
      </div>`;

    $$("[data-mpm]", shell).forEach(b => b.onclick = () => {
      mode = b.dataset.mpm;
      if (mode === "multi" && points.length < 2) points = [points[0], points[0] === "ute" ? "uit" : "ute"];
      render();
    });
    $$("[data-mpsel]", shell).forEach(sel => sel.onchange = () => { points[+sel.dataset.mpsel] = sel.value; render(); });
    $$("[data-mprm]", shell).forEach(b => b.onclick = () => { points.splice(+b.dataset.mprm, 1); render(); });
    const addBtn = $("#mpAddPt", shell);
    if (addBtn) addBtn.onclick = () => {
      const next = UNI_COORDS.find(u => !points.includes(u.id)) || UNI_COORDS[2];
      points.push(next.id);
      render();
    };
    $$("[data-mprad]", shell).forEach(b => b.onclick = () => { radiusKm = +b.dataset.mprad; render(); });
    $("#mpListMode", shell).onchange = e => { listMode = e.target.value; render(); };
    $("#mpMaxP", shell).onchange = e => { maxPrice = +e.target.value; render(); };
  };
  render();
}
window.openMidpointModal = openMidpointModal;

/* =========================================================
   TÍNH NĂNG MỚI 2: ĐÁNH GIÁ CỘNG ĐỒNG (#/feedback)
   ========================================================= */
let fbTab = "reviews"; // "reviews" | "supporters"
let fbStarFilter = "all"; // "all" | "5" | "4" | "low" | "photo"
let fbTagFilter = "";
let fbShowForm = false;

function pageFeedback() {
  const list = getFeedbacks();
  const total = list.length || 1;
  const avg = (list.reduce((s, f) => s + Number(f.stars || 5), 0) / total).toFixed(1);
  const dist = [5, 4, 3, 2, 1].map(st => ({ st, cnt: list.filter(f => Math.round(f.stars) === st).length }));
  const allTags = [...new Set(list.map(f => f.tag).filter(Boolean))];
  const shown = list.filter(f => {
    if (fbStarFilter === "5" && Math.round(f.stars) !== 5) return false;
    if (fbStarFilter === "4" && Math.round(f.stars) !== 4) return false;
    if (fbStarFilter === "low" && Math.round(f.stars) > 3) return false;
    if (fbStarFilter === "photo" && !f.img) return false;
    if (fbTagFilter && f.tag !== fbTagFilter) return false;
    return true;
  });
  const happyPct = Math.round(list.filter(f => f.stars >= 4).length / total * 100);

  app.innerHTML = `<div class="container" style="padding:28px 0 74px">
    <div class="dash-head" style="margin-bottom:22px">
      <div>
        <span class="eyebrow" style="background:rgba(255,201,40,.18);color:var(--yellow-400);margin-bottom:6px">⭐ Minh bạch hai chiều · QC5</span>
        <h1 style="font-size:2rem;margin-bottom:4px">Đánh giá cộng đồng HOMIE</h1>
        <p class="small muted" style="margin:0">Tổng hợp <b>${list.length}</b> trải nghiệm thực tế sau khi xem phòng, dọn vào D+7/D+30 và ký gửi cho thuê.</p>
      </div>
      <button type="button" class="btn btn-yellow btn-sm" id="btnToggleFbForm">${fbShowForm ? "✕ Đóng biểu mẫu" : "✍️ Gửi đánh giá của bạn"}</button>
    </div>

    ${fbShowForm ? `
    <form class="card card-pad" id="newFbForm" style="margin-bottom:22px;border-color:var(--blue-400)">
      <h3 style="margin-bottom:10px">✍️ Chia sẻ trải nghiệm thực tế của bạn</h3>
      <div class="form-grid">
        <div class="field"><label>Họ tên hiển thị *</label><input class="input" id="fbAuthor" value="${esc(ME?.name?.replace(/\(.*\)/, "").trim() || "")}" placeholder="VD: Trần Minh Anh" required></div>
        <div class="field"><label>Vai trò / Trường học</label><input class="input" id="fbRole" value="${esc(ME?.job || "SV ĐH TP. Thủ Đức")}" placeholder="VD: SV Năm 2 · ĐH CNTT"></div>
        <div class="field"><label>Số sao đánh giá</label>
          <select class="input" id="fbStars">
            <option value="5">★★★★★ (5 sao – Tuyệt vời)</option>
            <option value="4">★★★★☆ (4 sao – Hài lòng)</option>
            <option value="3">★★★☆☆ (3 sao – Ổn áp)</option>
            <option value="2">★★☆☆☆ (2 sao – Cần cải thiện)</option>
            <option value="1">★☆☆☆☆ (1 sao – Chưa tốt)</option>
          </select>
        </div>
        <div class="field"><label>Chủ đề nổi bật</label>
          <select class="input" id="fbTag">
            <option>Đúng ảnh thực tế</option>
            <option>Hợp Nhà 2 chiều</option>
            <option>Tìm phòng ở giữa</option>
            <option>Chống lừa cọc</option>
            <option>Minh bạch phí</option>
            <option>Ký gửi nhanh</option>
            <option>Dịch vụ chuyển trọ</option>
          </select>
        </div>
      </div>
      <div class="field"><label>Nhận xét chi tiết *</label><textarea class="input" id="fbText" rows="3" minlength="10" placeholder="Chia sẻ trải nghiệm xem phòng, ở ghép hoặc chất lượng hỗ trợ…" required></textarea></div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button type="button" class="btn btn-ghost btn-sm" id="cancelFbForm">Huỷ</button>
        <button type="submit" class="btn btn-primary btn-sm">🚀 Đăng đánh giá</button>
      </div>
    </form>` : ""}

    <div class="toolbar" style="margin-bottom:18px">
      <div class="tabs">
        <button type="button" class="${fbTab === "reviews" ? "on" : ""}" data-fbtab="reviews">💬 Trải nghiệm phòng & dịch vụ (${list.length})</button>
        <button type="button" class="${fbTab === "supporters" ? "on" : ""}" data-fbtab="supporters">🏆 Chủ trọ & Hỗ trợ viên tiêu biểu (${TOP_SUPPORTERS.length})</button>
      </div>
    </div>

    ${fbTab === "reviews" ? `
      <div class="card card-pad" style="margin-bottom:20px">
        <div class="ed-split-head" style="margin:0;align-items:center">
          <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
            <div style="text-align:center;min-width:116px">
              <div style="font-family:var(--font-display);font-size:3rem;font-weight:900;color:var(--navy-950);line-height:1">${avg}</div>
              <div class="stars" style="margin:4px 0">★★★★★</div>
              <div class="xs muted">${list.length} đánh giá</div>
            </div>
            <div>
              <span class="mood-pill" style="margin-bottom:6px">😊 ${happyPct}% hài lòng & rất hài lòng</span>
              <h3 style="margin:4px 0">Tín nhiệm được xây từ người ở thật</h3>
              <p class="xs muted" style="margin:0">Đánh giá mới của bạn được lưu trực tiếp và cập nhật ngay lên trang chủ HOMIE.</p>
            </div>
          </div>
          <div style="display:grid;gap:7px">
            ${dist.map(d => `<div class="fb-dist-row"><span>${d.st} ★</span><div class="fb-dist-track"><i style="width:${Math.round(d.cnt / total * 100)}%"></i></div><span class="muted xs" style="text-align:right">${d.cnt}</span></div>`).join("")}
          </div>
        </div>
      </div>

      <div class="tags" style="margin-bottom:10px">
        ${[
          ["all", `Tất cả (${list.length})`],
          ["5", `5 ★ (${dist[0].cnt})`],
          ["4", `4 ★ (${dist[1].cnt})`],
          ["low", `≤ 3 ★`],
          ["photo", `📷 Có ảnh (${list.filter(f => f.img).length})`],
        ].map(([k, lbl]) => `<button type="button" class="chip ${fbStarFilter === k ? "on" : ""}" data-fbst="${k}">${lbl}</button>`).join("")}
      </div>
      <div class="tags" style="margin-bottom:18px">
        <button type="button" class="chip ${fbTagFilter === "" ? "on" : ""}" data-fbtag=""># Mọi chủ đề</button>
        ${allTags.map(tg => `<button type="button" class="chip ${fbTagFilter === tg ? "on" : ""}" data-fbtag="${esc(tg)}"># ${esc(tg)}</button>`).join("")}
      </div>

      ${shown.length ? `<div class="grid g2">
        ${shown.map(fb => `
          <article class="fb-mini">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="mood-pill" style="${fb.stars <= 3 ? "background:var(--yellow-100);color:#92400e" : ""}">${esc(fb.mood)}</span>
              <span class="stars small">${"★".repeat(Math.round(fb.stars))}${"☆".repeat(5 - Math.round(fb.stars))} <small class="xs muted">· ${esc(fb.date)}</small></span>
            </div>
            ${fb.img ? `<div class="fb-img-strip" style="height:145px;margin:2px 0"><img src="${esc(fb.img)}" alt="Ảnh từ đánh giá" loading="lazy" /></div>` : ""}
            <p class="small" style="margin:0;color:var(--ink)">“${esc(fb.text)}”</p>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:auto;padding-top:10px;border-top:1px solid var(--line);flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:9px">
                <div class="avatar sm" style="background:var(--blue-600)">${esc(initials(fb.author))}</div>
                <div><b class="small" style="display:block">${esc(fb.author)}</b><span class="xs muted">${esc(fb.role)}</span></div>
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                <span class="tag" style="font-size:.69rem">${esc(fb.tag)}</span>
                ${fb.roomId ? `<a href="#/phong/${fb.roomId}" class="btn btn-ghost btn-xs">Xem phòng ↗</a>` : ""}
              </div>
            </div>
          </article>`).join("")}
      </div>` : `<div class="card empty"><div style="font-size:2rem">💬</div><h3>Chưa có đánh giá khớp bộ lọc</h3><button class="btn btn-ghost btn-sm" id="fbResetF">Xem tất cả</button></div>`}
    ` : `
      <div class="grid g2">
        ${TOP_SUPPORTERS.map((sp, i) => `
          <div class="card card-pad" style="display:flex;gap:14px;align-items:center">
            <div class="avatar lg" style="background:${i === 0 ? "#14a56b" : i === 1 ? "#0f8bea" : i === 2 ? "#d97706" : "#7c3aed"}">${esc(initials(sp.name))}<span class="tick">✓</span></div>
            <div style="flex:1;min-width:0">
              <span class="badge b-verified" style="margin-bottom:5px">${esc(sp.badge)}</span>
              <h3 style="margin:2px 0">${esc(sp.name)}</h3>
              <div class="xs muted" style="margin-bottom:6px">${esc(sp.role)}</div>
              <div class="fee-strip">
                <span>⭐ <b>${sp.rating.toFixed(1)}</b></span>
                <span>✓ ${sp.deals} ca hỗ trợ</span>
                <span>⏱️ Phản hồi ${esc(sp.response)}</span>
              </div>
              ${sp.id.startsWith("l") ? `<a href="#/ho-so/${sp.id}" class="btn btn-ghost btn-xs" style="margin-top:8px">Xem hồ sơ & phòng đang cho thuê →</a>` : ""}
            </div>
          </div>`).join("")}
      </div>
    `}
  </div>`;

  $("#btnToggleFbForm").onclick = () => { fbShowForm = !fbShowForm; pageFeedback(); };
  const cf = $("#cancelFbForm"); if (cf) cf.onclick = () => { fbShowForm = false; pageFeedback(); };
  $$("[data-fbtab]").forEach(b => b.onclick = () => { fbTab = b.dataset.fbtab; pageFeedback(); });
  $$("[data-fbst]").forEach(b => b.onclick = () => { fbStarFilter = b.dataset.fbst; pageFeedback(); });
  $$("[data-fbtag]").forEach(b => b.onclick = () => { fbTagFilter = b.dataset.fbtag; pageFeedback(); });
  const rf = $("#fbResetF"); if (rf) rf.onclick = () => { fbStarFilter = "all"; fbTagFilter = ""; pageFeedback(); };
  const nff = $("#newFbForm");
  if (nff) nff.onsubmit = e => {
    e.preventDefault();
    const st = +$("#fbStars").value;
    const mood = st === 5 ? "🌟 Tuyệt vời" : st === 4 ? "😊 Hài lòng" : "👍 Góp ý";
    const now = new Date();
    const date = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
    const arr = getFeedbacks();
    arr.unshift({
      id: "fb" + Date.now(), author: $("#fbAuthor").value.trim(),
      role: $("#fbRole").value.trim() || "Thành viên HOMIE", area: "TP. Thủ Đức", date,
      stars: st, mood, tag: $("#fbTag").value, roomId: "", img: "", text: $("#fbText").value.trim(),
    });
    saveFeedbacks(arr);
    fbShowForm = false; fbStarFilter = "all"; fbTagFilter = "";
    toast("⭐ Cảm ơn bạn đã gửi đánh giá công khai cho cộng đồng!");
    pageFeedback();
  };
}

/* =========================================================
   TÍNH NĂNG MỚI 3: KÝ GỬI PHÒNG / NHÀ CHO CHỦ TRỌ (#/ky-gui)
   ========================================================= */
function pageConsign() {
  const consigns = getConsignments();
  const stLbl = { pending: '<span class="badge b-field">⏳ Chờ liên hệ</span>', contacted: '<span class="badge b-verified">📞 Đã gọi tư vấn</span>', approved: '<span class="badge b-room">✓ Đã nhận QC3</span>' };

  app.innerHTML = `<div class="container" style="padding:28px 0 74px">
    <div class="dash-head" style="padding:32px;margin-bottom:26px">
      <div style="max-width:660px">
        <span class="eyebrow" style="background:rgba(255,201,40,.2);color:var(--yellow-400);margin-bottom:8px">🏠 Giải pháp cho Chủ nhà · Quản lý tòa nhà</span>
        <h1 style="font-size:2.1rem;margin-bottom:8px">Ký gửi phòng & nhà cùng HOMIE — <span style="color:var(--yellow-400)">lấp đầy trong 4–7 ngày</span></h1>
        <p class="small muted" style="margin:0">Đội ngũ HOMIE hỗ trợ quay video xác minh QC3, gắn nhãn Chính chủ minh bạch và sàng lọc khách thuê xác thực quanh cụm ĐH TP. Thủ Đức.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button type="button" class="btn btn-yellow" id="scrollCgForm">📝 Gửi thông tin ký gửi ↓</button>
        <a class="btn btn-glass" href="#/dang-tin/cho-thue">Tự đăng tin ngay</a>
      </div>
    </div>

    <div class="section-head" style="margin-bottom:20px">
      <span class="eyebrow">📊 Kết quả thực tế</span>
      <h2 style="margin:0">Dự án & dãy trọ đã lấp đầy 100%</h2>
    </div>
    <div class="grid g3" style="margin-bottom:36px">
      ${CONSIGN_CASES.map(cs => `
        <article class="card" style="overflow:hidden;display:flex;flex-direction:column">
          <div class="ed-case-img">
            <img src="${esc(cs.img)}" alt="${esc(cs.title)}" loading="lazy" />
            <span class="badge" style="position:absolute;top:12px;left:12px;background:var(--yellow-500);color:var(--navy-950)">✓ ${esc(cs.fillRate)} · ${esc(cs.days)}</span>
          </div>
          <div class="card-pad" style="display:grid;gap:6px">
            <span class="xs muted">📍 ${esc(formatArea(cs.area))} · ${esc(cs.rooms)}</span>
            <h3 style="margin:0">${esc(cs.title)}</h3>
            <div class="small" style="color:var(--blue-700);font-weight:800">Giá thuê TB: ${esc(cs.avgRent)}</div>
            <p class="xs muted" style="margin:0">${esc(cs.note)}</p>
          </div>
        </article>`).join("")}
    </div>

    <div class="section-head" style="margin-bottom:18px">
      <span class="eyebrow">⚡ Quy trình 5 bước minh bạch</span>
      <h2 style="margin:0">Từ lúc ký gửi đến khi nhận tiền thuê</h2>
    </div>
    <div class="consign-steps" style="margin-bottom:38px">
      ${[
        ["01", "Gửi form 60s", "Nhập loại hình, khu vực, số phòng trống & giá dự kiến."],
        ["02", "Liên hệ ≤ 2h", "Chuyên viên xác nhận nhu cầu & tư vấn khung giá khu vực."],
        ["03", "Quay video QC3", "Hỗ trợ chụp ảnh, quay video thực địa minh bạch."],
        ["04", "Dẫn khách thật", "Đặt lịch xem trực tiếp với khách đã xác thực OTP/Video."],
        ["05", "Ký HĐ & bàn giao", "Ký trực tiếp với chủ nhà, công khai điện nước & cọc."],
      ].map(([n, t, d]) => `<div class="cs-step"><div class="sn">${n}</div><b class="small">${t}</b><p class="xs muted" style="margin:4px 0 0">${d}</p></div>`).join("")}
    </div>

    <div class="grid g2" style="align-items:start" id="cgFormSection">
      <form class="card card-pad" id="consignForm">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <h3 style="margin:0">📝 Phiếu đăng ký ký gửi nhanh</h3>
          <label class="switch-row">
            <input type="checkbox" id="cgMerged" ${useMergedAddr ? "checked" : ""}>
            <span class="xs">Địa chỉ sau sáp nhập</span>
            <span class="merged-pill">MỚI</span>
          </label>
        </div>
        <div class="form-grid">
          <div class="field"><label>Họ tên chủ nhà / quản lý *</label><input class="input" id="cgName" value="${esc(ME?.name?.replace(/\(.*\)/, "").trim() || "")}" placeholder="VD: Cô Mai Hương" required></div>
          <div class="field"><label>Số điện thoại liên hệ *</label><input class="input" id="cgPhone" value="${esc(ME?.phone || "")}" placeholder="09xx xxx xxx" required></div>
          <div class="field"><label>Loại hình tài sản</label>
            <select class="input" id="cgType">${Object.entries(PROPERTY_TYPES).map(([k, v]) => `<option value="${k}">${v.icon} ${v.label}</option>`).join("")}</select>
          </div>
          <div class="field"><label>Số lượng phòng / căn trống</label><input class="input" id="cgCount" type="number" min="1" max="200" value="3" required></div>
          <div class="field"><label>Phường ${useMergedAddr ? "(sau sáp nhập)" : "(trước sáp nhập)"}</label>
            <select class="input" id="cgArea">${AREAS.map(a => `<option value="${esc(a)}">${esc(formatArea(a))}</option>`).join("")}</select>
          </div>
          <div class="field"><label>Giá thuê dự kiến / tháng (VNĐ)</label><input class="input" id="cgRent" type="number" step="100000" min="500000" value="4000000" required></div>
        </div>
        <div class="field"><label>Địa chỉ cụ thể (số nhà / tên đường) *</label><input class="input" id="cgAddr" placeholder="VD: Hẻm 84 Đường số 6, gần UEL…" required></div>
        <div class="field"><label>Gói hỗ trợ mong muốn</label>
          <select class="input" id="cgService">
            <option value="ky-gui-full">🚀 Ký gửi trọn gói (Quay QC3 + Dẫn khách + Lấp phòng nhanh)</option>
            <option value="dang-tin-qc3">🎥 Chỉ hỗ trợ quay video xác minh QC3 & gắn nhãn Chính chủ</option>
          </select>
        </div>
        <div class="field"><label>Ghi chú thêm (nội thất, cho phép ở ghép…)</label><textarea class="input" id="cgNote" rows="2" placeholder="VD: Có máy lạnh, gác gỗ, cho sinh viên ở ghép 2 người…"></textarea></div>
        <button type="submit" class="btn btn-primary btn-block">📨 Gửi yêu cầu ký gửi (Miễn phí tư vấn)</button>
      </form>

      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <h3 style="margin:0">📋 Lịch sử yêu cầu ký gửi (${consigns.length})</h3>
          <span class="xs muted">Đồng bộ với Admin</span>
        </div>
        <p class="xs muted" style="margin-bottom:12px">Tra cứu nhanh trạng thái duyệt ký gửi (tài khoản Admin có thể gọi xác nhận & duyệt QC3 tại mục <b>Quản trị → Ký gửi</b>).</p>
        <div style="display:grid;gap:10px">
          ${consigns.map(c => `
            <div class="review" style="background:var(--blue-50);padding:12px;border-radius:13px;border:1px solid var(--line)">
              <div class="rv-head">
                <span><b>${esc(c.id)}</b> · ${esc(c.ownerName)}</span>
                ${stLbl[c.status] || stLbl.pending}
              </div>
              <div class="xs" style="margin:4px 0"><b>${PROPERTY_TYPES[c.type]?.icon || "🏠"} ${c.count} ${PROPERTY_TYPES[c.type]?.label || "phòng"}</b> · ${esc(formatArea(c.area, c.useMerged))} · <b style="color:var(--blue-700)">${vnd(c.rent || 0)}/th</b></div>
              <div class="xs muted">${esc(c.address || "")}${c.note ? " — " + esc(c.note) : ""}</div>
            </div>`).join("")}
        </div>
      </div>
    </div>
  </div>`;

  $("#scrollCgForm").onclick = () => $("#cgFormSection")?.scrollIntoView({ behavior: "smooth" });
  $("#cgMerged").onchange = e => { setMergedAddr(e.target.checked); pageConsign(); };
  $("#consignForm").onsubmit = e => {
    e.preventDefault();
    const id = "KG-" + Math.floor(3000 + Math.random() * 6900);
    const list = getConsignments();
    list.unshift({
      id, ownerName: $("#cgName").value.trim(), phone: $("#cgPhone").value.trim(),
      type: $("#cgType").value, count: Math.max(1, +$("#cgCount").value || 1),
      area: $("#cgArea").value, useMerged: useMergedAddr,
      address: $("#cgAddr").value.trim(), rent: +$("#cgRent").value || 0,
      service: $("#cgService").value, note: $("#cgNote").value.trim(),
      status: "pending", at: Date.now()
    });
    saveConsignments(list);
    toast(`🎉 Đã tiếp nhận phiếu ký gửi <b>${id}</b>! Chuyên viên HOMIE sẽ liên hệ trong ≤2h.`);
    pageConsign();
  };
}

/* =========================================================
   TÍNH NĂNG MỚI 4: PHÒNG ĐÃ XEM GẦN ĐÂY (#/phong-da-xem)
   ========================================================= */
function pageRecent() {
  const all = getPublicListings();
  const recent = getRecentIds().map(id => all.find(r => r.id === id)).filter(Boolean);
  app.innerHTML = `<div class="container" style="padding:30px 0 74px">
    <div class="toolbar" style="margin-bottom:20px">
      <div>
        <span class="eyebrow">🕘 Lịch sử xem phòng</span>
        <h1 style="font-size:1.9rem;margin:0">Phòng bạn vừa xem gần đây (${recent.length})</h1>
      </div>
      <div style="display:flex;gap:8px">
        ${recent.length ? '<button type="button" class="btn btn-ghost btn-sm" id="clearRecentBtn">🗑️ Xóa lịch sử</button>' : ""}
        <a class="btn btn-primary btn-sm" href="#/cho-thue">Khám phá thêm →</a>
      </div>
    </div>
    ${recent.length
      ? `<div class="grid g3">${recent.map(roomCard).join("")}</div>`
      : `<div class="card empty"><div style="font-size:2.4rem">🕘</div><h3>Bạn chưa xem phòng nào gần đây</h3><p class="small muted">Mở bất kỳ tin Cho thuê hoặc Ở ghép nào để tự động lưu tại đây.</p><a class="btn btn-primary btn-sm" href="#/cho-thue">Xem danh sách phòng →</a></div>`}
  </div>`;
  bindCardActions();
  const clr = $("#clearRecentBtn");
  if (clr) clr.onclick = () => { store.set("recent", []); toast("Đã xóa lịch sử phòng vừa xem."); pageRecent(); };
}

/* ---------------- Đăng ký route & Khởi chạy ---------------- */
Object.assign(routes, {
  "dang-tin": pagePostListing,
  "tin-nhan": pageInbox,
  "chat": pageChat,
  "thoa-thuan": pageAgreement,
  "dich-vu": pageServices,
  "cam-nang": pageBlog,
  "tai-khoan": pageAccount,
  "ho-tro": pageSupport,
  "an-toan": pageSupport,
  "quan-tri": pageAdmin,
  "feedback": pageFeedback,
  "ky-gui": pageConsign,
  "phong-da-xem": pageRecent,
});

renderAnnounce();
renderAuthChrome();
initAiDrawer();
updateCompareDock();
router();
