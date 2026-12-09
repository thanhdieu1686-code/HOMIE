/* ==========================================================
   HOMIE – Dữ liệu hệ thống (Tách biệt Cho thuê & Ở ghép + Phân quyền)
   ========================================================== */

const IMG_HERO = "assets/images/hero-bg.jpg";
const IMG_CTA = "assets/images/cta-living.jpg";

/* Phân loại nguồn đăng tin minh bạch */
const POSTER_TYPES = {
  "chu-tro":    { label: "Chủ trọ chính chủ", short: "Chính chủ",  icon: "🏠", cls: "b-room" },
  "quan-ly":    { label: "Quản lý tòa nhà",   short: "Quản lý",    icon: "🏢", cls: "b-verified" },
  "moi-gioi":   { label: "Môi giới xác thực", short: "Môi giới",   icon: "💼", cls: "b-field" },
  "nguoi-thue": { label: "Người đang thuê",   short: "Ở ghép",     icon: "🤝", cls: "b-purple" },
};

/* Nhãn vai trò phân quyền (RBAC Demo) */
const ROLE_META = {
  user:  { label: "Người tìm phòng / Ở ghép", short: "Thành viên", icon: "👤", cls: "b-verified" },
  host:  { label: "Chủ trọ / Đối tác cho thuê", short: "Chủ trọ",   icon: "🏠", cls: "b-room" },
  admin: { label: "Quản trị viên hệ thống",   short: "Admin",      icon: "⚙️", cls: "b-warn" },
};

/* 4 Tài khoản demo mẫu cho 3 nhóm quyền (email / mật khẩu) */
const DEMO_ACCOUNTS = [
  {
    id: "me", email: "user@homie.vn", pass: "123456", accountRole: "user", posterType: "nguoi-thue",
    name: "Minh Anh", gender: "nu", age: 20, job: "ĐH KHTN", role: "tim-phong", area: "Linh Trung",
    budget: [1.5, 2.5], pref: "nu", tier: "basic", roomVerified: false, phone: "0909 123 456",
    bio: "Sinh viên năm 3, ngủ điều độ, sống ngăn nắp, không hút thuốc và thích không gian sáng thoáng.",
    a: { sleep: 3, wake: 2, clean: 4, noise: 2, guests: 2, cook: 3, share: 2, money: 3, social: 3, smoke: 1, pets: 3 },
    imp: ["clean", "smoke"],
  },
  {
    id: "l1", email: "chutro@homie.vn", pass: "123456", accountRole: "host", posterType: "chu-tro",
    name: "Chú Hùng (Chủ trọ)", gender: "nam", age: 48, job: "Chủ nhà chính chủ", role: "co-phong", area: "Linh Xuân",
    budget: [2.0, 10.0], pref: "all", tier: "verified", roomVerified: true, phone: "0912 345 678",
    bio: "Chủ hệ thống 18 phòng trọ & căn hộ mini chính chủ tại Linh Xuân – Bình Thọ. Điện nước minh bạch, an ninh khóa vân tay.",
    a: { sleep: 2, wake: 1, clean: 4, noise: 2, guests: 2, cook: 3, share: 2, money: 2, social: 3, smoke: 1, pets: 2 },
    imp: ["clean", "money"],
  },
  {
    id: "l3", email: "moigioi@homie.vn", pass: "123456", accountRole: "host", posterType: "moi-gioi",
    name: "Anh Tuấn (Môi giới)", gender: "nam", age: 29, job: "Môi giới đã xác thực", role: "co-phong", area: "Bình Thọ",
    budget: [3.0, 15.0], pref: "all", tier: "verified", roomVerified: true, phone: "0938 668 999",
    bio: "Chuyên viên ký gửi căn hộ, nhà nguyên căn & mặt bằng TP. Thủ Đức. Đã xác thực danh tính HOMIE, miễn phí xem phòng cho khách thuê.",
    a: { sleep: 3, wake: 2, clean: 4, noise: 3, guests: 3, cook: 2, share: 2, money: 2, social: 4, smoke: 2, pets: 3 },
    imp: ["money"],
  },
  {
    id: "admin", email: "admin@homie.vn", pass: "admin123", accountRole: "admin", posterType: "chu-tro",
    name: "Quản trị viên HOMIE", gender: "nam", age: 26, job: "Ban vận hành & QC", role: "tim-phong", area: "Linh Trung",
    budget: [2.0, 4.0], pref: "all", tier: "verified", roomVerified: true, phone: "1900 6868",
    bio: "Tài khoản quản trị hệ thống: duyệt tin QC3, xác thực người dùng QC2, xử lý báo cáo vi phạm & quản lý đối tác.",
    a: { sleep: 3, wake: 2, clean: 4, noise: 2, guests: 2, cook: 3, share: 3, money: 2, social: 3, smoke: 1, pets: 3 },
    imp: ["clean"],
  },
];

/* Hồ sơ Chủ trọ / Quản lý / Môi giới cho mục Cho thuê */
const LANDLORDS = [
  { id: "l1", name: "Chú Hùng", gender: "nam", age: 48, job: "Chủ nhà chính chủ", posterType: "chu-tro", area: "Linh Xuân",
    tier: "verified", roomVerified: true, fieldChecked: true, status: "active", trust: 4.9, stays: 14, joined: "01/2026",
    phone: "0912 345 678", brokerFee: "Miễn phí (chính chủ)",
    bio: "Chủ nhà chính chủ khu vực Linh Xuân – Bình Thọ. Hợp đồng rõ ràng, hỗ trợ đăng ký tạm trú nhanh chóng cho sinh viên.",
    reviews: [
      { by: "Minh Thư", when: "D+30", stars: 5, text: "Chú Hùng siêu nhiệt tình, hỏng vòi nước báo sáng là chiều có thợ sửa miễn phí." },
      { by: "Khánh Duy", when: "D+30", stars: 4.8, text: "Tiền điện nước đúng bảng giá công khai, trả phòng hoàn cọc đủ 100%." }
    ] },
  { id: "l2", name: "Chị Lan – An Gia House", gender: "nu", age: 34, job: "Quản lý tòa nhà", posterType: "quan-ly", area: "Linh Chiểu",
    tier: "verified", roomVerified: true, fieldChecked: true, status: "active", trust: 4.8, stays: 22, joined: "02/2026",
    phone: "0908 221 445", brokerFee: "Miễn phí (quản lý trực tiếp)",
    bio: "Đơn vị quản lý chuỗi căn hộ dịch vụ & studio gần ĐH Ngân hàng, ĐH Quốc tế. Bảo vệ 24/7, thang máy thẻ từ, vệ sinh hành lang mỗi ngày.",
    reviews: [
      { by: "Gia Bảo", when: "D+30", stars: 5, text: "Tòa nhà sạch đẹp, quản lý chuyên nghiệp, có app báo chỉ số điện nước mỗi tháng." }
    ] },
  { id: "l3", name: "Anh Tuấn – Thủ Đức Realty", gender: "nam", age: 29, job: "Môi giới xác thực", posterType: "moi-gioi", area: "Bình Thọ",
    tier: "verified", roomVerified: true, fieldChecked: false, status: "active", trust: 4.6, stays: 19, joined: "04/2026",
    phone: "0938 668 999", brokerFee: "Miễn phí người thuê (chủ nhà trả phí)",
    bio: "Đối tác môi giới đã xác thực hồ sơ & ký cam kết QC3 với HOMIE. Chuyên nhà nguyên căn, mặt bằng kinh doanh trục Võ Văn Ngân – Lê Văn Việt.",
    reviews: [
      { by: "Hoài Nam", when: "Đã xem trực tiếp", stars: 4.5, text: "Dẫn xem đúng căn như ảnh, không thu phí dẫn xem, hỗ trợ thương lượng cọc tốt." }
    ] },
];

/* Bộ câu hỏi lối sống – mỗi câu thang 1..5 */
const QUESTIONS = [
  { key: "sleep", dim: "time", title: "Bạn thường đi ngủ lúc mấy giờ?", options: [
    ["🌙", "Trước 22h"], ["🛏️", "22h – 23h"], ["📚", "23h – 0h"], ["🎮", "0h – 1h"], ["🦉", "Sau 1h sáng"] ] },
  { key: "wake", dim: "time", title: "Bạn thường thức dậy lúc mấy giờ?", options: [
    ["🌅", "Trước 6h"], ["☀️", "6h – 7h"], ["⏰", "7h – 8h"], ["😴", "8h – 9h"], ["🛌", "Sau 9h"] ] },
  { key: "clean", dim: "clean", title: "Mức độ ngăn nắp, vệ sinh của bạn?", options: [
    ["🌀", "Khá thoải mái, bừa chút không sao"], ["🧺", "Dọn khi thấy cần"], ["🧹", "Dọn đều mỗi tuần"], ["✨", "Gọn gàng mỗi ngày"], ["🧼", "Cực kỳ sạch sẽ, có lịch trực nhật"] ] },
  { key: "noise", dim: "quiet", title: "Mức tiếng ồn bạn thấy thoải mái?", options: [
    ["🤫", "Cần yên tĩnh tuyệt đối"], ["🎧", "Yên tĩnh, dùng tai nghe"], ["🔈", "Nói chuyện vừa phải"], ["🎵", "Bật nhạc loa nhỏ được"], ["🎉", "Thoải mái nhạc, game, gọi điện"] ] },
  { key: "guests", dim: "guest", title: "Bạn bè, người yêu đến chơi thế nào?", options: [
    ["🚪", "Không dẫn khách về phòng"], ["🙋", "Hiếm khi, báo trước"], ["👥", "Thỉnh thoảng cuối tuần"], ["🍕", "Khá thường xuyên"], ["🛋️", "Thường xuyên, có thể ngủ lại"] ] },
  { key: "cook", dim: "kitchen", title: "Bạn nấu ăn ở phòng ra sao?", options: [
    ["🥡", "Không nấu, ăn ngoài"], ["🍜", "Thỉnh thoảng nấu mì"], ["🍳", "Nấu vài bữa/tuần"], ["🍲", "Nấu gần như mỗi ngày"], ["👨‍🍳", "Nấu nhiều, thích nấu chung"] ] },
  { key: "share", dim: "kitchen", title: "Chia sẻ đồ dùng chung?", options: [
    ["🔒", "Đồ ai nấy dùng, riêng hoàn toàn"], ["🏷️", "Riêng, hỏi trước mới mượn"], ["🧂", "Chung đồ cơ bản (gia vị, nước rửa)"], ["🧴", "Chung đa số đồ"], ["🤝", "Dùng chung tất cả"] ] },
  { key: "money", dim: "money", title: "Bạn muốn chia chi phí điện nước thế nào?", options: [
    ["🧾", "Chi li theo mức dùng thực tế"], ["📊", "Theo công tơ / app chia tiền"], ["➗", "Chia đều, chốt hằng tháng"], ["💸", "Chia đều, không cần quá kỹ"], ["😄", "Ai tiện thì trả, thoải mái"] ] },
  { key: "social", dim: "social", title: "Bạn mong muốn mối quan hệ với bạn cùng phòng?", options: [
    ["🧍", "Ai nấy sống, lịch sự là đủ"], ["👋", "Chào hỏi, ít tương tác"], ["☕", "Thỉnh thoảng đi ăn, nói chuyện"], ["🎬", "Hay đi chơi cùng"], ["👯", "Như bạn thân, chia sẻ mọi thứ"] ] },
  { key: "smoke", dim: "habit", hard: true, title: "Về hút thuốc (kể cả thuốc lá điện tử)?", options: [
    ["🚭", "Không hút & không chấp nhận"], ["🙅", "Không hút, khó chịu mùi"], ["🌬️", "Không hút, chấp nhận ở ban công"], ["🚬", "Thỉnh thoảng hút ngoài ban công"], ["💨", "Hút thường xuyên"] ] },
  { key: "pets", dim: "habit", hard: true, title: "Về thú cưng?", options: [
    ["🙅", "Không chấp nhận thú cưng"], ["🤧", "Hơi ngại, dị ứng nhẹ"], ["🙂", "Chấp nhận được"], ["🐟", "Muốn nuôi cá / hamster"], ["🐶", "Đang nuôi chó / mèo"] ] },
];

