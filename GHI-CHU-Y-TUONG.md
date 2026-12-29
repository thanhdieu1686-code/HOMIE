# HOMIE – Ghi chú ý tưởng & nhật ký thực hiện website

> Website demo cho **HOMIE – Happy Living** – Nền tảng kết nối người có nhu cầu tìm chỗ ở và tìm bạn ở ghép.
> Cách chạy: mở trực tiếp file `index.html` bằng Chrome/Edge (không cần cài đặt, không cần server).

---

## 1. Đối chiếu hiện trạng website với 10 chức năng cốt lõi của HOMIE

Sau khi rà soát toàn bộ website hiện có (`index.html`, `css/style.css`, `js/data.js`, `js/match.js`, `js/app.js`), dưới đây là đánh giá chi tiết các phần đã có, phần còn thiếu và phần còn mập mờ cần bổ sung/tái thiết kế:

| STT | Chức năng cốt lõi | Hiện trạng trước cập nhật | Các mục còn thiếu / mập mờ | Giải pháp bổ sung & hoàn thiện |
|---|---|---|---|---|
| **1** | **Tìm kiếm chỗ ở** | Chỉ có 5 tin phòng ở ghép; lọc cơ bản theo khu vực, giá, giới tính. | Thiếu 3 loại hình **Căn hộ, Nhà nguyên căn, Mặt bằng**; thiếu bộ lọc **diện tích**, **tiện nghi**, ô tìm kiếm từ khóa và nút **Lưu tin**. | Mở rộng đa dạng 4 loại hình (Phòng trọ, Căn hộ, Nhà nguyên căn, Mặt bằng) + phân biệt rõ *Ở ghép* vs *Thuê riêng*; thêm thanh tìm kiếm, lọc diện tích (m²), tiện nghi, nút ❤️ Lưu tin và đặt lại bộ lọc. |
| **2** | **Tìm bạn ở ghép (Matching)** | Đã mạnh với Chỉ số Hợp Nhà 2 chiều, radar 8 trục, mô phỏng 24h, thẻ lối sống. | Chưa có nút **Gửi lời mời kết nối** rõ ràng, thiếu lọc nhanh theo vai trò (Có phòng / Tìm phòng). | Giữ nguyên thuật toán 2 chiều + thêm luồng gửi **Lời mời kết nối** có lời nhắn mở đầu, hiển thị trạng thái kết nối trực quan. |
| **3** | **Đăng tin cho thuê** | **Chưa có.** | Hoàn toàn thiếu trang/chức năng cho chủ nhà & người có phòng trống đăng tin. | Tạo mới trang **`#/dang-tin`** theo form từng bước rõ ràng (chọn loại hình, hình thức cho thuê/ở ghép, thông số diện tích/giá/cọc, tiện nghi, cam kết QC3). Tin đăng mới xuất hiện ngay tại Khám phá, Tài khoản & Quản trị. |
| **4** | **Hồ sơ cá nhân** | Chỉ tạo được qua 11 câu trắc nghiệm, không có nơi chỉnh sửa nhanh. | Bấm vào tên người dùng trên header lại nhảy sang trang Xác thực (gây khó hiểu). | Tạo trang **`#/tai-khoan`** có tab **Hồ sơ cá nhân** cho phép cập nhật thông tin, giới thiệu bản thân, nhu cầu tìm phòng, ngân sách, khu vực và chỉnh nhanh phong cách sinh hoạt. |
| **5** | **Nhắn tin và kết nối** | Chỉ mở được chat lẻ từng người qua `#/chat/:id`. | **Thiếu Hộp thư chung** để xem tất cả cuộc trò chuyện và danh sách lời mời kết nối đã gửi/nhận. | Tạo mới trang **`#/tin-nhan`** (2 tab: *Hộp thư chat* 2 cột & *Lời mời kết nối* Chấp nhận/Từ chối), giữ tính năng chat ẩn SĐT + radar cảnh báo cọc + đặt lịch Video 3 bên + nút mở khóa Verified demo rõ ràng. |
| **6** | **Xác minh và đánh giá** | Đã có trang Xác thực 3 lớp và hiển thị review tĩnh. | **Thiếu form viết đánh giá** (chọn sao + nhận xét) và **thiếu nút báo cáo** trên trang Chi tiết phòng & Hồ sơ. | Bổ sung form **Viết đánh giá** lưu trực tiếp vào hệ thống (cập nhật điểm trung bình ngay) + nút **🚩 Báo cáo tin đăng / tài khoản** ở mọi trang chi tiết. |
| **7** | **Dịch vụ hỗ trợ** | Trang `#/dich-vu` tĩnh ("Ra mắt Năm 2"), chỉ có 4 thẻ mô tả, ẩn ở footer. | Chưa đặt được dịch vụ, chưa lọc theo 4 nhóm (Chuyển nhà, Vệ sinh, Sửa chữa, Nội thất). | Nâng cấp **`#/dich-vu`** lên thanh điều hướng chính: lọc 4 nhóm dịch vụ, xem bảng giá công khai, xếp hạng đối tác (tự ẩn `< 3,5★`), **Đặt lịch / Nhận báo giá** lưu vào lịch sử tài khoản. |
| **8** | **Quản lý tài khoản & tin đăng** | **Chưa có.** | Người dùng không quản lý được tin đã đăng, tin đã lưu, lịch sử kết nối. | Tạo trang **`#/tai-khoan`** gồm 5 tab trực quan: *Hồ sơ cá nhân*, *Tin đã đăng* (Còn phòng/Ẩn/Xóa), *Tin đã lưu ❤️*, *Lịch sử kết nối & Thỏa thuận*, *Dịch vụ đã đặt*. |
| **9** | **Hỗ trợ khách hàng** | Mới có Trung tâm an toàn (`#/an-toan`). | Thiếu **FAQ câu hỏi thường gặp**, thiếu **Biểu mẫu gửi yêu cầu hỗ trợ / phản ánh** có mã Ticket để theo dõi. | Nâng cấp thành **Trung tâm Hỗ trợ & An toàn (`#/ho-tro`, giữ alias `#/an-toan`)**: tích hợp Gửi phản ánh/Hỗ trợ tạo mã Ticket `#HM-...`, theo dõi trạng thái xử lý, FAQ mở/đóng theo chủ đề, hotline 8h–22h + đầy đủ tính năng An toàn ("Tôi đã an toàn", D+7/D+30, sự cố 5 bước). |
| **10** | **Quản trị hệ thống** | **Chưa có.** | Thiếu trang Admin để minh họa quản lý người dùng, duyệt tin, đối tác, báo cáo & hoạt động website. | Tạo mới trang **`#/quan-tri`** (HOMIE Admin Dashboard): Tổng quan KPI & biểu đồ hoạt động, Duyệt tin đăng (QC3), Quản lý người dùng (QC2/Verified/Khóa), Xử lý báo cáo & Ticket CSKH, Quản lý đối tác dịch vụ & Thông báo hệ thống. |

