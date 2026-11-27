// motion-kit · thư viện hiệu ứng chuyển động. Mỗi hàm trả SVG (chuỗi) cho MỘT khung, theo tiến độ u ∈ [0, 1] của hiệu ứng:
// mã dựng gọi u = (giây hiện tại - lúc bắt đầu) / thời lượng hiệu ứng. Toạ độ logic W×H = 1920×1080; viewBox của <svg>
// ngoài cùng co về độ phân giải xuất (1280×720, 1920×1080...).
//
// Mã chia ba tệp: nen-tang.mjs (khung, nhịp, ảnh), bo-1.mjs và bo-2.mjs (hiệu ứng theo video mẫu). Tệp này gom lại.
//
// Bốn loại hàm (cột `loai` của DANH_MUC):
//  - lop: trả { sau, truoc } đặt quanh nhân vật: nen + sau + nhân vật + truoc.
//  - thay-nv: trả SVG vẽ thay ảnh nhân vật.
//  - khung: nhận các lớp của cảnh { nen, nv, chu } (chuỗi SVG) hay chuỗi cả khung, trả cả khung.
//  - chu: lớp chữ / giao diện đặt trên cùng.
// Nhân vật là ảnh nền trong suốt: kênh alpha thay cho bước tách người. Với video quay người thật, tách người từng khung
// thành PNG trong suốt trước (chưa có trong kho) rồi dùng như ảnh nhân vật.
//
// Ảnh nhân vật nạp một lần bằng napAnh() (truyền sharp vào). Các hàm còn lại không phụ thuộc gì, chỉ ghép chuỗi.

export * from './nen-tang.mjs';
export * from './bo-1.mjs';
export * from './bo-2.mjs';

/**
 * Danh mục. bo: bộ học từ video nào (1: "20 Claude Effects in 20 Secs", 2: "20 Video Effects Created by Claude");
 * so: số thứ tự trong video mẫu (0 = không đánh số); goc: tên gốc;
 * ham: tên hàm; loai: lop | thay-nv | khung | chu; hop: kiểu kênh hợp (truyen = kể truyện bằng hình vẽ, giai-thich =
 * kênh giải thích/kiến thức, nguoi-that = có người thật quay, intro-ket = mở/kết video); can: thứ hàm cần.
 */