/* 8 trục của radar "Chỉ số Hợp Nhà" */
const DIMS = {
  time:    { label: "Giờ giấc",      icon: "⏰" },
  clean:   { label: "Vệ sinh",       icon: "🧹" },
  quiet:   { label: "Yên tĩnh",      icon: "🔇" },
  guest:   { label: "Khách khứa",    icon: "🚪" },
  kitchen: { label: "Bếp & đồ dùng", icon: "🍳" },
  money:   { label: "Tài chính",     icon: "💰" },
  social:  { label: "Kết nối",       icon: "💬" },
  habit:   { label: "Thói quen",     icon: "🚭" },
};

/* 4 loại hình chỗ ở */
const PROPERTY_TYPES = {
  "phong-tro":      { label: "Phòng trọ",      icon: "🛏️", desc: "Phòng có gác, khép kín gần cụm ĐH", img: "assets/images/room-loft-1.jpg" },
  "can-ho":         { label: "Căn hộ",         icon: "🏢", desc: "Căn hộ mini, studio, 1–2PN tiện nghi", img: "assets/images/apt-studio-5.jpg" },
  "nha-nguyen-can": { label: "Nhà nguyên căn", icon: "🏡", desc: "Nhà phố rộng cho nhóm bạn/gia đình", img: "assets/images/house-full-6.jpg" },
  "mat-bang":       { label: "Mặt bằng",       icon: "🏪", desc: "Mặt bằng kinh doanh, cafe, văn phòng", img: "assets/images/shop-space-8.jpg" },
};

const AMENITIES_LIST = [
  "Máy lạnh", "WC riêng", "Gác lửng", "Ban công", "Bếp riêng",
  "Wifi mạnh", "Máy giặt", "Chỗ để xe", "Thang máy", "Bảo vệ 24/7",
  "Giờ giấc tự do", "Cho nuôi thú cưng"
];

const AREAS = ["Linh Trung", "Linh Xuân", "Linh Chiểu", "Bình Thọ", "Hiệp Phú", "Tăng Nhơn Phú", "Đông Hòa (gần KTX)"];
const SCHOOLS = ["ĐH Bách Khoa (cơ sở 2)", "ĐH KHTN", "ĐH KHXH&NV", "ĐH Kinh tế – Luật", "ĐH Quốc tế", "ĐH CNTT (UIT)", "ĐH Sư phạm Kỹ thuật", "ĐH Ngân hàng", "ĐH Nông Lâm", "Người đi làm", "Chủ nhà chính chủ", "Môi giới xác thực"];
const UNIVERSITIES = ["ĐH Kinh tế – Luật", "ĐH Bách Khoa CS2", "ĐH CNTT (UIT)", "ĐH KHTN", "ĐH KHXH&NV", "ĐH Quốc tế", "ĐH Sư phạm Kỹ thuật", "ĐH Ngân hàng", "KTX Khu B ĐHQG", "Khu Công nghệ cao"];

/* Chỉ số giá thuê tham khảo theo khu vực */
const AREA_PRICE_INDEX = [
  { area: "Đông Hòa (gần KTX)", avg: 1.8, range: "1,3 – 2,4 tr", trend: "+2%", img: "assets/images/house-share-9.jpg", note: "Tiết kiệm nhất khu Làng ĐH" },
  { area: "Linh Trung",         avg: 2.1, range: "1,5 – 2,8 tr", trend: "+4%", img: "assets/images/room-balcony-2.jpg", note: "Tập trung UIT, BK, KHTN" },
  { area: "Linh Xuân",          avg: 2.3, range: "1,8 – 3,0 tr", trend: "+3%", img: "assets/images/room-loft-1.jpg", note: "Gần ĐH Kinh tế – Luật & ĐH QT" },
  { area: "Bình Thọ",           avg: 2.6, range: "1,8 – 3,8 tr", trend: "+5%", img: "assets/images/room-clean-4.jpg", note: "Trung tâm Võ Văn Ngân, SPKT" },
  { area: "Linh Chiểu",         avg: 2.7, range: "1,9 – 4,5 tr", trend: "+4%", img: "assets/images/apt-service-7.jpg", note: "Gần ĐH Ngân hàng, nhiều tiện ích" },
  { area: "Hiệp Phú",           avg: 3.2, range: "2,4 – 6,0 tr", trend: "+6%", img: "assets/images/apt-studio-5.jpg", note: "Gần Vincom, nhiều căn hộ mini" },
];

/* Tọa độ mốc trường ĐH trên bản đồ cụm TP. Thủ Đức (%) */
const MAP_LANDMARKS = [
  { name: "KTX Khu B", x: 64, y: 16, icon: "🎓" },
  { name: "ĐH Bách Khoa & UIT", x: 52, y: 27, icon: "🎓" },
  { name: "ĐH Kinh tế – Luật", x: 30, y: 24, icon: "🎓" },
  { name: "ĐH Quốc tế", x: 74, y: 28, icon: "🎓" },
  { name: "ĐH Ngân hàng", x: 24, y: 54, icon: "🎓" },
  { name: "ĐH SPKT · Võ Văn Ngân", x: 40, y: 66, icon: "🎓" },
  { name: "Vincom Lê Văn Việt", x: 64, y: 64, icon: "🛍️" },
  { name: "Khu Công nghệ cao", x: 82, y: 74, icon: "🏢" },
];

const STOCK_ROOM_PHOTOS = [
  { label: "Phòng trọ có gác", src: "assets/images/room-loft-1.jpg" },
  { label: "Phòng sạch đẹp", src: "assets/images/room-clean-4.jpg" },
  { label: "Phòng ban công", src: "assets/images/room-balcony-2.jpg" },
  { label: "Căn hộ Studio", src: "assets/images/apt-studio-5.jpg" },
  { label: "Căn hộ 1PN", src: "assets/images/apt-service-7.jpg" },
  { label: "Căn hộ 2PN", src: "assets/images/apt-2br-3.jpg" },
  { label: "Nhà nguyên căn", src: "assets/images/house-full-6.jpg" },
  { label: "Mặt tiền nhà phố", src: "assets/images/house-share-9.jpg" },
  { label: "Mặt bằng cafe", src: "assets/images/shop-space-8.jpg" },
  { label: "Mặt bằng văn phòng", src: "assets/images/shop-corner-10.jpg" },
];

const AVATAR_COLORS = ["#0f8bea", "#f39a1d", "#14a56b", "#8a5cf6", "#e0446e", "#0aa5a5", "#d9822b", "#3b6fd8", "#c2410c", "#0891b2"];