---

## 2. Nguyên tắc tái thiết kế UX/UI (Trực quan – Không mập mờ – Trang chủ ấn tượng)

1. **Thanh điều hướng (Header) rõ ràng, 1 cú nhấp tới mọi chức năng chính:**
   - Trái: Logo **HOMIE** (`#/`)
   - Giữa: `Khám phá` (`#/kham-pha`) · `Hợp Nhà` (`#/hop-nha`) · `Dịch vụ` (`#/dich-vu`) · `Hỗ trợ` (`#/ho-tro`) · `Xác thực` (`#/xac-thuc`) · `Quản trị` (`#/quan-tri`)
   - Phải: Nút nổi bật `+ Đăng tin` (`#/dang-tin`) · Biểu tượng hộp thư `💬` kèm số thông báo (`#/tin-nhan`) · Chip `Tài khoản` (`#/tai-khoan`).
2. **Loại bỏ hoàn toàn các trạng thái mập mờ:**
   - Bấm vào tên tài khoản luôn vào **Quản lý tài khoản (`#/tai-khoan`)**, không còn nhảy nhầm sang Xác thực.
   - Mỗi thẻ tin đăng ghi rõ **Loại hình** (Phòng trọ / Căn hộ / Nhà nguyên căn / Mặt bằng) và **Cách tính giá** (`/người/tháng` cho ở ghép hoặc `/tháng` cho thuê nguyên căn).
   - Người chưa Verified vẫn có thể **Gửi lời mời kết nối**, xem đầy đủ thông tin, lưu tin, đánh giá phòng đã xem; khi vào chat bị khóa sẽ có giải thích rõ ràng và nút xác thực nhanh 1 bước để dễ trải nghiệm.
   - Mọi thao tác (Đăng tin, Lưu tin, Kết nối, Nhắn tin, Đánh giá, Đặt dịch vụ, Gửi hỗ trợ, Duyệt Admin) đều cập nhật **thời gian thực** và lưu trong `localStorage`.
3. **Trang chủ (`#/`) ấn tượng, dẫn dắt người dùng ngay từ màn hình đầu tiên:**
   - **Hero tương tác**: Tiêu đề mạnh mẽ + **Thanh tìm kiếm nhanh tích hợp** (chọn Tìm chỗ ở / Tìm bạn ở ghép, Loại hình, Khu vực, Mức giá → lọc thẳng vào trang Khám phá) + **Thẻ đo % Hợp Nhà sống động** có nút chuyển đổi nhanh hồ sơ mẫu ngay trên trang chủ.
   - **Lối tắt 5 danh mục nổi bật**: Phòng trọ, Căn hộ, Nhà nguyên căn, Mặt bằng, Tìm bạn ở ghép.
   - **4 chỉ số cam kết** & **Hệ sinh thái 10 chức năng cốt lõi** (mỗi mục là một thẻ có thể bấm đi thẳng đến tính năng tương ứng).
   - **6 điểm khác biệt chỉ HOMIE có** (khối nền xanh đậm cao cấp).
   - **Chỗ ở nổi bật** (có nút ❤️ Lưu tin) & **Gợi ý bạn ở ghép hợp tính** & **Dịch vụ hỗ trợ dọn nhà**.
   - **Quy trình 4 bước**, **Bảng so sánh HOMIE vs Đối thủ**, và **CTA kép** ("Đo Chỉ số Hợp Nhà" + "Đăng tin miễn phí").

---

## 3. Cấu trúc trang & mã nguồn sau cập nhật