const BO_1 = [
  { bo: 1, so: 1, goc: 'Live cursor', ham: 'conTro', loai: 'lop', hop: ['giai-thich', 'nguoi-that', 'intro-ket'], can: 'ô nhân vật' },
  { bo: 1, so: 2, goc: 'Clone row', ham: 'nhanBan', loai: 'lop', hop: ['truyen', 'nguoi-that'], can: 'ảnh trong suốt' },
  { bo: 1, so: 3, goc: 'Day dial', ham: 'matDongHo', loai: 'lop', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: '' },
  { bo: 1, so: 4, goc: 'Predict keys', ham: 'goChu', loai: 'chu', hop: ['giai-thich', 'nguoi-that'], can: '' },
  { bo: 1, so: 5, goc: 'Orbit ring', ham: 'vongChu', loai: 'lop', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt' },
  { bo: 1, so: 6, goc: 'Code body', ham: 'thanChu', loai: 'thay-nv', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt (điểm ảnh)' },
  { bo: 1, so: 7, goc: 'Post wall', ham: 'tuongO', loai: 'lop', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'ảnh nhỏ cho ô (tuỳ chọn)' },
  { bo: 1, so: 8, goc: 'Letter dive', ham: 'lanVaoChu', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'tamNet()' },
  { bo: 1, so: 0, goc: 'Comment drop', ham: 'nhanBat', loai: 'chu', hop: ['intro-ket', 'giai-thich', 'nguoi-that'], can: '' },
  { bo: 1, so: 9, goc: 'Layer explode', ham: 'noTang', loai: 'khung', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'lớp nen/nv/chu' },
  { bo: 1, so: 10, goc: 'Sketch words', ham: 'chuPhac', loai: 'chu', hop: ['truyen', 'giai-thich'], can: 'đường nét chữ (opentype)' },
  { bo: 1, so: 11, goc: 'Blade slice', ham: 'chemDoi', loai: 'khung', hop: ['truyen', 'nguoi-that'], can: '' },
  { bo: 1, so: 12, goc: 'Head stack', ham: 'chongThe', loai: 'lop', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: '' },
  { bo: 1, so: 13, goc: 'Rack focus', ham: 'lechNet', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'lớp nen/nv' },
  { bo: 1, so: 14, goc: 'Banknote', ham: 'tienGiay', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt' },
  { bo: 1, so: 15, goc: 'Voice note', ham: 'nhanBat', loai: 'chu', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: '' },
  { bo: 1, so: 16, goc: 'Impact frame', ham: 'khungVa', loai: 'thay-nv', hop: ['truyen', 'nguoi-that'], can: 'ảnh trong suốt' },
  { bo: 1, so: 17, goc: 'Dolly zoom', ham: 'dollyZoom', loai: 'khung', hop: ['truyen', 'nguoi-that'], can: 'lớp nen/nv' },
  { bo: 1, so: 18, goc: 'Press front', ham: 'baoChi', loai: 'khung', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'ảnh trong suốt (điểm ảnh)' },
  { bo: 1, so: 19, goc: 'Paper tear', ham: 'xeGiay', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'hai khung' },
  { bo: 1, so: 20, goc: 'Blow away', ham: 'tanBien', loai: 'thay-nv', hop: ['truyen', 'nguoi-that'], can: 'ảnh trong suốt (điểm ảnh)' },
];
const BO_2 = [
  { so: 1, goc: 'Orbit', ham: 'vongVat', loai: 'lop', hop: ['giai-thich', 'nguoi-that', 'intro-ket'], can: 'biểu tượng SVG (có sẵn BIEU_TUONG)' },
  { so: 2, goc: 'Chat Takeover', ham: 'khungUngDung', loai: 'khung', hop: ['giai-thich', 'nguoi-that'], can: "kieu: 'chat'" },
  { so: 3, goc: 'Frame Escape', ham: 'khungThoat', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'lớp nen/nv (nv trong suốt)' },
  { so: 4, goc: 'Snap Zoom', ham: 'zoomGiat', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: '' },
  { so: 5, goc: 'Checklist Pop', ham: 'danhSachTick', loai: 'chu', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: '' },
  { so: 6, goc: 'Headline Storm', ham: 'baoTin', loai: 'lop', hop: ['giai-thich', 'nguoi-that'], can: '' },
  { so: 7, goc: 'Zoom Portal', ham: 'congTron', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'hai khung' },
  { so: 8, goc: 'Growth Curve', ham: 'duongTang', loai: 'lop', hop: ['giai-thich', 'nguoi-that'], can: '' },
  { so: 9, goc: 'Studio Reveal', ham: 'phongThu', loai: 'lop', hop: ['nguoi-that', 'intro-ket'], can: '' },
  { so: 10, goc: 'B-roll Overlay', ham: 'khungUngDung', loai: 'khung', hop: ['giai-thich', 'nguoi-that'], can: "kieu: 'dung-phim'" },
  { so: 11, goc: 'Paper Cutout', ham: 'danNhan', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt' },
  { so: 12, goc: 'Dolly Zoom', ham: 'dollyZoom', loai: 'khung', hop: ['truyen', 'nguoi-that'], can: 'lớp nen/nv (trùng bộ 1)' },
  { so: 13, goc: 'Magazine Cover', ham: 'biaBao', loai: 'khung', hop: ['giai-thich', 'nguoi-that', 'intro-ket'], can: 'lớp nen/nv' },
  { so: 14, goc: 'Liquid Glass', ham: 'kinhLong', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: '' },
  { so: 15, goc: 'Zoom Through Cut', ham: 'zoomXuyen', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'hai khung' },
  { so: 16, goc: 'Green Screen', ham: 'nenXanh', loai: 'khung', hop: ['nguoi-that', 'truyen'], can: 'lớp nen/nv, nền mới' },
  { so: 17, goc: 'Frame Break', ham: 'voKinh', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'hai khung' },
  { so: 18, goc: 'Digital Zoom', ham: 'zoomSo', loai: 'khung', hop: ['giai-thich', 'nguoi-that'], can: '' },
  { so: 19, goc: 'Phone Mockup', ham: 'khungUngDung', loai: 'khung', hop: ['giai-thich', 'nguoi-that'], can: "kieu: 'dien-thoai'" },
  { so: 20, goc: 'Checklist', ham: 'danhSachTick', loai: 'chu', hop: ['giai-thich', 'nguoi-that', 'intro-ket'], can: 'dem, cot: 2' },
  { so: 0, goc: 'Phụ đề từng chữ (suốt video)', ham: 'phuDeTu', loai: 'chu', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'mốc từng chữ' },
  { so: 0, goc: 'Nhãn tên hiệu ứng (suốt video)', ham: 'nhanTen', loai: 'chu', hop: ['giai-thich', 'nguoi-that'], can: '' },
].map((d) => ({ bo: 2, ...d }));
export const DANH_MUC = [...BO_1, ...BO_2];
/** Các hiệu ứng hợp một kiểu kênh. */
export const hopVoi = (kieu) => DANH_MUC.filter((d) => d.hop.includes(kieu));
