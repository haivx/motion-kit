# Danh mục hiệu ứng

Nguồn: video TikTok "20 Claude Effects in 20 Secs" (Skill Stack Store, 15/11/2026; nội dung gốc của Justyn Berkovits). Số thứ tự lấy từ bảng ở góc phải video, giây tính theo bản quay màn hình 28 giây. Kho chỉ học **kỹ thuật**: không dùng hình, người hay chữ của video gốc.

Cột **Hợp** là nhãn kiểu kênh, giống trường `hop` trong `DANH_MUC` (`src/hieu-ung.mjs`):

- `truyen`: kể truyện bằng hình vẽ, nhân vật là ảnh nền trong suốt (vd faceless-studio).
- `giai-thich`: kênh giải thích, kiến thức, sơ đồ.
- `nguoi-that`: có người thật quay. Cần tách người từng khung thành PNG trong suốt trước (kho chưa có bước này).
- `intro-ket`: dùng ở mở hoặc kết video.

Lọc nhanh: `HU.hopVoi('truyen')`, hoặc chạy tờ thử với `--hop truyen`.

| # | Tên gốc | Video mẫu làm gì (giây) | Hàm | Loại | Hợp | Hợp với lời |
|---|---|---|---|---|---|---|
| 01 | Live cursor | Con trỏ có nhãn bay vào, kéo khung chọn 8 núm quanh người, hiện số đo W×H (0,0–1,0; 26,0–27,0) | `conTro` | lop | giai-thich, nguoi-that, intro-ket | Mở video kiểu "mổ xẻ"; màn kết |
| 02 | Clone row | Bản sao người toả hai bên, nhỏ và tối dần, cùng nói (1,25–2,25) | `nhanBan` | lop | truyen, nguoi-that | "Ai cũng có thể là hắn", nhiều mặt của một người, đám đông |
| 03 | Day dial | Mặt đồng hồ in quanh đầu, quạt quét hiện dần, một chữ lặp theo vòng (2,5–3,25) | `matDongHo` | lop | truyen, giai-thich, nguoi-that | Thời gian trôi: "mười năm sau", hạn chót |
| 04 | Predict keys | Thanh gõ chữ và bàn phím trồi lên, chữ gõ dần, ba ô gợi ý (3,5–4,5) | `goChu` | chu | giai-thich, nguoi-that | Câu người xem hay gõ, tra cứu. Lạc chỗ trong truyện cổ |
| 05 | Orbit ring | Chữ chạy vòng elip quanh đầu, nửa sau khuất sau đầu (4,75–5,5) | `vongChu` | lop | truyen, giai-thich, nguoi-that | Một ý ám ảnh: "tâm ma", "báo thù", tên người thương |
| 06 | Code body | Thân người dệt bằng chữ, màu lấy từ ảnh, rồi trả về ảnh thật (5,75–6,5) | `thanChu` | thay-nv | truyen, giai-thich, nguoi-that | Nhân vật "làm bằng" kinh văn, mã, lời nguyền |
| 07 | Post wall | Tường ô bài đăng lật hiện sau lưng người (6,75–7,5) | `tuongO` | lop | giai-thich, nguoi-that, truyen | "Thiên hạ đồn đại", mạng xã hội; truyền ảnh nhỏ làm ô |
| 08 | Letter dive | Giấy phủ khung, người lộ qua lòng chữ "dive.", máy lao vào một nét tới khi nét phủ khung (7,75–8,5) | `lanVaoChu` | khung | truyen, giai-thich, nguoi-that | Nhấn từ khoá và chuyển cảnh cùng lúc. Cần `tamNet()` |
| • | Comment drop | Thẻ "Comment EDIT / to get access to these" bật lên dưới khung (9,75–12,5) | `nhanBat` | chu | intro-ket, giai-thich, nguoi-that | Kêu gọi bình luận |
| 09 | Layer explode | Khung tách thành các tấm kính theo chiều sâu, xoay nghiêng rồi ghép lại (12,75–13,75) | `noTang` | khung | giai-thich, nguoi-that, truyen | "Bóc từng lớp" một vấn đề, hậu trường |
| 10 | Sketch words | Nền ngả giấy trắng, chữ vẽ nét chì rồi tô (14,0–14,75) | `chuPhac` | chu | truyen, giai-thich | Từ khoá của video, tên chiêu. Cần đường nét chữ |
| 11 | Blade slice | Vệt trắng mảnh chém chéo, hai nửa trượt lệch rồi khép (15,25–15,75) | `chemDoi` | khung | truyen, nguoi-that | Nhát kiếm, một lời phán chia đôi |
| 12 | Head stack | Thẻ chữ bay tới chồng quanh đầu (16,25–17,0) | `chongThe` | lop | truyen, giai-thich, nguoi-that | Danh hiệu, tội danh, nhãn dán lên một người |
| 13 | Rack focus | Chuyển nét giữa nền và người (17,25–18,0) | `lechNet` | khung | truyen, giai-thich, nguoi-that | Dẫn mắt sang thứ cần nhìn |
| 14 | Banknote | Người khắc kiểu tiền giấy trong khung bầu dục, hoa văn, số đếm lên (18,25–19,25) | `tienGiay` | khung | truyen, giai-thich, nguoi-that | Tiền, giá trị, lòng tham. Tờ tiền tự vẽ, không chép tiền thật |
| 15 | Voice note | Thẻ "Voice note" bật lên đầu khung (19,5–20,0) | `nhanBat` | chu | giai-thich, nguoi-that, truyen | Tên người nói, nguồn trích |
| 16 | Impact frame | Khung manga đen trắng, tia tốc độ, chữ to dưới đáy (20,25–20,75) | `khungVa` | thay-nv | truyen, nguoi-that | Va chạm, sự thật lộ ra. Giữ 0,4–0,7 giây |
| 17 | Dolly zoom | Nền phóng ra quanh người đứng yên (21,75–22,25) | `dollyZoom` | khung | truyen, nguoi-that | Choáng, nhận ra điều gì |
| 18 | Press front | Trang nhất báo cũ: tiêu đề, ảnh in chấm, cột chữ (22,5–23,75) | `baoChi` | khung | giai-thich, nguoi-that, truyen | Sự kiện "lên báo". Trang dựng là minh hoạ: không mang tên báo thật; truyện cổ thì làm cáo thị |
| 19 | Paper tear | Trang xé dọc răng cưa, hai nửa xoay ra, cảnh sau lộ ra (24,0–24,25) | `xeGiay` | khung | truyen, giai-thich, nguoi-that | Sang phần mới, đổi thời, hồi tưởng |
| 20 | Blow away | Người tan thành hạt bay theo gió, để lại cảnh trống (24,5–25,5) | `tanBien` | thay-nv | truyen, nguoi-that | Chết, biến mất, "như chưa từng có" |

## Ghi chú kỹ thuật

- Video gốc quay người thật nên phải tách người. Ảnh nền trong suốt làm việc đó qua kênh alpha: `nhanBan`, `vongChu` (nửa sau vẽ trước nhân vật), `tanBien`/`thanChu`/`baoChi` (đọc điểm ảnh), `tienGiay`/`khungVa` (bộ lọc SVG trên ảnh).
- `chuPhac` cần đường nét chữ (`duong`): `font.getPath(chu, x, y, co).toPathData()` của opentype.js. Không có thì chữ chỉ mờ dần vào.
- `tienGiay`, `khungVa` dùng `feComponentTransfer` của librsvg (trong sharp): không cần thêm gói.
- `thanChu`, `tanBien`, `baoChi` tạo vài nghìn phần tử mỗi khung, nên dựng chậm nhất. Tăng cỡ ô (`co`, `o`) để nhanh hơn.