### Đường dẫn (SPA Hash Router)
| Đường dẫn | Trang |
|---|---|
| `#/` | Trang chủ ấn tượng với thanh tìm kiếm nhanh, demo % Hợp Nhà tương tác, danh mục BĐS, 10 chức năng, chỗ ở & bạn ở ghép nổi bật |
| `#/kham-pha` | Tìm kiếm chỗ ở (Phòng trọ, Căn hộ, Nhà nguyên căn, Mặt bằng) & Tìm bạn ở ghép theo khu vực, giá, diện tích, tiện nghi, % Hợp Nhà |
| `#/hop-nha` | Trắc nghiệm lối sống 11 câu (tính Chỉ số Hợp Nhà 2 chiều) |
| `#/ket-qua` | Kết quả kiểu người, Top 3 gợi ý hợp nhất, Thẻ hồ sơ lối sống (tải PNG) |
| `#/dang-tin` | **MỚI:** Đăng tin cho thuê / tìm bạn ở ghép (kèm kiểm tra tiêu chuẩn QC3) |
| `#/ho-so/:id` | Hồ sơ cá nhân người dùng, radar 8 trục, mô phỏng 24h, gửi lời mời kết nối, viết đánh giá, báo cáo |
| `#/phong/:id` | Chi tiết chỗ ở, tiện nghi, máy tính tiết kiệm, QC3, lưu tin, viết đánh giá, báo cáo tin đăng |
| `#/tin-nhan` & `#/chat/:id` | **MỚI & NÂNG CẤP:** Hộp thư 2 cột, quản lý Lời mời kết nối (Đã nhận/Đã gửi), Chat ẩn SĐT + radar cảnh báo cọc + Video 3 bên |
| `#/thoa-thuan/:id` | Thỏa thuận sống chung điện tử tự sinh từ điểm xung đột & ký điện tử |
| `#/xac-thuc` | Xác thực 3 lớp (OTP demo `123456`, phỏng vấn video, video phòng), 5 chốt QC, cam kết dữ liệu |
| `#/dich-vu` | **NÂNG CẤP:** Dịch vụ hỗ trợ (Chuyển nhà, Vệ sinh, Sửa chữa, Nội thất) có lọc, đánh giá, ẩn `<3,5★` & đặt lịch trực tiếp |
| `#/tai-khoan` | **MỚI:** Quản lý tài khoản & Hồ sơ cá nhân, Tin đã đăng, Tin đã lưu ❤️, Lịch sử kết nối & Thỏa thuận, Dịch vụ đã đặt |
| `#/ho-tro` (`#/an-toan`) | **NÂNG CẤP:** Hỗ trợ khách hàng (gửi phản ánh tạo Ticket `#HM-...`, FAQ, kênh liên hệ) + Trung tâm an toàn ("Tôi đã an toàn", D+7/D+30, sự cố 5 bước) |
| `#/bang-gia` | Bảng giá Freemium (Miễn phí / Verified 150k / Chủ trọ) & Lộ trình 3 năm |
| `#/quan-tri` | **MỚI:** Quản trị hệ thống (KPI tổng quan, duyệt tin QC3, quản lý người dùng QC2, đối tác, báo cáo & Ticket, thông báo) |

### Cấu trúc mã nguồn
```
Homie-web/
├── index.html          # Khung trang: header 1-click, footer đầy đủ, modal, toast
├── assets/logo.png     # Logo HOMIE
├── css/style.css       # Hệ thống thiết kế thống nhất (tokens, hero, cards, dashboard, inbox, responsive)
├── js/data.js          # Dữ liệu: 11 câu hỏi, 8 trục, 10 hồ sơ, 10 chỗ ở (4 loại hình), dịch vụ đối tác, FAQ, seed kết nối/ticket/admin
├── js/match.js         # Thuật toán Chỉ số Hợp Nhà 2 chiều + mô phỏng 24h sống chung
├── js/app.js           # Core state, router, Trang chủ, Khám phá, Trắc nghiệm, Hồ sơ, Chi tiết chỗ ở, Xác thực, Bảng giá
├── js/pages-extra.js   # Các trang mới & nâng cấp: Đăng tin, Hộp thư & Kết nối, Tài khoản, Dịch vụ, Hỗ trợ & An toàn, Quản trị hệ thống
└── GHI-CHU-Y-TUONG.md  # Nhật ký ý tưởng & tiến độ thực hiện
```

---

## 4. Nhật ký thực hiện cập nhật

- [x] Rà soát toàn bộ codebase hiện có (`index.html`, `style.css`, `data.js`, `match.js`, `app.js`).
- [x] Đối chiếu 10 chức năng tổng quan của HOMIE và lập bảng thiếu hụt + phương án thiết kế lại UX.
- [x] Mở rộng `js/data.js` (thêm đủ 4 loại hình BĐS: Phòng trọ, Căn hộ, Nhà nguyên căn, Mặt bằng; 12 tiện nghi; 8 đối tác thuộc 4 nhóm dịch vụ; 6 câu hỏi FAQ; dữ liệu mẫu cho lời mời kết nối, Ticket CSKH & thông báo hệ thống).
- [x] Cập nhật `index.html` & `css/style.css` cho thanh điều hướng trực quan 1-click, thanh thông báo hệ thống, trang chủ ấn tượng (Hero tìm kiếm nhanh + Demo Hợp Nhà tương tác + 5 danh mục + 10 chức năng) và giao diện responsive.
- [x] Nâng cấp `js/app.js` và viết mới `js/pages-extra.js` hoàn thiện đầy đủ 10 chức năng, liên kết dữ liệu xuyên suốt qua `localStorage` (`homie.*`).
- [x] Kiểm thử toàn bộ cú pháp, liên kết hash-route và giả lập render 36/36 màn hình & tab (0 lỗi cú pháp, 0 liên kết hỏng, 0 lỗi runtime).

---

## 5. Đợt nâng cấp 2 – Tham khảo thị trường, Bộ ảnh thật & Điểm khác biệt (07/12/2026)

### 5.1. Học hỏi tinh hoa từ các website hàng đầu Việt Nam
Dựa trên 3 ảnh mẫu tham khảo & khảo sát thị trường:

