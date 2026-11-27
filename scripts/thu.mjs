#!/usr/bin/env node
// Tờ thử và video thử cho thư viện hiệu ứng, dựng bằng ảnh nhân vật và nền của bạn.
// Chạy (trong motion-kit, hoặc qua npx/pnpm exec ở dự án có cài motion-kit):
//   motion-kit-thu --nv nhan-vat.png [--nen nen.jpg] [--font font.ttf] [--ra thu-muc] [--chi tanBien,chemDoi] [--hop truyen] [--video]
//   --nv     ảnh nhân vật PNG nền trong suốt (bắt buộc)
//   --nen    ảnh nền (tuỳ chọn; không có thì giấy ngà)
//   --font   font .ttf cho chữ vẽ thành nét (chuPhac, lanVaoChu, vongChu); không có thì dùng <text>
//   --ra     thư mục ghi kết quả (mặc định ./motion-kit-thu): hieu-ung-thu-{1,2,3}.jpg, hieu-ung-thu.mp4
//   --chi    chỉ vài hàm; --hop chỉ các hiệu ứng hợp một kiểu kênh (truyen, giai-thich, nguoi-that, intro-ket)
//   --bo     chỉ một bộ (1 hoặc 2); --doc khung dọc 9:16 (1080×1920)
//   --video  thêm video 720p các hiệu ứng nối nhau (cần ffmpeg)
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import opentype from 'opentype.js';
import * as HU from '../src/hieu-ung.mjs';

const DOC = process.argv.includes('--doc');
if (DOC) HU.datKhung(1080, 1920);
const { W, H } = HU;
const arg = (t) => { const i = process.argv.indexOf(t); return i > 0 ? process.argv[i + 1] : undefined; };
const tepNv = arg('--nv');
if (!tepNv || !existsSync(tepNv)) { console.error('Thiếu --nv <ảnh nhân vật .png nền trong suốt>'); process.exit(1); }
const tepNen = arg('--nen');
const bh = path.resolve(arg('--ra') ?? 'motion-kit-thu');
const tepFont = arg('--font');

const anh = await HU.napAnh(sharp, tepNv);
const nenUri = tepNen ? `data:image/jpeg;base64,${(await sharp(tepNen).resize(W, H, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer()).toString('base64')}` : null;
const nenSvg = nenUri ? `<image href="${nenUri}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="${W}" height="${H}" fill="#ece2c8"/>`;
const nen2 = `<rect width="${W}" height="${H}" fill="#14110e"/>` + (nenUri ? `<image href="${nenUri}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" opacity=".25" transform="translate(${W},0) scale(-1,1)"/>` : '');

// font của kênh (nếu có) cho chữ vẽ thành nét; không có thì dùng <text>
const font = tepFont ? opentype.loadSync(tepFont) : null;
const duongChu = (s, x, y, co) => { if (!font) return null; const w = font.getAdvanceWidth(s, co); return font.getPath(s, x - w / 2, y, co).toPathData(1); };
const chuFn = font ? (s, x, y, co, { mau = '#2a211c', mo = 1 } = {}) => `<path d="${duongChu(s, x, y, co)}" fill="${mau}" opacity="${mo}"/>` : HU.chuMacDinh;

const o = DOC ? HU.oChan(anh, W * 0.5, H - 20, H * 0.62) : HU.oChan(anh, W * 0.5, H - 20, H * 0.82);
const dauX = o.x + o.w / 2, dauY = o.y + o.h * 0.18;
const nv = HU.veAnh(anh, o);
const lop = { nen: nenSvg, nv, chu: '' };
const khung = nenSvg + nv;
const chuLan = chuFn('ma.', W / 2, 760, 640, { mau: '#000' });
const tamLan = await HU.tamNet(sharp, chuLan);
const ghep = (r) => (typeof r === 'string' ? r : nenSvg + r.sau + nv + r.truoc);

