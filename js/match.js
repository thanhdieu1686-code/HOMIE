/* ==========================================================
   HOMIE Match Engine – "Chỉ số Hợp Nhà" (Home-Fit Index)
   - Tính độ hợp HAI CHIỀU: A hợp với B bao nhiêu % (theo
     điều A coi trọng) và B hợp với A bao nhiêu %.
   - Điểm tổng = trung bình nhân 2 chiều → chỉ cao khi CẢ HAI
     cùng hài lòng (tránh "một bên ép một bên chịu").
   - Câu "cứng" (hút thuốc, thú cưng): xung đột cực đoan → dealbreaker,
     điểm tổng bị chặn ≤35%.
   ========================================================== */
const Match = (() => {
  const W_NORMAL = 1, W_IMPORTANT = 3;

  const weight = (person, q) =>
    person.imp && (person.imp.includes(q.key) || person.imp.includes(q.dim)) ? W_IMPORTANT : W_NORMAL;

  const sim = (x, y) => 1 - Math.abs(x - y) / 4;

  function budgetSim(a, b) {
    const lo = Math.max(a.budget[0], b.budget[0]);
    const hi = Math.min(a.budget[1], b.budget[1]);
    if (hi >= lo) return 1;
    return Math.max(0, 1 - (lo - hi) / 1.0); // lệch 1 triệu → 0
  }

  function compute(a, b) {
    if (!a || !b || !a.a || !b.a) return null;
    const perDim = {};
    let numA = 0, denA = 0, numB = 0, denB = 0;
    const dealbreakers = [];

    const items = QUESTIONS.map(q => {
      let s = sim(a.a[q.key], b.a[q.key]);
      if (q.hard) {
        const lo = Math.min(a.a[q.key], b.a[q.key]), hi = Math.max(a.a[q.key], b.a[q.key]);
        if (lo <= 1 && hi >= 4) { s = 0; dealbreakers.push(q.key); }
      }
      return { q, s };
    });
    items.push({ q: { key: "budget", dim: "money" }, s: budgetSim(a, b) });

    items.forEach(({ q, s }) => {
      const wa = weight(a, q), wb = weight(b, q);
      numA += wa * s; denA += wa;
      numB += wb * s; denB += wb;
      (perDim[q.dim] = perDim[q.dim] || []).push(s);
    });

    const dims = {};
    Object.keys(DIMS).forEach(d => {
      const arr = perDim[d] || [1];
      dims[d] = Math.round(100 * arr.reduce((x, y) => x + y, 0) / arr.length);
    });

    const aToB = numA / denA, bToA = numB / denB;
    let overall = Math.round(100 * Math.sqrt(aToB * bToA));
    if (dealbreakers.length) overall = Math.min(overall, 35);

    return {
      overall,
      aToB: Math.round(aToB * 100),
      bToA: Math.round(bToA * 100),
      dims,
      dealbreakers,
      budgetOk: budgetSim(a, b) === 1,
    };
  }

  /* Diễn giải kết quả thành ngôn ngữ người dùng */
  function insights(res, a, b) {
    const out = [];
    if (!res) return out;
    if (res.dealbreakers.includes("smoke"))
      out.push({ type: "bad", icon: "🚭", title: "Xung đột nghiêm trọng: hút thuốc", text: "Một người không chấp nhận khói thuốc, người kia có hút. Đây là “điểm loại” – HOMIE khuyên không nên ghép." });
    if (res.dealbreakers.includes("pets"))
      out.push({ type: "bad", icon: "🐾", title: "Xung đột nghiêm trọng: thú cưng", text: "Một người không chấp nhận thú cưng trong khi người kia đang/ muốn nuôi." });

    const sorted = Object.entries(res.dims).sort((x, y) => y[1] - x[1]);
    sorted.filter(([, v]) => v >= 85).slice(0, 3).forEach(([d, v]) =>
      out.push({ type: "good", icon: DIMS[d].icon, title: `Rất hợp về ${DIMS[d].label.toLowerCase()} (${v}%)`, text: GOOD_TEXT[d] }));
    sorted.filter(([d, v]) => v < 65 && !(d === "habit" && res.dealbreakers.length)).reverse().forEach(([d, v]) =>
      out.push({ type: v < 45 ? "bad" : "warn", icon: DIMS[d].icon, title: `Cần thỏa thuận về ${DIMS[d].label.toLowerCase()} (${v}%)`, text: WARN_TEXT[d] }));
    if (!res.budgetOk)
      out.push({ type: "warn", icon: "💰", title: "Ngân sách chưa giao nhau", text: `Khoảng ngân sách ${fmtBudget(a.budget)} và ${fmtBudget(b.budget)} lệch nhau – nên trao đổi về giá phòng trước.` });
    if (Math.abs(res.aToB - res.bToA) >= 12)
      out.push({ type: "warn", icon: "⚖️", title: "Mức hài lòng chưa cân bằng", text: `Một bên hài lòng ${Math.max(res.aToB, res.bToA)}%, bên kia chỉ ${Math.min(res.aToB, res.bToA)}%. Host HOMIE sẽ tập trung vào những điều người kia coi trọng.` });
    return out;
  }

  const GOOD_TEXT = {
    time: "Giờ ngủ – giờ dậy gần nhau, ít làm phiền giấc ngủ của nhau.",
    clean: "Cùng chuẩn sạch sẽ – nguồn mâu thuẫn số 1 khi ở ghép đã được loại bỏ.",
    quiet: "Cùng mức chịu tiếng ồn, học tập và nghỉ ngơi thoải mái.",
    guest: "Quan điểm dẫn khách về phòng giống nhau.",
    kitchen: "Thói quen nấu ăn & chia sẻ đồ dùng tương đồng.",
    money: "Ngân sách và cách chia tiền tương đồng – ít va chạm tài chính.",
    social: "Kỳ vọng mức độ thân thiết giống nhau.",
    habit: "Cùng quan điểm về hút thuốc và thú cưng.",
  };
  const WARN_TEXT = {
    time: "Giờ sinh hoạt lệch nhau – nên thống nhất giờ tắt đèn, dùng đèn bàn, tai nghe.",
    clean: "Chuẩn sạch sẽ khác nhau – nên lập lịch trực nhật cụ thể ngay từ đầu.",
    quiet: "Mức chịu ồn khác nhau – thống nhất quy tắc gọi điện, mở loa.",
    guest: "Quan điểm về khách khác nhau – cần quy định báo trước và ngủ lại.",
    kitchen: "Khác biệt về nấu ăn/đồ dùng chung – nên chia kệ, góp quỹ chung.",
    money: "Cách chia chi phí khác nhau – thống nhất ngày đóng tiền và cách tính điện nước.",
    social: "Kỳ vọng thân thiết khác nhau – tôn trọng không gian riêng của nhau.",
    habit: "Có khác biệt về hút thuốc/thú cưng – cần thỏa thuận rõ ràng.",
  };

  /* ---------- Mô phỏng 24h sống chung ---------- */
  const SLEEP_H = { 1: 21.75, 2: 22.5, 3: 23.5, 4: 0.5, 5: 1.5 };
  const WAKE_H  = { 1: 5.5, 2: 6.5, 3: 7.5, 4: 8.5, 5: 9.5 };
  const START = 18; // trục bắt đầu 18:00 → 18:00 hôm sau
  const pos = h => (((h - START) % 24) + 24) % 24 / 24 * 100;

  function day(p) {
    const s = SLEEP_H[p.a.sleep], w = WAKE_H[p.a.wake];
    const segs = [{ cls: "sleep", from: pos(s), to: pos(w) }];
    segs.push({ cls: "shower", from: pos(w + 0.1), to: pos(w + 0.45) });
    if (p.a.cook >= 3) segs.push({ cls: "cook", from: pos(18.5), to: pos(19.5) });
    return { s, w, segs };
  }

  function daySim(a, b) {
    const da = day(a), db = day(b);
    const conflicts = [];
    // Khoảng 1 người ngủ, người kia còn thức (buổi tối)
    const sa = pos(da.s), sb = pos(db.s);
    if (Math.abs(sa - sb) > 0.1) conflicts.push({ from: Math.min(sa, sb), to: Math.max(sa, sb) });
    // Buổi sáng: 1 người dậy, người kia còn ngủ
    const wa = pos(da.w), wb = pos(db.w);
    if (Math.abs(wa - wb) > 0.1) conflicts.push({ from: Math.min(wa, wb), to: Math.max(wa, wb) });
    const nightGap = Math.abs(sa - sb) / 100 * 24, morningGap = Math.abs(wa - wb) / 100 * 24;
    const bathroomClash = Math.abs(da.w - db.w) < 0.5;
    return { da, db, conflicts, nightGap, morningGap, bathroomClash };
  }

  const fmtBudget = b => `${b[0].toLocaleString("vi-VN")}–${b[1].toLocaleString("vi-VN")} triệu`;

  /* ---------- Phân tích Quiz Tầng 2 (8 tình huống sống trung tính) ---------- */
  function sjtStyle(sjtObj, dealArr = []) {
    if (!sjtObj || typeof SJT_QUESTIONS === "undefined") return null;
    const cnt = { "thang-than": 0, "linh-hoat": 0, "ky-luat": 0 };
    let answered = 0;
    SJT_QUESTIONS.forEach(q => {
      const code = sjtObj[q.key];
      const opt = q.options.find(o => o.code === code);
      if (opt) { cnt[opt.style] = (cnt[opt.style] || 0) + 1; answered++; }
    });
    if (!answered) return null;
    const top = Object.entries(cnt).sort((x, y) => y[1] - x[1])[0][0];
    const meta = {
      "thang-than": { label: "Thẳng thắn & Thương lượng", icon: "💬", desc: "Ưu tiên trao đổi trực diện, rõ ràng để chốt quy tắc bù trừ cùng bạn cùng phòng." },
      "linh-hoat":  { label: "Linh hoạt & Dung hòa",      icon: "🌿", desc: "Thoải mái thích nghi trong ngưỡng cho phép, tạo không khí nhẹ nhàng khi sống chung." },
      "ky-luat":    { label: "Nguyên tắc & Kỷ luật",      icon: "📐", desc: "Đề cao sự minh bạch, ranh giới rõ ràng và thỏa thuận chắc chắn ngay từ đầu." },
    }[top];
    return { ...meta, key: top, answered, total: SJT_QUESTIONS.length, deals: (dealArr || []).length, counts: cnt };
  }

  function computeTier2(a, b) {
    if (!a?.sjt || !b?.sjt || typeof SJT_QUESTIONS === "undefined") return null;
    const rank = { A: 1, B: 2, C: 3 };
    const rows = [];
    let pts = 0, total = 0, matchCount = 0, warnCount = 0, clashCount = 0;
    const autoClauses = [];

    SJT_QUESTIONS.forEach(q => {
      const ac = a.sjt[q.key], bc = b.sjt[q.key];
      if (!ac || !bc) return;
      total++;
      const aOpt = q.options.find(o => o.code === ac);
      const bOpt = q.options.find(o => o.code === bc);
      const diff = Math.abs((rank[ac] || 2) - (rank[bc] || 2));
      const aDeal = (a.sjtDeal || []).includes(q.key);
      const bDeal = (b.sjtDeal || []).includes(q.key);
      const dealFlag = aDeal || bDeal;

      let status = "match", note = "Đồng điệu ngưỡng ứng xử – ít nguy cơ va chạm.";
      if (diff === 0) {
        pts += 1; matchCount++;
      } else if (diff === 1 && !dealFlag) {
        pts += 0.6; warnCount++; status = "warn";
        note = "Lệch nhẹ 1 bậc – Host 3 bên sẽ gợi ý quy tắc bù trừ ở Bước 3.";
        autoClauses.push({ key: q.key, axis: q.axis, icon: q.icon, text: q.clause, severe: false });
      } else {
        pts += diff === 1 ? 0.25 : 0; clashCount++; status = "clash";
        note = dealFlag
          ? "Trùng Tiêu chí bắt buộc (Deal-breaker) – cần Host chốt rõ ngay ở Bước 1–2."
          : "Ngưỡng chịu đựng trái ngược – bắt buộc chốt điều khoản bù trừ trước khi cọc.";
        autoClauses.push({ key: q.key, axis: q.axis, icon: q.icon, text: q.clause, severe: true });
      }
      rows.push({
        q, aCode: ac, bCode: bc,
        aText: aOpt?.short || ac, bText: bOpt?.short || bc,
        status, dealFlag, note, clause: q.clause,
      });
    });

    const score = total ? Math.round((pts / total) * 100) : 0;
    return { score, total, rows, matchCount, warnCount, clashCount, autoClauses };
  }

  return { compute, insights, daySim, fmtBudget, sjtStyle, computeTier2 };
})();