| Đối thủ tham khảo | Điểm mạnh đã chắt lọc áp dụng cho HOMIE | Điểm yếu đối thủ → HOMIE làm tốt hơn |
|---|---|---|
| **EzHouse** | • Thanh tìm kiếm nổi đè lên viền dưới Hero, có lọc **theo Trường Đại học**<br>• Dải minh họa **ghép nối `% Hợp gu`** trực quan trên Hero<br>• Chế độ chuyển **Danh sách \| Bản đồ** & sub-tab *Đã có phòng / Tìm bạn đi thuê*<br>• Niêm yết rõ phí điện, nước, wifi, gửi xe & **Lịch sử phòng vừa xem**<br>• Nút nổi **Chat với AI (MỚI)** bên phải | • Header EzHouse bị lỗi đè lên tiêu đề Hero → HOMIE căn padding thoáng, không bao giờ che chữ.<br>• % hợp gu 1 chiều → HOMIE dùng **Chỉ số Hợp Nhà 2 chiều** (trọng số x3 + chặn điểm loại ≤35% + mô phỏng 24h). |
| **Phongtro123.com** | • Bố cục 2 cột (Tin đăng chính + **Sidebar lối tắt khoảng giá, diện tích, Tin mới đăng**)<br>• Tab nhanh: *Đề xuất / Mới đăng / Có video*<br>• **Thẻ Spotlight ghép 3 ảnh (collage)** cho tin nổi bật<br>• Chuyên mục **Cẩm nang / Blog** chống lừa đảo & kinh nghiệm thuê trọ | • Lộ SĐT công khai, nhiều tin môi giới → HOMIE **xác thực 3 lớp (0 lưu ảnh CCCD)**, **chat ẩn SĐT + radar cảnh báo cọc**. |
| **MuonNha.com.vn** | • **Ảnh nền Hero toàn cảnh (full-bleed aerial)** TP.HCM & sông Sài Gòn sang trọng, đầy sức sống<br>• Thanh **dock danh mục icon nổi** ngay dưới Hero | • Thuần rao vặt BĐS, không có matching người ở cùng → HOMIE tích hợp trọn vẹn **tìm chỗ ở + ghép bạn + thỏa thuận + dịch vụ dọn nhà**. |
| **Nhà Tốt (Nhatot)** | • **Tham khảo giá khu vực (Price Index)** giúp sinh viên tránh thuê hớ<br>• **Đánh giá khu vực (Area Review)**: An ninh, Chống ngập, Yên tĩnh, Tiện ích | • Kết thúc vai trò sau khi xem tin → HOMIE đồng hành **D+7 / D+30**, nút **“Tôi đã an toàn”**, hòa giải ≤48h, khẩn ≤2h. |

### 5.2. Các tính năng mới & nâng cấp giao diện đã thực hiện
1. **Trang chủ (`#/`) toàn cảnh ấn tượng:**
   - **Hero ảnh nền toàn cảnh (`hero-bg.jpg`)** với lớp phủ gradient xanh than – xanh trời giữ độ tương phản sắc nét, không bị header đè.
   - **Cầu nối Matching tương tác (`.match-bridge-wrap`)**: bấm chuyển nhanh `Mỹ Duyên` / `Ngọc Hân` / `Quang Đạt ⚠️` ngay trên Hero để thấy cung tròn đổi màu, % 2 chiều và cảnh báo điểm loại hút thuốc (≤35%).
   - **Thanh tìm kiếm nổi đè viền Hero** (4 chế độ + từ khóa + 4 bộ lọc: Khu vực, **Trường ĐH**, Mức giá, Loại hình) & **Dock 8 danh mục icon**.
   - **Feed 2 cột chuyên nghiệp**: Thẻ **Spotlight ghép 3 ảnh**, thẻ tin có ảnh thật + bộ đếm ảnh + phí điện/nước + nút ❤️ Lưu + nút ⚖️ So sánh; **Sidebar** gồm lối tắt khoảng giá, diện tích, **Price Index khu vực**, **Tin mới đăng** & **Phòng bạn vừa xem**.
   - **Thẻ khu vực nổi bật có ảnh thật**, **khối 6 lợi thế cốt lõi trên nền ảnh sinh viên (`cta-living.jpg`)**, **4 thẻ dịch vụ có ảnh thật**, **3 bài Cẩm nang nổi bật**, **10 chức năng cốt lõi**, **Bảng so sánh 5 cột** (*Group FB vs Phongtro123/Nhà Tốt vs EzHouse vs HOMIE*) & **CTA nền ảnh toàn cảnh**.
2. **Bản đồ tương tác cụm ĐH TP. Thủ Đức (`#/kham-pha` → tab `🗺️ Bản đồ`)**: Hoạt động 100% offline không cần API key, hiển thị mốc các trường ĐH lớn (UIT, Bách Khoa, KHTN, Kinh tế – Luật, Quốc tế, SPKT, Ngân hàng, Vincom, Khu CNC), vòng bán kính 3km và ghim giá bấm xem trước thẻ phòng kèm ảnh.
3. **Gallery đa ảnh + Minh bạch chi phí + Area Review (`#/phong/:id`)**: Chuyển ảnh mũi tên `‹`/`›`, dải thumbnail bấm chọn, 4 ô chi phí (Điện, Nước, Wifi, Gửi xe), 4 thanh đánh giá khu vực (An ninh, Chống ngập, Yên tĩnh, Tiện ích).
4. **So sánh trực tiếp tối đa 3 chỗ ở (`⚖️ So sánh`)**: Bấm `⚖️` trên thẻ tin hoặc trang chi tiết → mở bảng so sánh song song ảnh, giá, đơn giá/m², điện/nước, tiền cọc, QC3, % Hợp Nhà & tiện nghi.
5. **Trợ lý AI HOMIE Concierge (Nút nổi `✨ Trợ lý AI`)**: Hiểu câu hỏi tiếng Việt (VD: *"Phòng nữ dưới 2.5 triệu"*, *"Tìm căn hộ cho nuôi mèo"*, *"Nhà nguyên căn hoặc mặt bằng"*, *"Mẹo tránh lừa cọc"*) và trả về **thẻ phòng thật có ảnh bấm xem ngay**.
6. **Cẩm nang thuê trọ & chống lừa đảo (`#/cam-nang`)**: 4 bài viết chuyên sâu có lọc theo chủ đề & hộp thoại đọc chi tiết.
7. **Chọn & tải ảnh thật khi Đăng tin (`#/dang-tin`)**: Lưới 10 ảnh mẫu thực tế + `<input type="file">` cho phép tải ảnh từ máy tính hiển thị ngay ở thẻ xem trước và tin đã đăng.