// mỗi hiệu ứng: thời lượng (giây) như video mẫu và cách vẽ một khung ở tiến độ u
const HIEU = {
  conTro: [1.6, (u) => ghep(HU.conTro(u, o))],
  nhanBan: [1.4, (u) => ghep(HU.nhanBan(u, anh, o))],
  matDongHo: [1.4, (u) => ghep(HU.matDongHo(u, dauX, dauY + 60, 420, { chu: 'năm' }))],
  goChu: [1.2, (u) => khung + HU.goChu(u, 'Thiên địa bất nhân', { goiY: ['bất nhân', 'vô tình', 'là gì'] })],
  vongChu: [1.4, (u) => ghep(HU.vongChu(u, dauX, dauY - 30, 330, 80, 'TÂM MA · TÂM MA · ', { co: 78, chuFn }))],
  thanChu: [1.4, (u) => nen2 + HU.thanChu(u, anh, o, { co: 22 })],
  tuongO: [1.2, (u) => ghep(HU.tuongO(u, { y: 40, h: 420 }))],
  lanVaoChu: [1.2, (u) => HU.lanVaoChu(u, lop, 'ma.', { co: 640, y: 760, chuFn, tam: tamLan })],
  nhanBat: [1.6, (u) => khung + HU.nhanBat(u, W / 2, H - 190, 'Bình luận "TÂM"', { dong2: 'để nhận bản đọc đầy đủ' })],
  noTang: [1.4, (u) => HU.noTang(u, { nen: nenSvg, nv, chu: chuFn('Nhân vật', W * 0.25, 200, 130, { mau: '#fffaf0' }) })],
  chuPhac: [1.4, (u) => khung + HU.chuPhac(u, W / 2, 330, 'chữ', { duong: duongChu('Nhẫn', W / 2, 330, 300) })],
  chemDoi: [1.0, (u) => HU.chemDoi(u, khung)],
  chongThe: [1.2, (u) => ghep(HU.chongThe(u, dauX, dauY - 30, ['Chưởng môn', 'Ma đầu', 'Sư phụ', 'Kẻ phản bội'], { chuFn }))],
  lechNet: [1.0, (u) => HU.lechNet(u, lop)],
  tienGiay: [1.2, (u) => HU.tienGiay(u, anh, { so: 800000000 })],
  khungVa: [0.7, (u) => HU.khungVa(u, anh, o, { chu: 'TRẢM!' })],
  dollyZoom: [1.0, (u) => HU.dollyZoom(u, lop)],
  baoChi: [1.4, (u) => HU.baoChi(u, anh, { trai: ['Tin sáng nay', 'một chuyện tưởng', 'nhỏ đã thành', 'chuyện của', 'cả thành.'], phai: ['Người trong cuộc', 'nói gì?', 'Câu trả lời', 'nằm ở trang', 'cuối cùng.'] })],
  xeGiay: [1.0, (u) => HU.xeGiay(u, khung, nen2)],
  tanBien: [1.6, (u) => nenSvg + HU.tanBien(u, anh, o)],
  // ---- bộ 2 ----
  vongVat: [1.8, (u) => ghep(HU.vongVat(u, dauX, dauY, o.w * 0.75, o.h * 0.1)), [2, 1]],
  'khungUngDung.chat': [2.0, (u) => HU.khungUngDung(u, khung, { kieu: 'chat' }), [2, 2]],
  khungThoat: [1.8, (u) => HU.khungThoat(u, lop, { catTren: (o.y + o.h * 0.3) / H }), [2, 3]],
  zoomGiat: [1.2, (u) => HU.zoomGiat(u, khung, { tam: [dauX, dauY + o.h * 0.1] }), [2, 4]],
  danhSachTick: [1.8, (u) => khung + HU.danhSachTick(u, W * 0.62, H * 0.3, ['Cắt', 'Phụ đề', 'Hiệu ứng']), [2, 5]],
  baoTin: [2.0, (u) => ghep(HU.baoTin(u, ['CẢ VÕ LÂM CHẤN ĐỘNG', 'SỰ THẬT ĐÃ LỘ', 'AI LÀ KẺ PHẢN BỘI', 'TIN NÓNG']), ), [2, 6]],
  congTron: [2.2, (u) => HU.congTron(u, khung, nen2 + nv), [2, 7]],
  duongTang: [2.0, (u) => ghep(HU.duongTang(u)), [2, 8]],
  phongThu: [1.8, (u) => ghep(HU.phongThu(u)), [2, 9]],
  'khungUngDung.dungPhim': [2.0, (u) => HU.khungUngDung(u, khung, { kieu: 'dung-phim' }), [2, 10]],
  danNhan: [1.6, (u) => HU.danNhan(u, anh, o), [2, 11]],
  biaBao: [1.8, (u) => HU.biaBao(u, lop, { ten: 'GIANG HỒ', dong: ['Người của năm', 'Chuyện chưa kể'] }), [2, 13]],
  kinhLong: [1.6, (u) => HU.kinhLong(u, khung), [2, 14]],
  zoomXuyen: [1.4, (u) => HU.zoomXuyen(u, khung, nen2 + nv), [2, 15]],
  nenXanh: [1.8, (u) => HU.nenXanh(u, lop, nen2), [2, 16]],
  voKinh: [1.6, (u) => HU.voKinh(u, khung, nen2 + nv), [2, 17]],
  zoomSo: [1.8, (u) => HU.zoomSo(u, khung, { tam: [dauX, dauY + o.h * 0.05] }), [2, 18]],
  'khungUngDung.dienThoai': [1.8, (u) => HU.khungUngDung(u, khung, { kieu: 'dien-thoai' }), [2, 19]],
  'danhSachTick.tong': [2.0, (u) => `<rect width="${W}" height="${H}" fill="#0b0d14"/>` + HU.danhSachTick(u, W * 0.08, H * 0.32, ['Vòng vật', 'Khung thoát', 'Zoom giật', 'Tít báo', 'Cổng tròn', 'Biểu đồ', 'Phòng thu', 'Nhãn dán', 'Kính lỏng', 'Vỡ kính'], { dem: 20, cot: 2, co: 34 }), [2, 20]],
  phuDeTu: [2.0, (u) => { const ds = 'Những câu chuyện bạn đã biết'.split(' ').map((c, i) => ({ chu: c, tu: i * 0.33, den: (i + 1) * 0.33 })); return khung + HU.phuDeTu(u * 2, ds, { nhan: ['biết'] }); }, [2, 0, 'phuDeTu']],
  nhanTen: [1.2, (u) => khung + HU.nhanTen(u, 7, 'Zoom Portal', 20), [2, 0, 'nhanTen']],
};
const chi = arg('--chi')?.split(','), hop = arg('--hop'), bo = arg('--bo') ? Number(arg('--bo')) : null;
// mục trong danh mục ứng với một khoá của HIEU: [bộ, số] ghi kèm (bộ 2), không ghi là bộ 1 tìm theo tên hàm
const mucCua = (k) => { const m = HIEU[k][2]; return m ? HU.DANH_MUC.find((d) => d.bo === m[0] && d.so === m[1] && (!m[2] || d.ham === m[2])) : HU.DANH_MUC.find((d) => d.bo === 1 && d.ham === k); };
const ten = Object.keys(HIEU).filter((k) => { const d = mucCua(k); return (!chi || chi.includes(k) || chi.includes(k.split('.')[0])) && (!hop || d?.hop.includes(hop)) && (!bo || d?.bo === bo); });
if (!ten.length) { console.error('Không có hiệu ứng nào khớp --chi / --hop'); process.exit(1); }
const svg = (noi, w, h) => Buffer.from(`<svg width="${w}" height="${h}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${noi}</svg>`);
const nhanTen = (k) => { const d = mucCua(k); return d ? `${d.bo === 2 ? 'B' : ''}${d.so ? String(d.so).padStart(2, '0') : '•'} ${d.goc} → ${k.split('.')[0]}` : k; };

