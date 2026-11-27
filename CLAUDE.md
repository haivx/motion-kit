# motion-kit

Kho hiệu ứng chuyển động dùng chung cho nhiều dự án video. Trao đổi, tài liệu, chú thích trong mã: **tiếng Việt**.

## Ranh giới

- Kho chỉ chứa **kỹ thuật**: hàm vẽ, danh mục, lệnh thử, skill chọn và gắn. Không chứa luật riêng của kênh nào (mức dùng, màu, chữ cố định của một kênh). Luật đó nằm ở dự án dùng kho.
- Không có tên kênh, nhân vật hay nội dung của một kênh cụ thể trong mã. Màu, font, chữ đều là tham số có mặc định trung tính.
- Học kỹ thuật từ video mẫu; không dùng hình, người, chữ hay tên của video gốc trong đầu ra.

## Quy ước mã

- Node 22, ES module `.mjs`, không bước build. `src/` không import gì (sharp truyền vào `napAnh`).
- Mỗi hiệu ứng: hàm `(u, …, tuyChon) → SVG` hoặc `{ sau, truoc }`; u ∈ 0..1; toạ độ theo `W`, `H` của nen-tang (đọc lúc gọi, không chép ra hằng ở đầu tệp) để `datKhung` đổi được khung dọc; id SVG sinh qua `id()` để nhiều hiệu ứng cùng khung không trùng.
- Thêm hoặc đổi hiệu ứng thì sửa đủ 5 chỗ: hàm trong `src/bo-<n>.mjs` (bộ mới thì tệp mới, thêm `export *` vào `src/hieu-ung.mjs`), dòng `DANH_MUC` (có `bo`, `hop`), mục `HIEU` trong `scripts/thu.mjs`, lời gọi trong `test/hieu-ung.test.mjs`, dòng trong `DANH-MUC.md`.
- Trước khi báo xong: `pnpm test` qua, và chạy tờ thử (`node scripts/thu.mjs --nv <png> --chi <hàm>`) rồi nhìn ảnh thật.
- Đổi tham số hay dáng của hàm đã có là đổi với mọi dự án đang dùng: tăng `version` trong `package.json` và ghi vào phần "Thay đổi" của README.