### 5.3. Kho 18 ảnh cục bộ đã bổ sung (`assets/images/`)
Tất cả ảnh được lưu trực tiếp trong `Homie-web/assets/images/` để chạy mượt mà, không gãy link kể cả khi mở offline bằng `index.html`:
- **Ảnh nền & Lifestyle (2):** `hero-bg.jpg` (toàn cảnh TP.HCM – sông Sài Gòn – Landmark 81 & mảng xanh), `cta-living.jpg` (hai bạn nữ sinh viên Việt Nam trò chuyện uống trà trong căn hộ nắng ấm).
- **Ảnh chỗ ở & Gallery (12):** `room-loft-1.jpg` (phòng trọ gác gỗ), `room-balcony-2.jpg` (phòng rộng sáng), `room-clean-4.jpg` (phòng trọ sạch đẹp có máy lạnh), `apt-2br-3.jpg` (phòng khách căn hộ 2PN), `apt-studio-5.jpg` (studio gỗ sồi mới 100%), `apt-service-7.jpg` (căn hộ dịch vụ 1PN ban công kính), `house-full-6.jpg` (nhà nguyên căn 1 trệt 1 lầu giếng trời), `house-share-9.jpg` (mặt tiền nhà phố 2 tầng hoa giấy), `shop-space-8.jpg` (mặt bằng cafe tông xanh), `shop-corner-10.jpg` (mặt bằng văn phòng), `room-kitchen.jpg` (khu bếp căn hộ), `room-bath.jpg` (nhà vệ sinh hiện đại).
- **Ảnh dịch vụ hỗ trợ (4):** `sv-moving.jpg` (chuyển nhà), `sv-cleaning.jpg` (vệ sinh), `sv-repair.jpg` (sửa chữa điện nước), `sv-furniture.jpg` (nội thất bàn học).

### 5.4. Kết quả kiểm thử đợt 2
- [x] Kiểm tra cú pháp 4 file JS (`data.js`, `match.js`, `app.js`, `pages-extra.js`): **0 lỗi**.
- [x] Kiểm tra toàn bộ **19/19 đường dẫn ảnh cục bộ** (`logo.png` + 18 ảnh trong `assets/images/`): **0 ảnh thiếu / hỏng**.
- [x] Kiểm tra 100% liên kết `#/...`: **0 liên kết hỏng**.
- [x] Giả lập render **44/44 màn hình, tab, bản đồ, modal so sánh & blog**: **0 lỗi runtime**.

---

## 6. Đợt nâng cấp 3 – Xóa tên đối thủ, Khóa khung ảnh, Phân quyền RBAC & Tách Cho thuê / Ở ghép (07/12/2026)

1. **Xóa sạch 100% tên đối thủ trên toàn bộ mã nguồn web:**
   - Gỡ bỏ hoàn toàn bảng so sánh đối thủ khỏi Trang chủ (`js/app.js`).
   - Loại bỏ toàn bộ tên các nền tảng/website khác khỏi phần mô tả, FAQ, Cẩm nang và comment mã nguồn (`0` lần xuất hiện qua kiểm tra regex tự động).
2. **Sửa triệt để lỗi ảnh tràn khung đè chữ (`css/style.css` & `js/app.js`):**
   - Khóa cứng khung `.collage-grid` bằng `grid-template-rows: 270px; height: 270px; overflow: hidden;` kèm wrapper `.cg-main` / `.cg-cell` và `position: absolute; inset: 0; object-fit: cover;` → ảnh Spotlight 3 khung không còn phình chiều cao hay đè lên chữ bên dưới.
   - Áp dụng khóa khung `position: absolute; inset: 0; object-fit: cover` cho toàn bộ `.room-photo`, `.photo-card .pc-img`, `.gal-main`, `.pp-item`; thêm giới hạn `right: 92px` cho `.vip-ribbon` và `max-width: calc(100% - 68px)` cho `.room-photo.has-match .rp-type` để badge không đè lên nút `⚖️ ❤️` hoặc vòng `% Hợp Nhà`.
3. **Thiết lập Phân quyền người dùng (RBAC Demo) tách biệt Admin với người dùng web:**
   - **Ẩn hoàn toàn menu `⚙️ Quản trị`** khỏi Header đối với Khách, Thành viên (`user`) và Chủ trọ/Môi giới (`host`).
   - **Route Guard `#/quan-tri`:** Nếu chưa đăng nhập quyền `admin` mà mở trực tiếp `#/quan-tri`, hệ thống chặn và hiện màn hình **🔒 403 – Khu vực chỉ dành cho Quản trị viên**.
   - **Modal Đăng nhập / Đăng ký** hỗ trợ nhập Email/Mật khẩu, đăng ký chọn vai trò mới, hoặc đăng nhập nhanh 1 chạm bằng 4 tài khoản Demo:
     - `user@homie.vn` / `123456` – **Minh Anh** *(Thành viên: tìm phòng, ở ghép, quiz Hợp Nhà)*
     - `chutro@homie.vn` / `123456` – **Chú Hùng** *(Chủ trọ chính chủ: đăng tin cho thuê, duyệt lịch hẹn xem phòng)*
     - `moigioi@homie.vn` / `123456` – **Anh Tuấn** *(Môi giới xác thực: đăng tin ký gửi kèm phí công khai)*
     - `admin@homie.vn` / `admin123` – **Quản trị viên** *(Hiện thanh banner cam & menu Quản trị)*