// ---------- tờ thử: mỗi hiệu ứng một hàng, 3 khung ở u = 0,3 · 0,55 · 0,8 ----------
const CW = DOC ? 270 : 480, CH = DOC ? 480 : 270, MOC = [0.3, 0.55, 0.8], MOI_TO = 7;
mkdirSync(bh, { recursive: true });
for (let t = 0; t * MOI_TO < ten.length; t += 1) {
  const phan = ten.slice(t * MOI_TO, (t + 1) * MOI_TO), o2 = [];
  for (const [i, k] of phan.entries()) {
    o2.push({ input: Buffer.from(`<svg width="${CW * 3}" height="34" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#222"/><text x="10" y="24" font-size="20" font-family="sans-serif" fill="#ffd866">${nhanTen(k)}</text></svg>`), left: 0, top: i * (CH + 34) });
    for (const [j, u] of MOC.entries()) {
      const b = await sharp(svg(HIEU[k][1](u), CW, CH)).flatten({ background: '#000' }).png().toBuffer();
      o2.push({ input: b, left: j * CW, top: i * (CH + 34) + 34 });
    }
  }
  const ra = path.join(bh, `hieu-ung-thu${DOC ? '-doc' : ''}-${t + 1}.jpg`);
  await sharp({ create: { width: CW * 3, height: phan.length * (CH + 34), channels: 3, background: '#000' } }).composite(o2).jpeg({ quality: 82 }).toFile(ra);
  console.log(`Tờ thử: ${ra}`);
}

// ---------- video thử: các hiệu ứng nối nhau, giữa hai hiệu ứng 0,4 giây cảnh thường ----------
if (process.argv.includes('--video')) {
  const OW = DOC ? 720 : 1280, OH = DOC ? 1280 : 720, FPS = 30, NGHI = 0.4, ra = path.join(bh, DOC ? 'hieu-ung-thu-doc.mp4' : 'hieu-ung-thu.mp4');
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${OW}x${OH}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', ra], { stdio: ['pipe', 'inherit', 'inherit'] });
  const xong = new Promise((ok, loi) => ff.on('close', (m) => (m === 0 ? ok() : loi(new Error('ffmpeg thoát mã ' + m)))));
  const day1 = async (noi, nhan) => { const b = await sharp(svg(noi + (nhan ? `<rect x="20" y="20" width="${nhan.length * 19 + 30}" height="54" rx="8" fill="#000" opacity=".6"/><text x="35" y="58" font-size="34" font-family="sans-serif" fill="#ffd866">${nhan}</text>` : ''), OW, OH)).flatten({ background: '#000' }).removeAlpha().raw().toBuffer(); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); };
  let tong = 0;
  for (const k of ten) {
    const [giay, ve] = HIEU[k];
    for (let i = 0; i < NGHI * FPS; i += 1) await day1(khung, nhanTen(k));
    const n = Math.round(giay * FPS);
    for (let i = 0; i < n; i += 1) await day1(ve(i / (n - 1)), nhanTen(k));
    tong += NGHI + giay;
  }
  ff.stdin.end();
  await xong;
  console.log(`Video thử: ${ra} (${tong.toFixed(1)} giây, ${ten.length} hiệu ứng)`);
}