/* 10 Hồ sơ người dùng tìm bạn ở ghép (Matching) */
const PROFILES = [
  { id: "p1", name: "Ngọc Hân", gender: "nu", age: 20, job: "ĐH Kinh tế – Luật", role: "co-phong", area: "Linh Xuân",
    budget: [1.8, 2.5], tier: "verified", roomVerified: true, fieldChecked: true, status: "active",
    a: { sleep: 3, wake: 2, clean: 4, noise: 2, guests: 2, cook: 4, share: 3, money: 3, social: 3, smoke: 1, pets: 3 },
    imp: ["clean", "smoke", "noise"],
    bio: "Năm 3 Kinh tế – Luật, hay nấu ăn tối, thích phòng gọn gàng thơm tho. Tìm 1 bạn nữ ở ghép phòng có gác gần trường.",
    trust: 4.8, stays: 2, joined: "03/2026",
    reviews: [
      { by: "Thu Trang", when: "D+30", stars: 5, text: "Hân rất sòng phẳng tiền điện nước, chia lịch trực nhật rõ ràng. Ở 8 tháng rất vui." },
      { by: "Mai Anh", when: "D+7", stars: 5, text: "Phòng đúng như video xác minh, Hân hỗ trợ dọn vào rất nhiệt tình." } ] },
  { id: "p2", name: "Minh Khoa", gender: "nam", age: 21, job: "ĐH CNTT (UIT)", role: "tim-phong", area: "Linh Trung",
    budget: [1.5, 2.2], tier: "verified", roomVerified: false, fieldChecked: false, status: "active",
    a: { sleep: 4, wake: 4, clean: 3, noise: 3, guests: 2, cook: 2, share: 2, money: 2, social: 2, smoke: 1, pets: 3 },
    imp: ["smoke", "money"],
    bio: "Dev part-time, hay code đêm nhưng luôn đeo tai nghe. Không hút thuốc, không nhậu. Cần tìm bạn nam cùng đi thuê phòng wifi mạnh.",
    trust: 4.6, stays: 1, joined: "05/2026",
    reviews: [ { by: "Quốc Bảo", when: "D+30", stars: 4.5, text: "Khoa sống tự lập, ít nói nhưng rất đúng hẹn chuyển tiền phòng." } ] },
  { id: "p3", name: "Thảo Vy", gender: "nu", age: 19, job: "ĐH KHXH&NV", role: "tim-phong", area: "Đông Hòa (gần KTX)",
    budget: [1.2, 1.8], tier: "verified", roomVerified: false, fieldChecked: false, status: "active",
    a: { sleep: 2, wake: 2, clean: 4, noise: 1, guests: 1, cook: 3, share: 2, money: 3, social: 3, smoke: 1, pets: 2 },
    imp: ["noise", "guests", "smoke"],
    bio: "Năm 2 Ngôn ngữ Anh, ngủ sớm dậy sớm chạy bộ, nấu ăn lành mạnh. Mong tìm bạn nữ yên tĩnh, sạch sẽ để ở ghép lâu dài.",
    trust: 5.0, stays: 1, joined: "08/2026",
    reviews: [ { by: "Bảo Ngân", when: "D+7", stars: 5, text: "Vy cực kỳ dễ thương, giữ phòng sạch, tôn trọng giờ học của mình." } ] },
  { id: "p4", name: "Gia Huy", gender: "nam", age: 22, job: "ĐH Bách Khoa (cơ sở 2)", role: "co-phong", area: "Linh Trung",
    budget: [1.6, 2.0], tier: "verified", roomVerified: true, fieldChecked: false, status: "active",
    a: { sleep: 4, wake: 3, clean: 3, noise: 4, guests: 3, cook: 3, share: 4, money: 4, social: 4, smoke: 3, pets: 4 },
    imp: ["social"],
    bio: "Năm 4 Cơ khí, vui tính, cuối tuần hay rủ bạn đá banh. Phòng 3 người còn thiếu 1, có ban công rộng rất thoáng.",
    trust: 4.3, stays: 3, joined: "01/2026",
    reviews: [
      { by: "Đức Anh", when: "D+30", stars: 4, text: "Huy tốt bụng, hơi hay mở nhạc nhưng nhắc là giảm liền." },
      { by: "Tấn Phát", when: "D+30", stars: 4.5, text: "Chia tiền rõ ràng, hay nấu ăn chung cả phòng." } ] },
  { id: "p5", name: "Khánh Linh", gender: "nu", age: 24, job: "Người đi làm", role: "co-phong", area: "Hiệp Phú",
    budget: [2.5, 3.5], tier: "verified", roomVerified: true, fieldChecked: true, status: "active",
    a: { sleep: 3, wake: 2, clean: 5, noise: 2, guests: 2, cook: 4, share: 2, money: 2, social: 2, smoke: 1, pets: 5 },
    imp: ["clean", "pets"],
    bio: "Designer làm hybrid, nuôi 1 bé mèo Anh lông ngắn rất ngoan. Căn hộ 2PN gần Vincom Lê Văn Việt, còn trống 1 phòng riêng.",
    trust: 4.9, stays: 2, joined: "02/2026",
    reviews: [ { by: "Hồng Nhung", when: "D+30", stars: 5, text: "Chị Linh chu đáo, căn hộ sạch sẽ. Bé mèo siêu hiền." } ] },
  { id: "p6", name: "Quang Đạt", gender: "nam", age: 20, job: "ĐH Sư phạm Kỹ thuật", role: "tim-phong", area: "Linh Chiểu",
    budget: [1.2, 1.7], tier: "basic", roomVerified: false, fieldChecked: false, status: "active",
    a: { sleep: 5, wake: 5, clean: 2, noise: 5, guests: 4, cook: 1, share: 4, money: 4, social: 5, smoke: 4, pets: 3 },
    imp: ["social"],
    bio: "Mê game và bóng rổ, thức khuya, cởi mở dễ làm quen. Có hút thuốc ngoài ban công. Tìm phòng giá mềm gần SPKT.",
    trust: 0, stays: 0, joined: "11/2026", reviews: [] },
  { id: "p7", name: "Bảo Trân", gender: "nu", age: 21, job: "ĐH Ngân hàng", role: "co-phong", area: "Bình Thọ",
    budget: [1.5, 2.0], tier: "verified", roomVerified: true, fieldChecked: true, status: "active",
    a: { sleep: 3, wake: 3, clean: 4, noise: 3, guests: 2, cook: 3, share: 3, money: 3, social: 4, smoke: 2, pets: 2 },
    imp: ["money", "clean"],
    bio: "Năm 3 Tài chính, thích lên kế hoạch chi tiêu chung minh bạch. Phòng 2 người ngay đường Võ Văn Ngân.",
    trust: 4.7, stays: 2, joined: "04/2026",
    reviews: [ { by: "Tú Uyên", when: "D+30", stars: 4.5, text: "Trân siêu ngăn nắp, bảng chia tiền minh bạch hàng tháng." } ] },
  { id: "p8", name: "Tuấn Kiệt", gender: "nam", age: 23, job: "Người đi làm", role: "tim-phong", area: "Tăng Nhơn Phú",
    budget: [2.0, 3.0], tier: "verified", roomVerified: false, fieldChecked: false, status: "active",
    a: { sleep: 2, wake: 1, clean: 4, noise: 2, guests: 1, cook: 4, share: 3, money: 3, social: 2, smoke: 1, pets: 1 },
    imp: ["pets", "clean", "time"],
    bio: "Kỹ sư làm ở Khu Công nghệ cao, sáng đi làm sớm, tối tập gym. Cần nơi yên tĩnh, không thú cưng (dị ứng lông).",
    trust: 4.8, stays: 1, joined: "06/2026",
    reviews: [ { by: "Hoàng Nam", when: "D+30", stars: 5, text: "Kiệt sống kỷ luật, sạch sẽ, nấu ăn rất ngon." } ] },
  { id: "p9", name: "Mỹ Duyên", gender: "nu", age: 20, job: "ĐH KHTN", role: "tim-phong", area: "Linh Trung",
    budget: [1.4, 2.0], tier: "verified", roomVerified: false, fieldChecked: false, status: "active",
    a: { sleep: 3, wake: 3, clean: 3, noise: 3, guests: 3, cook: 3, share: 3, money: 3, social: 4, smoke: 1, pets: 4 },
    imp: ["smoke"],
    bio: "Năm 2 Sinh học, vui vẻ, thích trồng cây và mèo. Muốn tìm bạn nữ hòa đồng để cùng đi thuê phòng quanh Làng ĐH.",
    trust: 4.5, stays: 1, joined: "07/2026",
    reviews: [ { by: "Thanh Tâm", when: "D+7", stars: 4.5, text: "Duyên dễ thương, phòng lúc nào cũng có cây xanh." } ] },
  { id: "p10", name: "Hoàng Phúc", gender: "nam", age: 21, job: "ĐH Quốc tế", role: "co-phong", area: "Linh Xuân",
    budget: [2.0, 2.8], tier: "verified", roomVerified: true, fieldChecked: false, status: "active",
    a: { sleep: 3, wake: 3, clean: 4, noise: 2, guests: 2, cook: 2, share: 2, money: 2, social: 3, smoke: 1, pets: 2 },
    imp: ["noise", "clean"],
    bio: "Học Logistics, tiếng Anh tốt, hay học nhóm online buổi tối. Studio có máy lạnh & bếp riêng, tìm 1 bạn nam gọn gàng.",
    trust: 4.6, stays: 1, joined: "03/2026",
    reviews: [ { by: "Minh Trí", when: "D+30", stars: 4.5, text: "Phúc ngăn nắp, tôn trọng không gian riêng." } ] },
];

/* 12 Tin đăng tách rạch ròi 2 nhóm:
   - mode: "cho-thue" (tin từ Chủ trọ chính chủ / Quản lý tòa nhà / Môi giới xác thực)
   - mode: "o-ghep"   (tin từ Người đang thuê cần tìm bạn ở ghép hợp tính) */