4. **Tách riêng rạch ròi mục `Cho thuê` (`#/cho-thue`) và `Ở ghép` (`#/o-ghep`):**
   - **Header tinh gọn còn 5 mục chính** cho người dùng thường: `Cho thuê · Ở ghép · Dịch vụ · Cẩm nang · Hỗ trợ` (đưa *Xác thực 3 lớp* vào trong Tài khoản & Footer).
   - **Chuyên mục Cho thuê (`#/cho-thue`):** 7 tin (6 đã duyệt + 1 chờ Admin duyệt QC3) từ **Chủ trọ chính chủ (`l1`)**, **Quản lý tòa nhà (`l2`)** và **Môi giới xác thực (`l3`)** – gắn nhãn phân biệt rõ, công khai chính sách phí, lọc theo nguồn đăng, KHÔNG gắn vòng `% Hợp Nhà` gây nhầm lẫn, có nút **📅 Đặt lịch hẹn xem phòng** gửi thẳng về bảng quản lý của Chủ trọ!
   - **Chuyên mục Ở ghép (`#/o-ghep`):** 5 phòng do người đang thuê đăng + 10 hồ sơ bạn cùng tìm phòng, gắn **Chỉ số Hợp Nhà 2 chiều (%)**, radar 8 trục, mô phỏng 24h & bản đồ giá riêng.
   - **Đăng tin 2 luồng tách biệt (`#/dang-tin`):** Chọn rõ **Đăng tin Cho thuê (`#/dang-tin/cho-thue`)** *(kiểm tra quyền Chủ trọ/Môi giới + bắt buộc khai báo phí nếu là Môi giới)* hoặc **Đăng tin Tìm người ở ghép (`#/dang-tin/o-ghep`)** *(tự chia tiền theo đầu người)*.
5. **Tinh gọn Trang chủ (`#/`):** Tách riêng **Khu vực 1: Tin Cho thuê nổi bật** và **Khu vực 2: Tìm người ở ghép hợp tính**; lược bỏ bảng so sánh đối thủ & lưới 10 chức năng dài dòng (giữ khối 6 cam kết cốt lõi trên nền ảnh thật).
6. **Kiểm thử tự động đợt 3:** **0 tên đối thủ**, **0 lỗi cú pháp**, **19/19 ảnh cục bộ hợp lệ**, **0 liên kết hỏng**, **52/52 assertion phân quyền RBAC & render trang đạt 100%**.


## 7. Đợt nâng cấp 4 – Sao lưu v3, Giao diện Editorial `Stacked Rounded Sheet` & 4 tính năng mới (09/12/2026)

1. **Tạo đầy đủ bản dự phòng v3 trước khi chỉnh sửa:**
   - **Thư mục dự phòng độc lập:** `..\Homie-web-backup-v3` (26 tệp đầy đủ ảnh & mã nguồn, có thể mở `index.html` trực tiếp để so sánh song song với v4).
   - **Git branch dự phòng:** `backup/v3-before-editorial-redesign` (commit `da63891`).
   - **Git tag dự phòng:** `v3-backup` (commit `da63891`).
2. **Thiết kế lại Trang chủ theo phong cách Editorial `Stacked Rounded Sheet` (`44px`) – giữ đúng bảng màu HOMIE (`#04172B` / `#07243F` xanh than đại dương · `#0F8BEA → #39B8FF` xanh trời · `#F4F8FC` trắng băng · `#FFC928` vàng nắng):**
   - **Header Glass Pill tự ẩn (`index.html`, `css/style.css`, `js/app.js`):** Trong suốt dạng kính mờ phủ trên Hero ở đầu trang chủ, tự ẩn khi cuộn xuống (`>140px`) và hiện lại khi cuộn lên; menu thả xuống `Cho thuê ▾` kèm lối tắt 4 loại hình & `Phòng đã xem gần đây`. Giữ nguyên phân quyền RBAC (**ẩn hoàn toàn `⚙️ Quản trị`** khỏi Khách / Thành viên / Chủ trọ).
   - **Hero 100vh tối giản:** Ảnh toàn cảnh TP. Thủ Đức + dòng eyebrow mảnh + chữ **`HOMIE`** cỡ lớn font `Montserrat 900` + thanh thống kê kính mờ ở đáy (toàn bộ số liệu đồng bộ trực tiếp từ dữ liệu thật: số tin QC3, hồ sơ ở ghép, điểm đánh giá trung bình, SLA `≤ 2h`).
   - **8 dải sheet bo góc `44px` xếp chồng xen kẽ Tối ↔ Sáng:**
     1. *Sheet Tối (`#tim-phong`):* 4 thẻ phường TP. Thủ Đức · Thanh **Tìm kiếm AI ngôn ngữ tự nhiên** + nút **`📷 Tìm bằng ảnh`** + `Top từ khóa` · Dock trắng **3 nút pill màu** (`Bộ lọc nâng cao` mở nội tuyến, `Tìm theo trường ĐH` tìm nhanh 12 trường, `Tìm theo vị trí & bán kính`) · **Carousel 3 khung ảnh cùng 1 phòng** (trái/giữa nổi/phải, viên giá trắng nổi ở mép trên, mũi tên `< 1 / N >`, bấm ảnh hai bên để đổi góc chụp, thanh chọn phòng trượt ngang bên dưới).
     2. *Sheet Sáng (`#ve-chung-toi`):* Bố cục bất đối xứng, ảnh `cta-living.jpg`, thẻ KPI tối + chồng avatar, 3 thẻ giá trị đánh số `01–03`.
     3. *Sheet Tối (`Ký gửi QC3`):* 2 KPI thực tế, ảnh căn hộ `apt-studio-5.jpg`, nút dẫn sang `#/ky-gui`.
     4. *Sheet Sáng (`Cộng đồng Ở ghép` – tách riêng Cho thuê):* Cầu nối **Matching 2 chiều tương tác** (chặn điểm loại ≤35%) + chuyển tab `Phòng tìm bạn ghép` / `Bạn tìm thuê chung`.
     5. *Sheet Tối (`Dịch vụ hỗ trợ ≥3,5★`):* 4 thẻ ảnh kính mờ (`Chuyển nhà · Vệ sinh · Sửa chữa · Nội thất`).
     6. *Sheet Sáng (`Đánh giá cộng đồng – Bento`):* Điểm TB & số lượng đồng bộ, 1 thẻ quote tối lớn + 2 thẻ đánh giá trắng, dẫn sang `#/feedback`.
     7. *Sheet Tối (`Cẩm nang thuê trọ`):* 1 bài nổi bật lớn + 3 thẻ mini ngang, mở modal đọc ngay.
     8. *Sheet Sáng (`Tư vấn miễn phí 24/7`):* Hotline `1900 6868` / email + biểu mẫu tư vấn nhanh lưu trực tiếp thành ticket vào `homie.tickets` (xem & xử lý được trong Admin `#/quan-tri`).
   - **Footer tối liền mạch** dạng sheet cuối trang, bổ sung cụm link nhanh theo phường TP. Thủ Đức & link kín `🔒 Cổng quản trị nội bộ`.
