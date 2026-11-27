---
name: hieu-ung
description: Chọn và gắn hiệu ứng chuyển động nhấn ý từ kho motion-kit (chém đôi, xé giấy, tan biến, khung va truyện tranh, mặt đồng hồ, vòng chữ quanh đầu, tờ tiền, trang báo, lao vào chữ, con trỏ, bàn phím...) vào video dựng bằng code. Dùng khi người dùng nói "thêm hiệu ứng", "cảnh này cần nhấn", "làm hiệu ứng chém / tan biến / xé giấy...", "xem thử các hiệu ứng", "hiệu ứng nào hợp kênh này".
---

# Hiệu ứng nhấn (motion-kit)

Kho chung cho mọi dự án video: `github.com/haivx/motion-kit`. Skill này nói cách **chọn** và **gắn**. Luật riêng của từng kênh (dùng hiệu ứng nào, bao nhiêu, màu gì) nằm ở dự án của kênh đó, không nằm ở đây.

## Tìm kho

1. Dự án đã cài: `node_modules/motion-kit/` (import `motion-kit`).
2. Chưa cài: `pnpm add github:haivx/motion-kit` (repo riêng tư nên máy cần quyền đọc GitHub), rồi `pnpm approve-builds` nếu pnpm hỏi về sharp.
3. Đọc `DANH-MUC.md` trong kho: hai bộ hiệu ứng (bộ 1 nhịp nhanh khoảng 1 giây, bộ 2 khoảng 1,5–2 giây và có phụ đề từng chữ chạy suốt video), video mẫu làm gì, hàm, nhãn `hop`, hợp với lời kiểu nào.
4. Muốn thêm thư viện ngoài (Remotion, Satori, Lottie, GSAP…): đọc `docs/CONG-CU.md` trước. Đổi sang dựng bằng trình duyệt là quyết định của người dùng.

## Chọn

1. Xác định kiểu kênh: `truyen` (truyện vẽ, nhân vật PNG trong suốt), `giai-thich`, `nguoi-that` (quay người thật), `intro-ket`. Chỉ đề xuất trong `hopVoi(kieu)`. Hiệu ứng ngoài nhãn chỉ đưa ra khi người dùng hỏi.
2. Đọc luật của kênh trước (vd `luat/hinh.md`, mục "Hiệu ứng"). Hiệu ứng người dùng đã chê thì không đề xuất lại.
3. Mỗi chỗ đề xuất ghi rõ: giây, từ đang nói, hàm, lý do. Người dùng duyệt danh sách trước khi dựng.

## Ngữ pháp (đo từ video mẫu)

- Mỗi hiệu ứng 0,7–1,6 giây ở bộ 1, 1,5–2 giây ở bộ 2: bật nhanh (0,1–0,25 giây), giữ, trả về cảnh thường (`vaoGiuRa`).
- Video dọc 9:16: gọi `HU.datKhung(1080, 1920)` một lần trước khi vẽ.
- Neo vào một từ đang nói. Chữ trên hình thường chính là từ khoá.
- Cảnh gốc giữ nguyên: hiệu ứng là lớp đặt lên rồi gỡ đi.
- Video mẫu là tủ trưng bày (20 cái trong 20 giây). Video kể chuyện dùng thưa hơn nhiều; mức cụ thể do người dùng chọn cho từng kênh.

## Gắn vào mã dựng

```js
import * as HU from 'motion-kit';
const anh = await HU.napAnh(sharp, 'nhan-vat.png');          // nạp một lần
const o = HU.oChan(anh, 960, 1060, 880);                      // chân (960, 1060), cao 880
const u = (giay - batDau) / thoiLuong;                        // 0..1
const { sau, truoc } = HU.vongChu(u, 960, 300, 330, 80, 'TÂM MA · ', { chuFn }); // lop
const khung = HU.chemDoi(u, nen + nv + chu);                  // khung
```

Loại hàm: `lop` trả `{ sau, truoc }` (nen + sau + nhân vật + truoc); `thay-nv` vẽ thay nhân vật; `khung` nhận `{ nen, nv, chu }` hay chuỗi cả khung; `chu` đặt trên cùng. Truyền màu, font, hàm chữ của kênh qua tham số (`mau`, `giay`, `chuFn`, `duong`). `lanVaoChu` cần `tam` từ `await HU.tamNet(sharp, svgChu)`.

## Thử trước khi gắn

`pnpm exec motion-kit-thu --nv <png> [--nen <ảnh>] [--font <ttf>] [--hop <kiểu>] [--bo 1|2] [--doc] [--chi a,b] [--video] [--ra <thư mục>]` → tờ thử (3 khung mỗi hiệu ứng) và video 720p. Mở tờ thử và nhìn thật trước khi đưa người dùng. Hỏi "ổn chưa", chỉnh tham số tới khi người dùng nói ổn, rồi ghi tham số đã duyệt vào luật của kênh.

## Thêm hiệu ứng mới vào kho

Làm trong repo motion-kit (theo `CLAUDE.md` của kho): hàm u → SVG nhận tham số kênh, một dòng `DANH_MUC` có nhãn `hop`, một mục trong `scripts/thu.mjs`, một lời gọi trong test, một dòng `DANH-MUC.md`. `pnpm test` phải qua. Dự án dùng kho lấy bản mới bằng `pnpm update motion-kit`.