const ROOMS = [
  /* ===== NHÓM A: CHO THUÊ PHÒNG / NHÀ / CĂN HỘ / MẶT BẰNG ===== */
  { id: "c1", owner: "l1", posterType: "chu-tro", brokerFee: "Miễn phí (chính chủ)",
    type: "phong-tro", mode: "cho-thue", status: "approved", featured: true,
    title: "Cho thuê phòng trọ gác gỗ mới xây, cửa sổ nắng thoáng – Linh Xuân",
    area: "Linh Xuân", school: "ĐH Kinh tế – Luật", near: "ĐH Kinh tế – Luật · 550m",
    postedAgo: "1 giờ trước", postedHours: 1, coords: { x: 31, y: 21 },
    img: "assets/images/room-loft-1.jpg",
    gallery: ["assets/images/room-loft-1.jpg", "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
    rent: 3800000, slots: 1, cap: 1, gender: "all", size: 26, util: 450000, deposit: 3800000,
    fees: { elec: "3.500đ/kWh", water: "18.000đ/m³", wifi: "100.000đ/phòng", parking: "Miễn phí 2 xe" },
    areaScores: { security: 94, floodFree: 95, quiet: 90, convenience: 91 },
    amen: ["Máy lạnh", "Gác lửng", "WC riêng", "Bếp riêng", "Giờ giấc tự do", "Chỗ để xe", "Wifi mạnh"],
    desc: "Phòng mới bàn giao do chú Hùng chính chủ cho thuê, cho phép ở 1–3 người (được phép ở ghép). Có gác gỗ cao ráo, máy lạnh inverter, cửa sổ lớn đón nắng, khóa vân tay & camera hành lang 24/7.",
    video: true, field: true, confirm: 0, reviews: [
      { by: "Minh Thư", when: "D+30", stars: 5, text: "Phòng sáng đẹp đúng như ảnh, chủ trọ cực kỳ thân thiện và minh bạch điện nước." }
    ] },
  { id: "c2", owner: "l2", posterType: "quan-ly", brokerFee: "Miễn phí (quản lý trực tiếp)",
    type: "can-ho", mode: "cho-thue", status: "approved", featured: true,
    title: "Căn hộ Studio gỗ sồi full nội thất cao cấp – gần ĐH Quốc tế",
    area: "Linh Xuân", school: "ĐH Quốc tế", near: "ĐH Quốc tế · 1,0km",
    postedAgo: "3 giờ trước", postedHours: 3, coords: { x: 75, y: 34 },
    img: "assets/images/apt-studio-5.jpg",
    gallery: ["assets/images/apt-studio-5.jpg", "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
    rent: 5200000, slots: 1, cap: 1, gender: "all", size: 32, util: 500000, deposit: 5200000,
    fees: { elec: "3.800đ/kWh", water: "20.000đ/m³", wifi: "Miễn phí", parking: "80.000đ/xe" },
    areaScores: { security: 96, floodFree: 96, quiet: 94, convenience: 87 },
    amen: ["Máy lạnh", "WC riêng", "Bếp riêng", "Thang máy", "Bảo vệ 24/7", "Ban công", "Wifi mạnh"],
    desc: "Quản lý tòa nhà An Gia cho thuê trực tiếp Studio mới 100%, trang bị sẵn bếp từ, máy hút mùi, tủ lạnh, bàn đảo ăn sáng và góc học tập riêng. Hợp đồng linh hoạt 6–12 tháng.",
    video: true, field: true, confirm: 1, reviews: [] },
  { id: "c3", owner: "l2", posterType: "quan-ly", brokerFee: "Miễn phí (quản lý trực tiếp)",
    type: "can-ho", mode: "cho-thue", status: "approved",
    title: "Căn hộ dịch vụ 1PN ban công kính thoáng – gần ĐH Ngân hàng",
    area: "Linh Chiểu", school: "ĐH Ngân hàng", near: "ĐH Ngân hàng · 500m",
    postedAgo: "6 giờ trước", postedHours: 6, coords: { x: 25, y: 49 },
    img: "assets/images/apt-service-7.jpg",
    gallery: ["assets/images/apt-service-7.jpg", "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
    rent: 5800000, slots: 1, cap: 1, gender: "all", size: 38, util: 450000, deposit: 5800000,
    fees: { elec: "3.800đ/kWh", water: "100.000đ/người", wifi: "Miễn phí", parking: "100.000đ/xe" },
    areaScores: { security: 95, floodFree: 88, quiet: 90, convenience: 95 },
    amen: ["Máy lạnh", "WC riêng", "Ban công", "Bếp riêng", "Thang máy", "Bảo vệ 24/7", "Máy giặt"],
    desc: "Căn hộ 1PN tách biệt phòng khách & bếp, cửa kính lùa ra ban công nhiều cây xanh, hầm xe rộng rãi, không chung chủ, dọn vào ở ngay.",
    video: true, field: true, confirm: 2, reviews: [] },
  { id: "c4", owner: "l1", posterType: "chu-tro", brokerFee: "Miễn phí (chính chủ)",
    type: "phong-tro", mode: "cho-thue", status: "approved",
    title: "Phòng trọ khép kín có sẵn máy lạnh, giường & bàn học – Bình Thọ",
    area: "Bình Thọ", school: "ĐH Sư phạm Kỹ thuật", near: "ĐH Sư phạm Kỹ thuật · 650m",
    postedAgo: "10 giờ trước", postedHours: 10, coords: { x: 44, y: 63 },
    img: "assets/images/room-clean-4.jpg",
    gallery: ["assets/images/room-clean-4.jpg", "assets/images/room-bath.jpg", "assets/images/room-kitchen.jpg"],
    rent: 3300000, slots: 1, cap: 1, gender: "all", size: 22, util: 380000, deposit: 3300000,
    fees: { elec: "3.500đ/kWh", water: "100.000đ/người", wifi: "80.000đ/phòng", parking: "Miễn phí" },
    areaScores: { security: 92, floodFree: 86, quiet: 87, convenience: 97 },
    amen: ["Máy lạnh", "WC riêng", "Wifi mạnh", "Giờ giấc tự do", "Chỗ để xe"],
    desc: "Chính chủ cho thuê phòng trống sạch đẹp tại hẻm xe hơi Võ Văn Ngân, gần trạm Metro & siêu thị. Hỗ trợ nhóm 2 bạn thuê ở ghép lâu dài.",
    video: true, field: true, confirm: 1, reviews: [] },
  { id: "c5", owner: "l3", posterType: "moi-gioi", brokerFee: "Miễn phí cho người thuê (chủ nhà trả phí)",
    type: "nha-nguyen-can", mode: "cho-thue", status: "approved",
    title: "Nhà nguyên căn 1 trệt 1 lầu (3PN) giếng trời – gần Khu CNC",
    area: "Tăng Nhơn Phú", school: "Khu Công nghệ cao", near: "Khu Công nghệ cao · 1,1km",
    postedAgo: "1 ngày trước", postedHours: 24, coords: { x: 79, y: 68 },
    img: "assets/images/house-full-6.jpg",
    gallery: ["assets/images/house-full-6.jpg", "assets/images/house-share-9.jpg", "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
    rent: 9500000, slots: 1, cap: 1, gender: "all", size: 82, util: 900000, deposit: 9500000,
    fees: { elec: "Giá nhà nước", water: "Giá nhà nước", wifi: "Tự lắp theo gói", parking: "Sân để 5 xe" },
    areaScores: { security: 94, floodFree: 92, quiet: 94, convenience: 86 },
    amen: ["Máy lạnh", "WC riêng", "Ban công", "Bếp riêng", "Chỗ để xe", "Giờ giấc tự do", "Máy giặt"],
    desc: "Tin ký gửi đã xác thực hợp đồng ủy quyền chủ nhà. Nhà 82m² thiết kế cầu thang gỗ kính, sân giếng trời thoáng mát gồm 3PN, 2WC. Phù hợp gia đình hoặc nhóm 4–5 bạn thuê chung.",
    video: true, field: true, confirm: 2, reviews: [
      { by: "Hoàng Nam", when: "D+30", stars: 5, text: "Xem đúng căn như ảnh, ký hợp đồng trực tiếp với chủ nhà, không thu phí dẫn xem." }
    ] },
  { id: "c6", owner: "l3", posterType: "moi-gioi", brokerFee: "Miễn phí cho người thuê (chủ nhà trả phí)",
    type: "mat-bang", mode: "cho-thue", status: "approved",
    title: "Mặt bằng trệt 42m² có sẵn quầy bar – trục đường Võ Văn Ngân",
    area: "Bình Thọ", school: "ĐH Sư phạm Kỹ thuật", near: "Đường Võ Văn Ngân · 300m",
    postedAgo: "2 ngày trước", postedHours: 48, coords: { x: 35, y: 71 },
    img: "assets/images/shop-space-8.jpg",
    gallery: ["assets/images/shop-space-8.jpg", "assets/images/shop-corner-10.jpg", "assets/images/room-bath.jpg"],
    rent: 8000000, slots: 1, cap: 1, gender: "all", size: 42, util: 600000, deposit: 16000000,
    fees: { elec: "Giá kinh doanh", water: "22.000đ/m³", wifi: "Tự lắp", parking: "Vỉa hè rộng 4m" },
    areaScores: { security: 90, floodFree: 85, quiet: 72, convenience: 99 },
    amen: ["WC riêng", "Wifi mạnh", "Chỗ để xe", "Máy lạnh", "Giờ giấc tự do"],
    desc: "Mặt bằng tầng trệt lối đi riêng, trang bị sẵn quầy đá marble & hệ đèn. Khu vực đông sinh viên SPKT & Ngân hàng, vào mở tiệm cafe/trà sữa/studio ngay.",
    video: true, field: true, confirm: 3, reviews: [] },
  { id: "c7", owner: "l3", posterType: "moi-gioi", brokerFee: "Phí hỗ trợ hợp đồng: 0đ (chủ nhà chi trả)",
    type: "mat-bang", mode: "cho-thue", status: "pending",
    title: "Mặt bằng văn phòng 58m² full ánh sáng – khu Hiệp Phú",
    area: "Hiệp Phú", school: "Khu Công nghệ cao", near: "Ngã tư Thủ Đức · 800m",
    postedAgo: "30 phút trước", postedHours: 1, coords: { x: 70, y: 52 },
    img: "assets/images/shop-corner-10.jpg",
    gallery: ["assets/images/shop-corner-10.jpg", "assets/images/shop-space-8.jpg", "assets/images/room-bath.jpg"],
    rent: 11000000, slots: 1, cap: 1, gender: "all", size: 58, util: 800000, deposit: 22000000,
    fees: { elec: "4.000đ/kWh", water: "Miễn phí", wifi: "Có sẵn cáp quang", parking: "Hầm gửi xe" },
    areaScores: { security: 95, floodFree: 93, quiet: 88, convenience: 94 },
    amen: ["WC riêng", "Chỗ để xe", "Máy lạnh", "Wifi mạnh", "Giờ giấc tự do"],
    desc: "Tin đang chờ Admin duyệt QC3. Sàn trống vuông vức có sẵn trần đèn LED và vách kính lớn, thích hợp làm văn phòng startup hoặc studio.",
    video: false, field: false, confirm: 0, reviews: [] },

  /* ===== NHÓM B: TÌM NGƯỜI Ở GHÉP (TIN TỪ NGƯỜI ĐANG THUÊ) ===== */
  { id: "r1", owner: "p1", posterType: "nguoi-thue",
    type: "phong-tro", mode: "o-ghep", status: "approved",
    title: "Tìm 1 bạn nữ ở ghép phòng gác gỗ thoáng mát – Linh Xuân",
    area: "Linh Xuân", school: "ĐH Kinh tế – Luật", near: "ĐH Kinh tế – Luật · 600m",
    postedAgo: "2 giờ trước", postedHours: 2, coords: { x: 26, y: 31 },
    img: "assets/images/room-loft-1.jpg",
    gallery: ["assets/images/room-loft-1.jpg", "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
    rent: 4200000, slots: 1, cap: 2, gender: "nu", size: 26, util: 450000, deposit: 2100000,
    fees: { elec: "3.500đ/kWh", water: "18.000đ/m³", wifi: "50.000đ/người", parking: "Miễn phí" },
    areaScores: { security: 92, floodFree: 95, quiet: 88, convenience: 90 },
    amen: ["Máy lạnh", "Gác lửng", "WC riêng", "Máy giặt", "Giờ giấc tự do", "Bếp riêng"],
    desc: "Mình là Hân (năm 3 UEL), đang thuê phòng gác gỗ sạch đẹp, chủ nhà đã đồng ý cho ở ghép 2 người. Tìm 1 bạn nữ gọn gàng, không hút thuốc để share đôi chi phí.",
    video: true, field: true, confirm: 1, reviews: [
      { by: "Mai Anh", when: "D+7", stars: 5, text: "Phòng đúng như video, Hân dễ thương và giữ phòng rất thơm tho." }
    ] },
  { id: "r2", owner: "p4", posterType: "nguoi-thue",
    type: "phong-tro", mode: "o-ghep", status: "approved",
    title: "Cần thêm 1 bạn nam ở ghép phòng 30m² gần ĐH Bách Khoa & UIT",
    area: "Linh Trung", school: "ĐH Bách Khoa CS2", near: "ĐH Bách Khoa CS2 · 900m",
    postedAgo: "5 giờ trước", postedHours: 5, coords: { x: 49, y: 33 },
    img: "assets/images/room-balcony-2.jpg",
    gallery: ["assets/images/room-balcony-2.jpg", "assets/images/room-bath.jpg", "assets/images/room-kitchen.jpg"],
    rent: 5100000, slots: 1, cap: 3, gender: "nam", size: 30, util: 600000, deposit: 1700000,
    fees: { elec: "3.500đ/kWh", water: "15.000đ/m³", wifi: "Miễn phí", parking: "Miễn phí" },
    areaScores: { security: 86, floodFree: 90, quiet: 80, convenience: 94 },
    amen: ["Ban công", "Wifi mạnh", "Chỗ để xe", "WC riêng", "Giờ giấc tự do", "Máy lạnh"],
    desc: "Phòng hiện có 2 bạn nam Bách Khoa vui tính, chia 3 người chỉ 1,7tr/bạn. Đã có tủ lạnh, kệ bếp và tủ quần áo âm tường.",
    video: true, field: false, confirm: 3, reviews: [
      { by: "Tấn Phát", when: "D+30", stars: 4.5, text: "Wifi mạnh, gần quán ăn sinh viên, hòa đồng." }
    ] },
  { id: "r3", owner: "p5", posterType: "nguoi-thue",
    type: "can-ho", mode: "o-ghep", status: "approved",
    title: "Share 1 phòng ngủ riêng trong căn hộ 2PN – Hiệp Phú (có nuôi mèo)",
    area: "Hiệp Phú", school: "ĐH Sư phạm Kỹ thuật", near: "Vincom Lê Văn Việt · 500m",
    postedAgo: "6 giờ trước", postedHours: 6, coords: { x: 63, y: 58 },
    img: "assets/images/apt-2br-3.jpg",
    gallery: ["assets/images/apt-2br-3.jpg", "assets/images/apt-service-7.jpg", "assets/images/room-kitchen.jpg", "assets/images/room-bath.jpg"],
    rent: 6400000, slots: 1, cap: 2, gender: "nu", size: 56, util: 700000, deposit: 3200000,
    fees: { elec: "Giá nhà nước", water: "Giá nhà nước", wifi: "120.000đ/người", parking: "100.000đ/xe" },
    areaScores: { security: 96, floodFree: 94, quiet: 92, convenience: 96 },
    amen: ["Máy lạnh", "Thang máy", "Bảo vệ 24/7", "Máy giặt", "Bếp riêng", "Cho nuôi thú cưng", "Ban công"],
    desc: "Mình đi làm hybrid, tìm 1 bạn nữ yêu mèo & thích sạch sẽ share 1 phòng ngủ khóa riêng trong căn hộ 2PN. Dùng chung phòng khách lớn và bếp đầy đủ đồ.",
    video: true, field: true, confirm: 1, reviews: [
      { by: "Hồng Nhung", when: "D+30", stars: 5, text: "Căn hộ đẹp, điện nước tính giá nhà nước siêu tiết kiệm." }
    ] },
  { id: "r4", owner: "p7", posterType: "nguoi-thue",
    type: "phong-tro", mode: "o-ghep", status: "approved",
    title: "Tìm 1 bạn nữ ở ghép phòng full nội thất hẻm Võ Văn Ngân",
    area: "Bình Thọ", school: "ĐH Sư phạm Kỹ thuật", near: "ĐH Sư phạm Kỹ thuật · 700m",
    postedAgo: "9 giờ trước", postedHours: 9, coords: { x: 40, y: 58 },
    img: "assets/images/room-clean-4.jpg",
    gallery: ["assets/images/room-clean-4.jpg", "assets/images/room-bath.jpg", "assets/images/room-kitchen.jpg"],
    rent: 3600000, slots: 1, cap: 2, gender: "nu", size: 22, util: 400000, deposit: 1800000,
    fees: { elec: "3.500đ/kWh", water: "100.000đ/người", wifi: "40.000đ/người", parking: "Miễn phí" },
    areaScores: { security: 93, floodFree: 84, quiet: 86, convenience: 97 },
    amen: ["Máy lạnh", "WC riêng", "Wifi mạnh", "Giờ giấc tự do", "Chỗ để xe"],
    desc: "Mình học năm 3 ĐH Ngân hàng, chia tiền minh bạch hàng tháng. Phòng sạch đẹp, không chung chủ, khóa vân tay an toàn.",
    video: true, field: true, confirm: 2, reviews: [] },
  { id: "r9", owner: "p10", posterType: "nguoi-thue",
    type: "nha-nguyen-can", mode: "o-ghep", status: "approved",
    title: "Nhà phố 2 tầng sân hoa giấy – còn trống 2 phòng ngủ riêng gần KTX",
    area: "Đông Hòa (gần KTX)", school: "KTX Khu B ĐHQG", near: "KTX Khu B ĐHQG · 750m",
    postedAgo: "2 ngày trước", postedHours: 48, coords: { x: 61, y: 21 },
    img: "assets/images/house-share-9.jpg",
    gallery: ["assets/images/house-share-9.jpg", "assets/images/house-full-6.jpg", "assets/images/room-clean-4.jpg"],
    rent: 7600000, slots: 2, cap: 4, gender: "nam", size: 70, util: 800000, deposit: 1900000,
    fees: { elec: "Giá nhà nước", water: "Giá nhà nước", wifi: "60.000đ/người", parking: "Miễn phí" },
    areaScores: { security: 91, floodFree: 96, quiet: 92, convenience: 89 },
    amen: ["Ban công", "Bếp riêng", "Máy giặt", "Chỗ để xe", "Wifi mạnh", "Cho nuôi thú cưng"],
    desc: "Nhóm mình 2 bạn nam đang thuê nguyên căn nhà phố 2 tầng rất thoáng, tìm thêm 2 bạn share phòng riêng, chỉ 1,9 triệu/người.",
    video: true, field: false, confirm: 3, reviews: [] },
];

/* Dịch vụ hỗ trợ đối tác kèm ảnh thật */
const SERVICE_CATS = {
  "chuyen-nha": { label: "Chuyển nhà", icon: "🚚", img: "assets/images/sv-moving.jpg", sub: "Xe ba gác, tải nhỏ & đóng gói từ 250k" },
  "ve-sinh":    { label: "Vệ sinh",    icon: "🧽", img: "assets/images/sv-cleaning.jpg", sub: "Tổng vệ sinh trước khi dọn vào từ 150k" },
  "sua-chua":   { label: "Sửa chữa",   icon: "🔧", img: "assets/images/sv-repair.jpg", sub: "Điện nước, khóa cửa, máy lạnh từ 120k" },
  "noi-that":   { label: "Nội thất",   icon: "🛋️", img: "assets/images/sv-furniture.jpg", sub: "Combo bàn học, nệm, kệ & thuê đồ" },
};

const SERVICES_DATA = [
  { id: "sv1", cat: "chuyen-nha", name: "Chuyển Trọ Sinh Viên 247", title: "Xe ba gác & xe tải 500kg nội khu Thủ Đức",
    img: "assets/images/sv-moving.jpg", price: 250000, unit: "chuyến (bán kính 5km)", rating: 4.8, orders: 142, verified: true, sla: "Có mặt trong 45 phút",
    desc: "Hỗ trợ bốc xếp lên tầng, tặng 5 thùng carton đóng đồ miễn phí cho thành viên HOMIE Verified.", status: "active" },
  { id: "sv2", cat: "chuyen-nha", name: "MoveFast Express", title: "Gói chuyển phòng trọn gói (đóng gói + vận chuyển)",
    img: "assets/images/sv-moving.jpg", price: 490000, unit: "trọn gói phòng ≤30m²", rating: 4.6, orders: 86, verified: true, sla: "Đặt trước 3 giờ",
    desc: "2 nhân viên hỗ trợ tháo lắp bàn ghế, bọc chống sốc màn hình máy tính và đồ dễ vỡ.", status: "active" },
  { id: "sv3", cat: "ve-sinh", name: "CleanRoom Thủ Đức", title: "Tổng vệ sinh phòng trước khi dọn vào",
    img: "assets/images/sv-cleaning.jpg", price: 220000, unit: "lần (phòng 20–30m²)", rating: 4.7, orders: 118, verified: true, sla: "Hoàn thành trong 2 giờ",
    desc: "Chà sàn, khử mùi WC, lau kính cửa sổ, vệ sinh lưới lọc máy lạnh bằng dung dịch an toàn.", status: "active" },
  { id: "sv4", cat: "ve-sinh", name: "Sạch Xanh Home", title: "Vệ sinh định kỳ cuối tuần cho phòng ở ghép",
    img: "assets/images/sv-cleaning.jpg", price: 150000, unit: "buổi (2 giờ)", rating: 4.5, orders: 64, verified: true, sla: "Đặt lịch linh hoạt",
    desc: "Phù hợp nhóm ở ghép muốn tiết kiệm thời gian dọn dẹp, chia đầu người chỉ 50–75k/bạn.", status: "active" },
  { id: "sv5", cat: "noi-that", name: "Homie Decor Budget", title: "Combo nội thất sinh viên (bàn học + ghế + kệ)",
    img: "assets/images/sv-furniture.jpg", price: 1290000, unit: "combo 3 món", rating: 4.6, orders: 95, verified: true, sla: "Giao & lắp trong 24h",
    desc: "Thiết kế gọn nhẹ cho phòng trọ và căn hộ mini, bảo hành 12 tháng, hỗ trợ thu mua lại khi chuyển phòng.", status: "active" },
  { id: "sv6", cat: "noi-that", name: "Kho Nội Thất Xanh", title: "Cho thuê tủ lạnh mini & máy giặt theo học kỳ",
    img: "assets/images/room-kitchen.jpg", price: 190000, unit: "tháng", rating: 4.6, orders: 53, verified: true, sla: "Lắp đặt miễn phí",
    desc: "Không cần bỏ tiền triệu mua mới – thuê theo kỳ 6 tháng, bảo trì miễn phí trong suốt thời gian thuê.", status: "active" },
  { id: "sv7", cat: "sua-chua", name: "Thợ Điện Nước An Tâm", title: "Sửa ống nước, thay ổ cắm, lắp đèn & khóa cửa",
    img: "assets/images/sv-repair.jpg", price: 120000, unit: "lần kiểm tra & sửa cơ bản", rating: 4.7, orders: 77, verified: true, sla: "Có mặt ≤ 60 phút",
    desc: "Thợ có lý lịch xác minh, báo giá công khai trước khi thi công, không phát sinh chi phí ẩn.", status: "active" },
  { id: "sv8", cat: "sua-chua", name: "Điện Lạnh Giá Rẻ 365", title: "Vệ sinh & bơm gas máy lạnh phòng trọ",
    img: "assets/images/sv-repair.jpg", price: 160000, unit: "máy", rating: 3.3, orders: 21, verified: false, sla: "Trong ngày",
    desc: "Đối tác đang bị tự động tạm ẩn do đánh giá trung bình dưới ngưỡng 3,5★ của HOMIE.", status: "hidden" },
];

/* Cẩm nang thuê trọ & ở ghép an toàn (không nhắc tên nền tảng khác) */
const BLOG_POSTS = [
  { id: "b1", tag: "Chống lừa đảo", readTime: "4 phút đọc", date: "05/12/2026",
    img: "assets/images/room-loft-1.jpg",
    title: "5 chiêu lừa cọc phòng trọ sinh viên phổ biến & cách né tuyệt đối",
    excerpt: "Ảnh lung linh giá rẻ bất ngờ, giục chuyển khoản giữ chỗ qua kênh nhắn tin ngoài... đây là 5 dấu hiệu cảnh báo đỏ bạn cần nhớ.",
    body: [
      "1. Ảnh đẹp nhưng giá thấp bất thường 30–40%: Hãy đối chiếu ngay với bảng 'Tham khảo giá khu vực' trên HOMIE trước khi liên hệ.",
      "2. Hối thúc chuyển khoản 300k–1 triệu để 'giữ phòng' trước khi xem: Tuyệt đối KHÔNG chuyển tiền khi chưa đến tận nơi kiểm tra phòng và xác minh người cho thuê.",
      "3. Dẫn dắt rời khỏi nền tảng sang ứng dụng nhắn tin cá nhân bên ngoài: Kẻ gian thường tránh lưu vết. Chat trên HOMIE tự động ẩn SĐT và cảnh báo khi xuất hiện từ khóa cọc.",
      "4. Thu phí dẫn đi xem phòng không rõ ràng: Trên HOMIE, mọi tin từ Chủ trọ chính chủ lẫn Môi giới xác thực đều phải gắn nhãn rõ ràng và công khai phí ngay trên tin đăng.",
      "5. Hợp đồng mập mờ về hoàn trả cọc & phụ phí: Luôn chụp ảnh công tơ điện nước ngày dọn vào và ký Thỏa thuận sống chung điện tử."
    ] },
  { id: "b2", tag: "Kinh nghiệm ở ghép", readTime: "3 phút đọc", date: "02/12/2026",
    img: "assets/images/cta-living.jpg",
    title: "7 điều nhất định phải thống nhất trước khi dọn vào ở ghép cùng bạn mới",
    excerpt: "Giờ tắt đèn, lịch trực nhật, dẫn bạn bè đến chơi và cách chia tiền điện máy lạnh — nói rõ từ ngày đầu để ở vui cả năm.",
    body: [
      "1. Giờ yên lặng ban đêm: Thống nhất mốc giờ tắt đèn lớn (thường 23h), dùng đèn bàn và đeo tai nghe nếu học hoặc giải trí khuya.",
      "2. Lịch trực nhật hàng tuần: Quét lau sàn, cọ WC, đổ rác và nguyên tắc không để bát đĩa bẩn qua đêm.",
      "3. Quy tắc khách & người yêu: Báo trước ít nhất 3 tiếng, giới hạn số đêm ngủ lại khi có sự đồng ý của cả hai bên.",
      "4. Chia chi phí minh bạch: Đóng tiền nhà trước ngày 05, chụp ảnh đồng hồ điện nước cuối tháng và góp quỹ chung cho gia vị, giấy vệ sinh.",
      "5. Ký Thỏa thuận sống chung điện tử trên HOMIE: Mọi trục có độ hợp <80% sẽ được tự động đề xuất thành điều khoản rõ ràng."
    ] },
  { id: "b3", tag: "Pháp lý & Hợp đồng", readTime: "5 phút đọc", date: "28/11/2026",
    img: "assets/images/house-full-6.jpg",
    title: "Checklist 10 mục kiểm tra phòng & hợp đồng thuê nhà cho người thuê lần đầu",
    excerpt: "Từ áp lực nước vòi sen, sóng wifi, lối thoát hiểm PCCC đến điều khoản báo trước 30 ngày khi trả phòng.",
    body: [
      "• Kiểm tra áp lực nước vòi sen, xả bồn cầu, mùi cống và độ thoát nước sàn nhà vệ sinh.",
      "• Kiểm tra số lượng ổ cắm điện, độ mát máy lạnh, độ kín cửa sổ (tránh mưa tạt & ồn).",
      "• Xác minh lối thoát hiểm, bình chữa cháy, khóa cửa chính (vân tay/2 lớp) và camera nhà xe.",
      "• Hỏi rõ chủ nhà có đồng ý cho ở ghép không và kiểm tra nhãn Chủ trọ chính chủ / Môi giới xác thực trên tin.",
      "• Đọc kỹ điều kiện hoàn cọc 100%, thời gian báo trước khi chuyển đi và trách nhiệm sửa chữa hao mòn tự nhiên."
    ] },
  { id: "b4", tag: "Dọn nhà tiết kiệm", readTime: "3 phút đọc", date: "22/11/2026",
    img: "assets/images/sv-moving.jpg",
    title: "Bí kíp chuyển trọ sinh viên dưới 500k: Đóng gói gọn, không thất lạc đồ",
    excerpt: "Cách phân loại thùng carton, chọn khung giờ tránh kẹt xe khu Thủ Đức và tận dụng gói thuê nội thất theo học kỳ.",
    body: [
      "• Thanh lý hoặc cho tặng đồ cũ 1 tuần trước ngày chuyển để giảm 30% thể tích đồ đạc.",
      "• Dùng thùng carton đồng kích thước, dán nhãn theo từng góc (Bàn học / Bếp / Đồ cá nhân / Dễ vỡ).",
      "• Đặt lịch xe tải nhỏ vào khung 9h–11h hoặc 13h30–16h để tránh kẹt xe giờ cao điểm.",
      "• Dùng đối tác Chuyển Trọ ≥3,5★ trên HOMIE để biết giá trọn gói trước khi đặt và nhận 5 thùng carton miễn phí khi là Verified."
    ] },
];

/* Câu hỏi thường gặp (100% không nhắc tên đối thủ) */
const FAQS = [
  { cat: "Cho thuê & Ở ghép", q: "Mục 'Cho thuê' và mục 'Ở ghép' trên HOMIE khác nhau như thế nào?",
    a: "Mục 'Cho thuê' tổng hợp tin phòng trọ, căn hộ, nhà nguyên căn và mặt bằng do Chủ trọ chính chủ, Quản lý tòa nhà hoặc Môi giới đã xác thực đăng tải (có gắn nhãn phân biệt & công khai phí). Mục 'Ở ghép' dành riêng cho người đang thuê tìm thêm bạn share phòng và người tìm bạn cùng đi thuê, có tích hợp Chỉ số Hợp Nhà 2 chiều." },
  { cat: "Cho thuê & Ở ghép", q: "Chủ trọ và Môi giới có được đăng tin trên HOMIE không?",
    a: "Có. HOMIE cho phép Chủ trọ chính chủ, Quản lý tòa nhà và Môi giới đã xác thực danh tính đăng tin ở mục Cho thuê. Tất cả tin đều phải qua kiểm duyệt QC3, gắn nhãn nguồn đăng rõ ràng (🏠 Chính chủ / 🏢 Quản lý / 💼 Môi giới) và bắt buộc công khai mức phí dịch vụ (nếu có)." },
  { cat: "Matching lối sống", q: "Chỉ số Hợp Nhà 2 chiều được tính như thế nào?",
    a: "Dựa trên 11 câu hỏi thuộc 8 trục lối sống (giờ giấc, vệ sinh, tiếng ồn, khách khứa, bếp, tài chính, kết nối, thói quen). Điểm tính HAI CHIỀU theo những mục mỗi người đánh dấu 'Rất quan trọng (x3)' và lấy trung bình nhân, kèm cơ chế chặn điểm loại (≤35%) nếu xung đột hút thuốc hoặc thú cưng." },
  { cat: "Xác thực & bảo mật", q: "HOMIE có lưu ảnh CCCD của tôi không?",
    a: "Tuyệt đối KHÔNG. Ở Lớp 2, chuyên viên chỉ đối chiếu trực tiếp khuôn mặt với giấy tờ qua cuộc gọi video 10–15 phút, không chụp màn hình, không lưu ảnh CCCD. Hệ thống chỉ lưu kết quả Đạt/Không đạt tuân thủ Luật 91/2025 & NĐ 356/2025." },
  { cat: "Xác thực & bảo mật", q: "Vì sao tin nhắn lại tự động che số điện thoại và cảnh báo từ khóa cọc?",
    a: "Để bảo vệ người dùng khỏi việc bị dẫn sang các ứng dụng nhắn tin bên ngoài rồi lừa chuyển khoản đặt cọc trước khi xem phòng. Mọi trao đổi trong HOMIE đều có nhật ký hỗ trợ xử lý khi phát sinh sự cố." },
  { cat: "An toàn & hỗ trợ", q: "Khi gặp dấu hiệu lừa đảo hoặc mâu thuẫn sau khi dọn vào thì làm sao?",
    a: "Bấm ngay nút 🚩 Báo cáo trên tin đăng/hồ sơ hoặc gửi yêu cầu tại Trung tâm Hỗ trợ & An toàn. Ca khẩn cấp (nghi lừa cọc, đe dọa) được xử lý trong ≤2 giờ (trực 8h–22h hàng ngày) và tự động tạm ẩn tin/tài khoản bị báo cáo." },
];

const CLAUSES = {
  time:    "Sau 23h giữ yên lặng: tắt đèn chính, dùng đèn bàn/đèn ngủ riêng, đeo tai nghe khi học/chơi game. Người dậy sớm hạn chế bật đèn lớn trước 7h.",
  clean:   "Lập lịch trực nhật luân phiên theo tuần (quét lau, đổ rác, vệ sinh WC). Bát đĩa rửa trong ngày, không để qua đêm.",
  quiet:   "Gọi điện/video call dài ra ban công hoặc hành lang. Loa ngoài chỉ bật khi người kia đồng ý.",
  guest:   "Khách đến chơi báo trước tối thiểu 3 tiếng trong nhóm chat; không để khách ngủ lại quá 1 đêm/tuần nếu chưa có sự đồng ý của cả phòng.",
  kitchen: "Phân khu kệ bếp/tủ lạnh riêng. Đồ dùng chung (gia vị, nước rửa chén, giấy vệ sinh) góp quỹ 50.000đ/người/tháng.",
  money:   "Tiền nhà chuyển trước ngày 05 hằng tháng. Điện nước chia theo công tơ/ứng dụng chia tiền, chốt số cuối tháng có ảnh xác nhận.",
  social:  "Tôn trọng không gian riêng: gõ cửa/hỏi trước khi dùng đồ hoặc vào góc riêng của người kia. Họp phòng 15 phút mỗi tháng để góp ý.",
  habit:   "Không hút thuốc (kể cả thuốc lá điện tử) trong phòng. Thú cưng (nếu có) phải được cả hai đồng ý, chủ nuôi chịu trách nhiệm vệ sinh.",
};
const BASE_CLAUSES = [
  "Hai bên đã cùng xem phòng trực tiếp trước khi đặt cọc; chỉ đặt cọc sau khi xem phòng và ký hợp đồng thuê với chủ nhà.",
  "Báo trước tối thiểu 30 ngày nếu muốn chuyển đi; hỗ trợ tìm người thay thế qua HOMIE.",
  "Mâu thuẫn phát sinh sẽ trao đổi trực tiếp trước; nếu không thống nhất, yêu cầu HOMIE hòa giải (phản hồi ≤48h).",
];

/* Danh sách từ khóa nội bộ cho radar cảnh báo an toàn trong chat */
const RISK_WORDS = ["chuyển khoản", "chuyen khoan", "đặt cọc", "dat coc", "cọc trước", "coc truoc", "giữ chỗ", "giu cho", "stk", "số tài khoản", "so tai khoan", "ck trước", "momo", "zalo", "facebook", "fb", "sđt", "sdt", "số điện thoại"];

const SEED_INVITES = [
  { id: "inv1", from: "p1", to: "me", dir: "in", status: "pending", at: Date.now() - 3600 * 1000 * 4,
    msg: "Chào bạn! Mình thấy Chỉ số Hợp Nhà của tụi mình khá cao, phòng gác gỗ ở Linh Xuân đang còn 1 suất nữ nè. Bạn có muốn trao đổi thêm không?" },
  { id: "inv2", from: "p9", to: "me", dir: "in", status: "pending", at: Date.now() - 3600 * 1000 * 16,
    msg: "Hi bạn, mình cũng đang tìm phòng quanh Linh Trung ngân sách tầm 1.5–2tr. Hay tụi mình ghép đôi cùng đi xem phòng nha!" },
];

const SEED_VIEW_REQS = [
  { id: "vr1", listingId: "c1", fromName: "Nguyễn Thảo My", phone: "0903 *** 812", when: "15:00 · Ngày mai", note: "Em là SV năm 2 UEL, muốn qua xem phòng gác gỗ ạ.", status: "pending", at: Date.now() - 3600 * 1000 * 3 },
  { id: "vr2", listingId: "c5", fromName: "Trần Quốc Khánh", phone: "0981 *** 204", when: "10:00 · Cuối tuần", note: "Nhóm 4 bạn kỹ sư Khu CNC muốn xem nhà nguyên căn.", status: "confirmed", at: Date.now() - 3600 * 1000 * 12 },
];

const SEED_TICKETS = [
  { id: "HM-2601", type: "report", priority: "khan", target: "Tin đăng nghi sai giá #r99",
    user: "Thu Trang", subject: "Yêu cầu chuyển khoản giữ chỗ 500k trước khi xem phòng",
    detail: "Người đăng nhắn đòi chuyển cọc giữ chỗ mới gửi địa chỉ xem phòng.",
    status: "processing", step: 2, at: Date.now() - 3600 * 1000 * 2 },
  { id: "HM-2602", type: "support", priority: "thuong", target: "Tài khoản & Xác thực",
    user: "Minh Khoa", subject: "Đổi khung giờ phỏng vấn video Lớp 2",
    detail: "Mình có lịch thi đột xuất tối T5, nhờ HOMIE dời sang 19:30 T6 giúp mình nhé.",
    status: "open", step: 1, at: Date.now() - 3600 * 1000 * 8 },
  { id: "HM-2603", type: "support", priority: "thuong", target: "Hòa giải sau dọn vào",
    user: "Đức Anh", subject: "Hỗ trợ điều chỉnh lịch trực nhật tháng 12",
    detail: "Cả phòng muốn cập nhật lại phụ lục Thỏa thuận sống chung cho học kỳ mới.",
    status: "resolved", step: 5, at: Date.now() - 3600 * 1000 * 48 },
];

const SEED_ANNOUNCEMENT = "🎓 Mùa nhập học TP. Thủ Đức: Miễn phí đăng tin cho thuê & ở ghép · Tặng 5 thùng carton khi đặt Chuyển Trọ qua HOMIE!";

/* Ánh xạ tên phường sau sáp nhập hành chính (bật/tắt trong bộ lọc & ký gửi) */
const MERGED_WARDS = {
  "Linh Trung": "P. Linh Xuân (P. Linh Trung cũ)",
  "Linh Xuân": "P. Linh Xuân (mở rộng)",
  "Linh Chiểu": "P. Thủ Đức (P. Linh Chiểu cũ)",
  "Bình Thọ": "P. Thủ Đức (P. Bình Thọ cũ)",
  "Hiệp Phú": "P. Tăng Nhơn Phú (P. Hiệp Phú cũ)",
  "Tăng Nhơn Phú": "P. Tăng Nhơn Phú (mở rộng)",
  "Đông Hòa (gần KTX)": "P. Đông Hòa (Cụm ĐHQG)",
};

/* Từ khóa tìm kiếm nhanh trên thanh AI */
const TOP_KEYWORDS = [
  "Studio gần ĐH Quốc tế", "Phòng gác gỗ Linh Xuân", "Ở ghép nữ ≤ 2,5tr",
  "Gần ĐH Ngân hàng", "Võ Văn Ngân · SPKT", "Nhà nguyên căn Khu CNC",
  "Cho nuôi mèo", "Có ban công & máy lạnh"
];

/* Danh sách trường ĐH & điểm trung chuyển kèm tọa độ bản đồ (%) cho bộ lọc & Tìm ở giữa */
const UNI_COORDS = [
  { id: "uel",   name: "ĐH Kinh tế – Luật (UEL)",         short: "ĐH Kinh tế – Luật",   area: "Linh Xuân",          x: 30, y: 24, icon: "🎓" },
  { id: "bk",    name: "ĐH Bách Khoa TP.HCM (CS2)",       short: "ĐH Bách Khoa CS2",    area: "Linh Trung",         x: 50, y: 26, icon: "⚙️" },
  { id: "uit",   name: "ĐH Công nghệ Thông tin (UIT)",    short: "ĐH CNTT (UIT)",       area: "Linh Trung",         x: 56, y: 29, icon: "💻" },
  { id: "khtn",  name: "ĐH Khoa học Tự nhiên (CS2)",      short: "ĐH KHTN",             area: "Linh Trung",         x: 47, y: 20, icon: "🔬" },
  { id: "nv",    name: "ĐH KHXH & Nhân văn (CS2)",        short: "ĐH KHXH&NV",          area: "Linh Trung",         x: 42, y: 29, icon: "📚" },
  { id: "iu",    name: "ĐH Quốc tế (IU – ĐHQG)",          short: "ĐH Quốc tế",          area: "Linh Xuân",          x: 74, y: 28, icon: "🌐" },
  { id: "ktxb",  name: "KTX Khu B ĐHQG TP.HCM",           short: "KTX Khu B ĐHQG",      area: "Đông Hòa (gần KTX)", x: 64, y: 16, icon: "🏘️" },
  { id: "hub",   name: "ĐH Ngân hàng TP.HCM (HUB)",       short: "ĐH Ngân hàng",        area: "Linh Chiểu",         x: 24, y: 53, icon: "🏦" },
  { id: "ute",   name: "ĐH Sư phạm Kỹ thuật (HCMUTE)",    short: "ĐH Sư phạm Kỹ thuật", area: "Bình Thọ",           x: 40, y: 66, icon: "🛠️" },
  { id: "nl",    name: "ĐH Nông Lâm TP.HCM",              short: "ĐH Nông Lâm",         area: "Linh Trung",         x: 36, y: 38, icon: "🌿" },
  { id: "metro", name: "Ga Metro Thủ Đức / Vincom",       short: "Vincom Lê Văn Việt",  area: "Hiệp Phú",           x: 64, y: 63, icon: "🚇" },
  { id: "shtp",  name: "Khu Công nghệ cao TP. Thủ Đức",   short: "Khu Công nghệ cao",   area: "Tăng Nhơn Phú",      x: 82, y: 74, icon: "🏢" },
];

/* Tiện ích xung quanh (AI tóm tắt) theo khu vực – thu gọn mặc định 2 nhóm trên trang chi tiết */
const NEARBY_PLACES = {
  "Linh Xuân": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["Bách Hóa Xanh QL1K · 220m", "WinMart+ Linh Xuân · 350m", "Chợ Linh Xuân · 650m"] },
    { icon: "🎓", cat: "Trường Đại học", items: ["ĐH Kinh tế – Luật (UEL) · 550m", "ĐH Quốc tế (IU) · 1,0km", "ĐH Nông Lâm · 1,4km"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Phố ẩm thực QL1K · 180m", "Highlands & The Coffee House · 450m", "Cơm sinh viên 28k–35k · 120m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["Nhà thuốc Long Châu · 240m", "Pharmacity Linh Xuân · 390m", "BV Đa khoa Hoàn Mỹ Thủ Đức · 1,6km"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Trạm xe buýt tuyến 08, 19, 33 · 200m", "Ga Metro Suối Tiên · 2,2km"] },
    { icon: "🌳", cat: "Công viên & Thể thao", items: ["Sân cầu lông Linh Xuân · 420m", "Phòng gym sinh viên 24/7 · 310m"] },
    { icon: "🏧", cat: "Ngân hàng & ATM", items: ["Vietcombank / BIDV ATM · 380m", "TPBank LiveBank 24/7 · 500m"] },
    { icon: "🛍️", cat: "Trung tâm TM", items: ["GO! Dĩ An (Big C) · 1,8km", "Giga Mall Phạm Văn Đồng · 4,2km"] },
  ],
  "Linh Trung": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["Circle K Làng ĐH · 150m", "GS25 & Bách Hóa Xanh · 280m", "Chợ đêm Làng ĐH · 520m"] },
    { icon: "🎓", cat: "Trường Đại học", items: ["ĐH Bách Khoa CS2 · 600m", "ĐH CNTT (UIT) · 750m", "ĐH KHTN & KHXH&NV · 850m"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Khu ăn vặt Nhà văn hóa SV · 450m", "Chuỗi cafe học bài 24h · 210m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["Nhà thuốc An Khang · 290m", "Trạm Y tế P. Linh Trung · 680m"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Trạm bus tuyến 08, 10, 50, 52 · 180m", "Ga Metro ĐHQG · 1,5km"] },
    { icon: "🌳", cat: "Công viên & Thể thao", items: ["Hồ Đá & Công viên ĐHQG · 900m", "Nhà văn hóa Sinh viên · 550m"] },
  ],
  "Linh Chiểu": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["Co.opmart / WinMart+ Hoàng Diệu 2 · 180m", "Chợ Thủ Đức · 800m"] },
    { icon: "🎓", cat: "Trường Đại học", items: ["ĐH Ngân hàng (HUB) · 500m", "ĐH Sư phạm Kỹ thuật · 1,1km"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Phố cafe & ẩm thực Hoàng Diệu 2 · 100m", "Katinat / Phúc Long · 320m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["Nhà thuốc Long Châu · 150m", "BV Đa khoa Khu vực Thủ Đức · 1,3km"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Ga Metro Thủ Đức · 950m", "Trạm bus Võ Văn Ngân · 350m"] },
    { icon: "🛍️", cat: "Trung tâm TM", items: ["Vincom Plaza Thủ Đức · 650m", "Rạp CGV / Lotte Cinema · 700m"] },
  ],
  "Bình Thọ": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["WinMart Vincom Thủ Đức · 250m", "Bách Hóa Xanh Bác Ái · 300m"] },
    { icon: "🎓", cat: "Trường Đại học", items: ["ĐH Sư phạm Kỹ thuật (HCMUTE) · 600m", "ĐH Ngân hàng · 900m"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Trục ẩm thực Võ Văn Ngân – Thống Nhất · 120m", "Cafe sân vườn yên tĩnh · 200m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["Long Châu Võ Văn Ngân · 190m", "BV TP. Thủ Đức · 2,1km"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Ga Metro Bình Thái & Thủ Đức · 650m", "Trạm bus tuyến 06, 08, 56 · 150m"] },
    { icon: "🛍️", cat: "Trung tâm TM", items: ["Vincom Plaza Thủ Đức · 300m", "Nhà thiếu nhi TP. Thủ Đức · 420m"] },
  ],
  "Hiệp Phú": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["Co.opmart Xa lộ Hà Nội · 420m", "Ministop & WinMart+ · 180m"] },
    { icon: "🎓", cat: "Trường Đại học", items: ["ĐH Sư phạm Kỹ thuật · 1,2km", "HV Bưu chính Viễn thông CS2 · 650m"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Phố ăn uống Lê Văn Việt · 200m", "Starbucks / Highlands Vincom · 480m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["BV Quân dân Y Miền Đông · 550m", "Nhà thuốc Long Châu · 230m"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Ga Metro Thủ Đức · 700m", "Ngã tư Thủ Đức · 650m"] },
    { icon: "🛍️", cat: "Trung tâm TM", items: ["Vincom Plaza Lê Văn Việt · 500m"] },
  ],
  "Tăng Nhơn Phú": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["Bách Hóa Xanh Man Thiện · 260m", "Chợ Tăng Nhơn Phú · 500m"] },
    { icon: "🎓", cat: "Trường ĐH & Công việc", items: ["Khu Công nghệ cao (SHTP) · 1,1km", "ĐH GTVT phân hiệu · 1,3km", "FPT & ĐH HUTECH CS CNC · 1,5km"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Phố ẩm thực Man Thiện · 300m", "Cafe coworking yên tĩnh · 420m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["BV Lê Văn Việt · 900m", "Pharmacity · 280m"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Ga Metro Khu Công nghệ cao · 1,6km", "Trạm bus tuyến 55, 76 · 250m"] },
    { icon: "🌳", cat: "Công viên & Thể thao", items: ["Sân bóng & gym Man Thiện · 380m"] },
  ],
  "Đông Hòa (gần KTX)": [
    { icon: "🛒", cat: "Siêu thị & CHTL", items: ["Siêu thị mini KTX Khu B · 250m", "GO! Dĩ An · 1,7km"] },
    { icon: "🎓", cat: "Trường Đại học", items: ["KTX Khu B ĐHQG · 750m", "ĐH Quốc tế & ĐH CNTT · 1,2km"] },
    { icon: "🍜", cat: "Ăn uống & Cafe", items: ["Khu ẩm thực Đông Hòa · 190m", "Quán cafe sân vườn học nhóm · 300m"] },
    { icon: "🏥", cat: "Y tế & Nhà thuốc", items: ["Long Châu Đông Hòa · 340m", "BV Hoàn Mỹ Thủ Đức · 2,0km"] },
    { icon: "🚇", cat: "Giao thông & Bus", items: ["Bến xe buýt KTX Khu B · 650m", "Ga Metro Bến xe Miền Đông mới · 2,1km"] },
    { icon: "🌳", cat: "Công viên & Thể thao", items: ["Công viên cây xanh Đông Hòa · 400m"] },
  ],
};

/* Đánh giá cộng đồng công khai (#/feedback & Bento trang chủ) */
const SEED_FEEDBACKS = [
  { id: "fb1", author: "Nguyễn Minh Thư", role: "SV Năm 3 · ĐH Kinh tế – Luật", area: "Linh Xuân", date: "06/12/2026",
    stars: 5, mood: "🌟 Tuyệt vời", tag: "Đúng ảnh thực tế", roomId: "c1", img: "assets/images/room-loft-1.jpg",
    text: "Mình cực kỳ ấn tượng cách HOMIE tách rõ tin chủ trọ chính chủ với tin ở ghép. Đặt lịch xem phòng chú Hùng sáng nay, chiều dọn vào luôn — giá điện nước khớp 100% bảng công khai, không hề có phí ẩn." },
  { id: "fb2", author: "Lê Hoàng Gia Bảo", role: "Kỹ sư phần mềm · Khu CNC", area: "Linh Chiểu", date: "04/12/2026",
    stars: 5, mood: "🌟 Tuyệt vời", tag: "Tìm phòng ở giữa", roomId: "c3", img: "assets/images/apt-service-7.jpg",
    text: "Mình làm ở Khu CNC còn bạn học ở ĐH Ngân hàng. Dùng tính năng 'Tìm phòng ở giữa' chấm 2 điểm ra ngay căn 1PN ở Linh Chiểu đi làm đi học đều 10 phút, tiết kiệm cả đống thời gian chạy xe!" },
  { id: "fb3", author: "Trần Mai Anh", role: "SV Năm 2 · ĐH KHTN", area: "Linh Xuân", date: "02/12/2026",
    stars: 5, mood: "🌟 Tuyệt vời", tag: "Hợp Nhà 2 chiều", roomId: "r1", img: "assets/images/cta-living.jpg",
    text: "Nhờ Chỉ số Hợp Nhà 2 chiều (91%) và bản mô phỏng 24h nên mình ghép trúng chị Hân cùng gu sạch sẽ, ngủ đúng giờ. Ký luôn Thỏa thuận sống chung trên web nên ở hơn 2 tháng chưa từng cãi vã." },
  { id: "fb4", author: "Phạm Tấn Phát", role: "SV Năm 4 · ĐH Bách Khoa", area: "Linh Trung", date: "30/11/2026",
    stars: 5, mood: "😊 Hài lòng", tag: "Chống lừa cọc", roomId: "r2", img: "",
    text: "Hồi trước suýt mất cọc 500k vì bị giục chuyển khoản giữ chỗ. Qua HOMIE có radar cảnh báo đỏ từ khóa cọc trong chat và ẩn SĐT nên yên tâm hơn hẳn." },
  { id: "fb5", author: "Võ Hồng Nhung", role: "Designer · Hiệp Phú", area: "Hiệp Phú", date: "27/11/2026",
    stars: 5, mood: "🌟 Tuyệt vời", tag: "Cho nuôi thú cưng", roomId: "r3", img: "assets/images/apt-2br-3.jpg",
    text: "Tìm bạn ở ghép chịu mèo khó vô cùng, may mà bộ lọc & chặn điểm loại của HOMIE lọc sẵn người yêu thú cưng. Mình tìm được bạn share căn 2PN sau đúng 3 ngày!" },
  { id: "fb6", author: "Chú Hùng – Chủ trọ 18 phòng", role: "Đối tác Ký gửi chính chủ", area: "Linh Xuân", date: "25/11/2026",
    stars: 5, mood: "😊 Hài lòng", tag: "Ký gửi nhanh", roomId: "c1", img: "",
    text: "Gửi 4 phòng mới sơn sửa lên mục Ký gửi HOMIE, đội ngũ hỗ trợ quay video xác minh QC3 rất kỹ. Chỉ 6 ngày là lấp kín 100% sinh viên ngoan, đúng lịch hẹn." },
  { id: "fb7", author: "Đặng Khánh Duy", role: "SV Năm 3 · ĐH SPKT", area: "Bình Thọ", date: "21/11/2026",
    stars: 4, mood: "😊 Hài lòng", tag: "Dịch vụ chuyển trọ", roomId: "c4", img: "assets/images/sv-moving.jpg",
    text: "Đặt xe chuyển trọ + vệ sinh trước khi dọn vào ngay trên web, giá niêm yết 250k không phát sinh. Trừ nhẹ 1 sao vì hôm đó mưa nên xe tới trễ 10 phút, nhưng anh tài xế rất nhiệt tình." },
  { id: "fb8", author: "Ngô Hoàng Nam", role: "Trưởng nhóm 4 bạn · SHTP", area: "Tăng Nhơn Phú", date: "18/11/2026",
    stars: 5, mood: "🌟 Tuyệt vời", tag: "Minh bạch phí", roomId: "c5", img: "assets/images/house-full-6.jpg",
    text: "Tin môi giới trên HOMIE ghi thẳng 'Miễn phí người thuê', xem đúng nhà nguyên căn 3PN giếng trời như ảnh, ký hợp đồng trực tiếp với chủ nhà cực kỳ rõ ràng." },
];

/* Bảng vinh danh Chủ trọ & Chuyên viên hỗ trợ tiêu biểu */
const TOP_SUPPORTERS = [
  { id: "l1", name: "Chú Hùng", role: "Chủ trọ chính chủ · Linh Xuân", rating: 4.9, deals: 14, response: "≤ 15 phút", badge: "🏆 Chủ trọ 5★ Q4" },
  { id: "l2", name: "Chị Lan – An Gia House", role: "Quản lý CHDV · Linh Chiểu", rating: 4.8, deals: 22, response: "≤ 20 phút", badge: "✨ Tỷ lệ lấp đầy 98%" },
  { id: "l3", name: "Anh Tuấn – Thủ Đức Realty", role: "Môi giới xác thực · Bình Thọ", rating: 4.6, deals: 19, response: "≤ 25 phút", badge: "✓ 0đ phí người thuê" },
  { id: "s1", name: "Ngọc Vy (Host HOMIE)", role: "Chuyên viên QC3 & Video 3 bên", rating: 5.0, deals: 48, response: "≤ 10 phút", badge: "🛡️ An toàn xuất sắc" },
];

/* Dự án / Nhà trọ đã ký gửi lấp đầy tiêu biểu (#/ky-gui) */
const CONSIGN_CASES = [
  { title: "Chuỗi Studio An Gia · Linh Xuân", area: "Linh Xuân", rooms: "12 / 12 căn", fillRate: "100%", days: "7 ngày", avgRent: "5,2 tr/tháng", img: "assets/images/apt-studio-5.jpg", note: "Quay video QC3 + ghép nhóm sinh viên ĐH Quốc tế." },
  { title: "Nhà trọ gác gỗ Chú Hùng · QL1K", area: "Linh Xuân", rooms: "18 / 18 phòng", fillRate: "100%", days: "6 ngày", avgRent: "3,8 tr/tháng", img: "assets/images/room-loft-1.jpg", note: "Gắn nhãn Chính chủ, điện nước minh bạch, 0% nợ tiền phòng." },
  { title: "Nhà phố 3PN Giếng trời · Man Thiện", area: "Tăng Nhơn Phú", rooms: "Nguyên căn", fillRate: "100%", days: "4 ngày", avgRent: "9,5 tr/tháng", img: "assets/images/house-full-6.jpg", note: "Kết nối nhóm 4 kỹ sư Khu CNC ký hợp đồng 12 tháng." },
];

/* Danh sách yêu cầu ký gửi mẫu (hiển thị & xử lý trong Admin #/quan-tri) */
const SEED_CONSIGNMENTS = [
  { id: "KG-2601", ownerName: "Cô Mai Hương", phone: "0907 512 889", type: "phong-tro", count: 6, area: "Linh Trung",
    useMerged: false, address: "Hẻm 84 Đường số 6, P. Linh Trung", rent: 3600000, service: "ky-gui-full",
    note: "6 phòng mới sơn sửa xong, có máy lạnh & gác gỗ, muốn HOMIE quay video QC3.", status: "pending", at: Date.now() - 3600 * 1000 * 5 },
  { id: "KG-2602", ownerName: "Anh Minh Đức", phone: "0918 774 321", type: "can-ho", count: 2, area: "Bình Thọ",
    useMerged: true, address: "Đường Bác Ái, P. Thủ Đức (P. Bình Thọ cũ)", rent: 6200000, service: "dang-tin-qc3",
    note: "2 căn studio full nội thất gần Ga Metro, ưu tiên sinh viên/NVVP ở lâu dài.", status: "contacted", at: Date.now() - 3600 * 1000 * 28 },
];