3. **4 tính năng mới nổi bật (`js/data.js`, `js/app.js`, `js/pages-extra.js`):**
   - **🎯 Tìm phòng ở giữa (2+ người) – `openMidpointModal()`:** Modal chia 2 cột (sidebar tối + bản đồ TP. Thủ Đức tương tác offline có SVG). Chế độ *1 Địa điểm* & *Ở giữa (2–4 người)* với `+ Thêm người`, tự tính tâm điểm hình học (`★`), vẽ đường nối nét đứt & vòng bán kính `1 / 2 / 3 km`, xếp hạng phòng gần tâm kèm khoảng cách xa nhất tới từng thành viên.
   - **🤝 Nút `Rủ bạn cùng thuê phòng này (Chia tiền)` trên trang chi tiết Cho thuê (`#/phong/:id`):** Tự nạp tiêu đề, khu vực, trường ĐH, ảnh, giá thuê, diện tích, bảng điện/nước/xe & tiện nghi sang biểu mẫu `#/dang-tin/o-ghep` qua `sessionStorage` (ẩn với tin ở ghép & mặt bằng).
   - **📷 Tìm phòng bằng ảnh (`Ctrl + V`) & Công tắc `Địa chỉ sau sáp nhập`:** Hỗ trợ kéo thả, chọn tệp, dán trực tiếp từ clipboard (`Ctrl + V`, dọn sạch event listener khi đóng modal), 3 ảnh mẫu thử nhanh + lọc khu vực/giá; công tắc `MERGED_WARDS` chuyển đổi tên phường cũ ↔ sau sáp nhập trên trang chủ, `#/cho-thue` và `#/ky-gui`.
   - **3 trang mới đầy đủ chức năng:**
     - `#/feedback` (**Đánh giá cộng đồng**): thanh phân bổ `5→1★`, bộ lọc sao/ảnh/chủ đề, huy hiệu cảm xúc, biểu mẫu gửi đánh giá mới lưu `localStorage`, tab *Chủ trọ & Hỗ trợ viên tiêu biểu*.
     - `#/ky-gui` (**Ký gửi phòng & nhà**): 3 dự án lấp đầy 100%, quy trình 5 bước, phiếu ký gửi nhanh có công tắc địa chỉ sau sáp nhập lưu `homie.consignments` & hiển thị ngay tab **📋 Ký gửi** trong Admin Panel `#/quan-tri`.
     - `#/phong-da-xem` (**Phòng đã xem gần đây**): xem lại & xóa lịch sử duyệt phòng.
4. **Nâng cấp trang chi tiết phòng (`#/phong/:id`):** Nút **`⬇️ Tải ảnh`** ngay trên gallery, **bảng chi phí cố định 4 cột** (`Khoản chi phí | Đơn giá | Chu kỳ tính | Ghi chú`), khối **Tiện ích xung quanh (AI tóm tắt)** thu gọn mặc định 2/8 nhóm, bản đồ vị trí mini nhúng nội tuyến.
5. **Kiểm thử tự động đợt 4 (`verify_v4.js`):**
   - **0 tên đối thủ** trên toàn bộ `index.html`, `css/style.css`, `js/*.js`.
   - **0 lỗi cú pháp** (4/4 tệp JS), **19/19 ảnh cục bộ** tồn tại & khớp chữ thường 100%.
   - **0 liên kết hash hỏng**, đủ **23/23 route** đăng ký.
   - **14/14 khung ảnh mới** khóa `overflow: hidden` + `object-fit: cover`, **0 rò rỉ listener `paste`**.
   - **58/58 assertion** render, phân quyền RBAC (403), carousel, AI query, midpoint 2–4 người, prefill ở ghép, feedback & ký gửi đạt **100%**.


## 8. Đợt nâng cấp 5 – Cửa hàng Gói dịch vụ phân vai trò, Ưu đãi SV `.edu.vn` (99k), Quiz Tầng 2 & Chiến lược phòng thủ (29/12/2026)

1. **Cửa hàng Gói dịch vụ hiển thị trực tiếp ngay trên `#/xac-thuc` & `#/bang-gia` (tự động đổi gói theo tài khoản đang đăng nhập):**
   - **Khách / Thành viên / Sinh viên (`user@homie.vn`):**
     - **Hộp đăng ký Email sinh viên (`.edu.vn`)** xác thực đuôi `.edu.vn` (hoặc đối chiếu thẻ SV) giảm trực tiếp giá gói **HOMIE Verified** từ `150.000đ` → **`99.000đ/gói`** (tiết kiệm 51k), kèm chính sách **Gia hạn khách cũ 12 tháng** (`69.000đ` SV / `99.000đ` thường), **Đóng băng bảo lưu tối đa 6 tháng**, **Ưu đãi kích cung 100–150 phòng đầu cụm 3km (`0đ–49k` đổi Live Room Tour)** và nút **📄 Bản tóm tắt xác minh gửi phụ huynh ở quê** (có nút In/PDF).
     - **3 gói B2C:** Gói Khám phá (`0đ`, chống né nền tảng), HOMIE Verified (`150k` / SV `99k` · 30 ngày · 2 phiên Host 3 bên 20–25p), Combo Tân Sinh Viên – Phụ Huynh An Tâm (`169.000đ`).
     - **Add-on mua lẻ:** Kiểm tra phòng thực địa hộ cụm 3km (`79.000đ/phòng`, báo cáo ≤ 24h, kết nối luôn từ nút `#bookField` trên trang chi tiết phòng), Phiên họp Host 3 bên bổ sung (`29.000đ/phiên` từ phiên thứ 3), Bảo chứng giữ cọc Escrow (`1%–1,5%`, tối đa `50.000đ/ca`, tích hợp cổng thanh toán NHNN cấp phép).
   - **Chủ trọ Chính chủ (`chutro@homie.vn`):** Hiển thị riêng **Gói Chủ trọ Chính chủ Xác thực** (`199.000đ/tháng` hoặc `549.000đ/quý` có toggle chuyển chu kỳ, tối đa 5 tin, nhãn xanh Chính chủ, xếp ưu tiên trên Quản lý/Môi giới) + Add-on Đẩy tin QC3 (`39k–59k/7 ngày`, yêu cầu phòng đạt QC3 & `≥ 4,0★`) + ưu đãi kích cung cụm 3km.
   - **Quản lý tòa nhà / Môi giới Xác thực (`moigioi@homie.vn`):** Hiển thị riêng **Gói Đối tác Quản lý / Môi giới Xác thực** (`299.000đ/tháng` hoặc `799.000đ/quý`, tối đa 20 tin, gợi ý trong luồng Tìm phòng chung, cam kết 0 tin ảo – 0 phí xem SV) + Add-on Đẩy tin & Banner cụm (`300k–500k/tuần`).
   - **Đối tác Dịch vụ Dọn nhà (`doitac@homie.vn` – tài khoản demo mới):** Hiển thị riêng gói **Checklist Dọn Vào Phòng Mới** (`300k–500k/tháng` từ N2, thí điểm 0đ N1; Affiliate `5%–10%` đơn nội thất hoặc `15k–30k/chuyến` chuyển trọ; ngưỡng `≥ 4,0★` khuyên dùng / `< 3,5★` tự ẩn). Vẫn bị chặn `403` khỏi `#/quan-tri`.
   - **Quản trị viên (`admin@homie.vn`):** Xem tổng hợp cả 4 phân khúc gói và theo dõi giao dịch thực tại tab mới **`💳 Đơn gói`** trong `#/quan-tri` (lưu `homie.orders`).
2. **Quiz 2 Tầng (`#/hop-nha` & `#/hop-nha/tang-2`) + Bảng đối chiếu điểm lệch Host 3 bên (`js/data.js`, `js/match.js`, `js/app.js`):**
   - **Tầng 1 (0đ):** 11 câu thói quen cơ bản + trọng số `x3` + thẻ PNG lối sống.
   - **Tầng 2 (8 tình huống sống thực tế · `SJT_QUESTIONS`):** 23h30 chạy deadline bật đèn bàn, dẫn bạn cuối tuần/ngủ qua đêm, chén bát để 2 ngày, tiền điện máy lạnh tăng +300k, lệch nhiệt độ 24°C vs 27°C, họp/học online buổi tối, chia sẻ chìa khóa an ninh, ứng tiền phòng trễ hạn. Đáp án trung tính A/B/C (không đúng/sai) + công tắc gắn cờ **`🚩 Tiêu chí bắt buộc (Deal-breaker)`**.
   - Hàm `Match.computeTier2()` & `Match.sjtStyle()` tự sinh **Phong cách ứng xử** trên `#/ket-qua`, **Bảng đối chiếu điểm lệch 8 tình huống** trên `#/ho-so/:id` và tự bơm điều khoản bù trừ vào **`#/thoa-thuan/:id`**.
3. **Hoàn thiện các mắt xích chiến lược phòng thủ:**
   - **Thứ tự ưu tiên hiển thị (`#/cho-thue`):** Tin **🏠 Chủ trọ chính chủ** luôn ưu tiên xếp trên tin **🏢 Quản lý / 💼 Môi giới**.
   - **Checklist Dọn Vào Phòng Mới theo ngữ cảnh (`#/thoa-thuan/:id`):** Tự mở khóa ngay sau khi người dùng bấm ký Thỏa thuận sống chung điện tử (chỉ hiện đối tác `≥ 4,0★` kèm mã `HOMIE-DONVAO`, tự loại bỏ `< 3,5★`).
   - **Kịch bản Host 3 bên 4 bước (20–25p)**, **4 Cam kết bảo vệ người mua (hoàn tiền 100%/70%/40%, đổi bạn 48h, bảo lưu 6 tháng)**, **Xử lý sự cố 3 cấp độ** (`#/ho-tro`), và **Lộ trình 3 năm** (`#/bang-gia`).
   - Bổ sung lối tắt **`💎 Gói dịch vụ & Xác thực`** và **`🧠 Quiz Tình huống Tầng 2`** vào menu `Tiện ích ▾` (`index.html`) và tab **`💎 Gói dịch vụ`** trong `#/tai-khoan`.
4. **Kiểm thử tự động đợt 5 (`verify_v5.js`):** **0 tên đối thủ**, **4/4 cú pháp JS hợp lệ**, **19/19 ảnh cục bộ hợp lệ**, **0 link hỏng**, **23/23 bộ test end-to-end đạt 100%**.
