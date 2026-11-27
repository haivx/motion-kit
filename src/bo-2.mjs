// motion-kit · bộ 2: hiệu ứng học từ video "20 Video Effects Created by Claude" (Taki Wong | AI For Business, 20/10/2026).
// Video mẫu quay người thật khung dọc 9:16; mỗi hiệu ứng dài 1,5–2 giây, lâu hơn bộ 1. Hai thứ chạy suốt video: phụ đề
// từng chữ (phuDeTu) và nhãn tên hiệu ứng có thanh tiến độ (nhanTen).
import { W, H, kep, muot, ra, vao, doan, vaoGiuRa, ngauNhien, f, id, esc, chuMacDinh, veAnh } from './nen-tang.mjs';

const toanKhung = () => `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}"`;
const thuPhong = (z, cx, cy, noi) => `<g transform="translate(${f(cx)},${f(cy)}) scale(${f(z)}) translate(${f(-cx)},${f(-cy)})">${noi}</g>`;
const mo = (sd) => { const k = id('mo'); return [k, `<filter id="${k}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f(sd)}"/></filter>`]; };

// ---------- biểu tượng mặc định cho vongVat (vẽ quanh gốc 0,0, cỡ khoảng 110) ----------
const oBieuTuong = (nen, noi, vien = 'none') => `<rect x="-55" y="-55" width="110" height="110" rx="26" fill="${nen}" stroke="${vien}" stroke-width="3"/>${noi}`;
export const BIEU_TUONG = {
  phat: oBieuTuong('#fff', '<path d="M-14,-22 L24,0 L-14,22Z" fill="#e5352b"/>'),
  song: oBieuTuong('#2f6bff', [-24, -12, 0, 12, 24].map((x, i) => `<rect x="${x - 3}" y="${-[10, 22, 30, 18, 8][i]}" width="6" height="${2 * [10, 22, 30, 18, 8][i]}" rx="3" fill="#fff"/>`).join('')),
  phuDe: oBieuTuong('#111', '<rect x="-30" y="-20" width="60" height="40" rx="8" fill="none" stroke="#fff" stroke-width="5"/><text x="0" y="9" font-size="24" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#fff">CC</text>'),
  chu: oBieuTuong('#fff', '<text x="0" y="16" font-size="44" font-family="sans-serif" font-weight="700" text-anchor="middle" fill="#111">Aa</text>', '#ddd'),
  keo: oBieuTuong('#111', '<circle cx="-12" cy="14" r="9" fill="none" stroke="#fff" stroke-width="5"/><circle cx="12" cy="14" r="9" fill="none" stroke="#fff" stroke-width="5"/><path d="M-6,6 L16,-24 M6,6 L-16,-24" stroke="#fff" stroke-width="5"/>'),
  sao: oBieuTuong('#e5352b', '<path d="M0,-28 L8,-8 L28,-8 L12,6 L18,26 L0,14 L-18,26 L-12,6 L-28,-8 L-8,-8Z" fill="#fff"/>'),
};

// B01 Orbit → vongVat: các biểu tượng (SVG vẽ quanh 0,0) bay vòng elip đứt nét quanh đầu, nửa sau khuất sau đầu.
// Công cụ, chủ đề, những thứ xoay quanh một người.
export function vongVat(u, cx, cy, rx, ry, vat = Object.values(BIEU_TUONG), { vong = 0.5, co = 1, duongVien = '#ffffff' } = {}) {
  const v = ra(doan(u, 0, 0.18)) * (1 - doan(u, 0.85, 1)), n = vat.length;
  const elip = `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${duongVien}" stroke-width="3" stroke-dasharray="12 12" opacity="${f(0.7 * v)}"/>`;
  let sau = elip, truoc = '';
  vat.forEach((g, i) => {
    const a = (i / n) * Math.PI * 2 + u * vong * Math.PI * 2, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), s = co * (0.75 + 0.25 * (Math.sin(a) + 1) / 2) * v;
    const o = `<g transform="translate(${f(x)},${f(y)}) scale(${f(s)})" opacity="${f(Math.sin(a) < 0 ? 0.8 : 1)}">${g}</g>`;
    if (Math.sin(a) < 0) sau += o; else truoc += o;
  });
  return { sau, truoc };
}

// B02 Chat Takeover · B10 B-roll Overlay · B19 Phone Mockup → khungUngDung: khung thu nhỏ vào một giao diện (cửa sổ chat,
// bàn dựng phim có dòng thời gian, điện thoại) rồi trả về. Kể hậu trường "làm bằng công cụ gì".
export function khungUngDung(u, khung, { kieu = 'chat', tin = ['Sửa video này giúp mình', 'Đang cắt chỗ ngập ngừng…'], ten = 'Claude', nhanClip = 'B-roll' } = {}) {
  const k = vaoGiuRa(u, 0.25, 0.8), doc = H > W;
  const o = kieu === 'dien-thoai' ? (doc ? { w: W * 0.62, h: H * 0.62 } : { w: H * 0.42, h: H * 0.86 }) : kieu === 'chat' ? { w: W * (doc ? 0.42 : 0.3), h: H * (doc ? 0.38 : 0.58) } : { w: W * 0.5, h: H * 0.42 };
  const x0 = kieu === 'chat' ? W * 0.62 - o.w / 2 : (W - o.w) / 2, y0 = kieu === 'b-roll' || kieu === 'dung-phim' ? H * 0.12 : (H - o.h) / 2;
  // nội suy từ toàn khung tới ô o
  const x = x0 * k, y = y0 * k, w = W + (o.w - W) * k, h = H + (o.h - H) * k, cid = id('ud');
  const sx = w / W, sy = h / H, s = Math.max(sx, sy);
  const trong = `<defs><clipPath id="${cid}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(28 * k)}"/></clipPath></defs>` +
    `<g clip-path="url(#${cid})"><g transform="translate(${f(x + w / 2)},${f(y + h / 2)}) scale(${f(s)}) translate(${-W / 2},${-H / 2})">${khung}</g></g>`;
  let vo = '', ui = '';
  const a = doan(u, 0.2, 0.35) * (1 - doan(u, 0.75, 0.8));
  if (kieu === 'chat') {
    vo = `<rect width="${W}" height="${H}" fill="#f4f1ec" opacity="${f(k)}"/>`;
    vo += `<g opacity="${f(a)}"><rect x="${f(W * 0.06)}" y="${f(H * 0.08)}" width="${f(W * 0.88)}" height="${f(H * 0.84)}" rx="24" fill="#fff" stroke="#e3ddd3" stroke-width="3"/></g>`;
    ui = `<g opacity="${f(a)}">` +
      chuMacDinh(ten, W * 0.06 + 40, H * 0.08 + 56, 34, { canh: 'start', font: 'sans-serif', mau: '#333' }) +
      tin.map((t, i) => { const hien = doan(u, 0.3 + i * 0.15, 0.4 + i * 0.15); const tx = W * 0.1, ty = H * 0.22 + i * 110; return `<g opacity="${f(hien)}"><rect x="${f(tx)}" y="${f(ty)}" width="${f(Math.min(W * 0.4, t.length * 17 + 60))}" height="76" rx="18" fill="${i % 2 ? '#fff4ee' : '#f0eeea'}"/>${chuMacDinh(t.slice(0, Math.round(t.length * hien)), tx + 28, ty + 48, 28, { canh: 'start', font: 'sans-serif', dam: 500, mau: '#222' })}</g>`; }).join('') +
      `<rect x="${f(W * 0.1)}" y="${f(H * 0.92 - 110)}" width="${f(W * 0.8)}" height="70" rx="35" fill="#f6f4f0" stroke="#e3ddd3" stroke-width="2"/>${chuMacDinh('Trả lời…', W * 0.1 + 36, H * 0.92 - 64, 26, { canh: 'start', font: 'sans-serif', dam: 400, mau: '#aaa' })}</g>`;
  } else if (kieu === 'dien-thoai') {
    vo = `<rect width="${W}" height="${H}" fill="#101012" opacity="${f(k)}"/>`;
    ui = `<rect x="${f(x - 18)}" y="${f(y - 18)}" width="${f(w + 36)}" height="${f(h + 36)}" rx="${f(60 * k)}" fill="none" stroke="#c9c9cf" stroke-width="${f(14 * k)}" opacity="${f(k)}"/>` +
      `<rect x="${f(x + w / 2 - 70)}" y="${f(y + 14)}" width="140" height="36" rx="18" fill="#000" opacity="${f(k)}"/>`;
  } else {
    vo = `<rect width="${W}" height="${H}" fill="#1b1d22" opacity="${f(k)}"/>`;
    const ty = H * 0.62, rong = W * 0.9, tx = W * 0.05, dau = tx + rong * (0.1 + 0.6 * doan(u, 0.3, 0.8));
    ui = `<g opacity="${f(a)}"><rect x="${f(tx)}" y="${f(ty)}" width="${f(rong)}" height="${f(H * 0.3)}" rx="12" fill="#25282f"/>` +
      `<rect x="${f(tx + rong * 0.3)}" y="${f(ty + 40)}" width="${f(rong * 0.35)}" height="60" rx="8" fill="#e5352b"/>${chuMacDinh(nhanClip, tx + rong * 0.3 + 20, ty + 80, 30, { canh: 'start', font: 'sans-serif', mau: '#fff' })}` +
      `<rect x="${f(tx + 10)}" y="${f(ty + 120)}" width="${f(rong - 20)}" height="60" rx="8" fill="#2f6bff"/>${chuMacDinh('Người kể', tx + 30, ty + 160, 30, { canh: 'start', font: 'sans-serif', mau: '#fff' })}` +
      Array.from({ length: 80 }, (_, i) => `<rect x="${f(tx + 10 + i * (rong - 20) / 80)}" y="${f(ty + 230 - 18 * Math.abs(Math.sin(i * 1.7)))}" width="${f((rong - 20) / 160)}" height="${f(36 * Math.abs(Math.sin(i * 1.7)))}" fill="#7d8494"/>`).join('') +
      `<line x1="${f(dau)}" y1="${f(ty)}" x2="${f(dau)}" y2="${f(ty + H * 0.3)}" stroke="#fff" stroke-width="4"/></g>`;
  }
  return vo + trong + ui;
}

// B03 Frame Escape → khungThoat: khung thu thành tấm ảnh nghiêng trên nền tối, người bước lòi ra khỏi mép trên tấm ảnh.
// Nhân vật "vượt ra khỏi khuôn". Cần lớp nhân vật riêng (ảnh trong suốt).
export function khungThoat(u, lop, { goc = -5, co = 0.7, nen = '#0e1016', catTren = 0.3 } = {}) {
  const k = vaoGiuRa(u, 0.25, 0.85), s = 1 + (co - 1) * k, g = goc * k, cy = H * (0.5 + 0.06 * k);
  const cid = id('th'), tid = id('th');
  const bien = `translate(${W / 2},${f(cy)}) rotate(${f(g)}) scale(${f(s)}) translate(${-W / 2},${-H / 2})`;
  // cắt theo tấm ảnh (hệ toạ độ của tấm), và vùng trên mép trên của tấm cho phần người lòi ra
  // catTren: phần trên của khung nằm ngoài tấm ảnh (theo tiến độ), đặt mép trên tấm ngang ngực nhân vật để đầu lòi ra
  const yTam = H * catTren * k, tam = `<rect x="0" y="${f(yTam)}" width="${W}" height="${f(H - yTam)}"/>`, tren = `<rect x="-2000" y="-4000" width="${W + 4000}" height="${f(4000 + yTam)}"/>`;
  return `<rect width="${W}" height="${H}" fill="${nen}"/><defs><clipPath id="${cid}">${tam}</clipPath><clipPath id="${tid}">${tren}</clipPath></defs>` +
    `<g transform="${bien}"><rect x="-14" y="${f(yTam - 14)}" width="${W + 28}" height="${f(H - yTam + 28)}" fill="#fff" opacity="${f(k)}"/>` +
    `<g clip-path="url(#${cid})">${lop.nen ?? ''}${lop.nv ?? ''}</g><g clip-path="url(#${tid})" opacity="${f(doan(k, 0.3, 1))}">${lop.nv ?? ''}</g></g>`;
}

// B04 Snap Zoom → zoomGiat: máy giật vào thật nhanh (nhoè chuyển động), giữ, nhả ra. Nhấn một câu nói.
export function zoomGiat(u, khung, { z = 1.35, tam = [W / 2, H * 0.4] } = {}) {
  const vaoK = ra(doan(u, 0, 0.15)), raK = vao(doan(u, 0.85, 1)), k = vaoK * (1 - raK), nhoe = 14 * Math.sin(Math.PI * doan(u, 0, 0.18)) + 14 * Math.sin(Math.PI * doan(u, 0.82, 1));
  const [m, def] = mo(nhoe);
  return `<defs>${def}</defs><g ${nhoe > 0.3 ? `filter="url(#${m})"` : ''}>${thuPhong(1 + (z - 1) * k, tam[0], tam[1], khung)}</g>`;
}

// B05 Checklist Pop · B20 Checklist → danhSachTick: các dòng có vòng tick bật ra lần lượt cạnh người; có thể kèm bộ đếm
// "n / tổng". Liệt kê ý, tổng kết cuối video.
export function danhSachTick(u, x, y, muc, { co = 40, mau = '#e5352b', nen = '#ffffff', dem = null, cot = 1 } = {}) {
  const n = muc.length, moi = cot > 1 ? Math.ceil(n / cot) : n, mo1 = 1 - doan(u, 0.9, 1);
  const rong = Math.max(...muc.map((m) => m.length)) * co * 0.55 + co * 2.6;
  const s = muc.map((m, i) => {
    const t0 = 0.05 + (i / n) * 0.6, v = ra(doan(u, t0, t0 + 0.12)), tick = doan(u, t0 + 0.06, t0 + 0.14), c = Math.floor(i / moi), r = i % moi;
    const px = x + c * (rong + 30), py = y + r * co * 1.7;
    return v <= 0 ? '' : `<g transform="translate(${f(px)},${f(py)}) scale(${f(0.6 + 0.4 * v)})" opacity="${f(v)}"><rect x="0" y="${f(-co * 0.75)}" width="${f(rong)}" height="${f(co * 1.5)}" rx="${f(co * 0.75)}" fill="${nen}"/>` +
      `<circle cx="${f(co * 0.75)}" cy="0" r="${f(co * 0.5)}" fill="${mau}"/><path d="M${f(co * 0.5)},0 l${f(co * 0.18)},${f(co * 0.18)} l${f(co * 0.32)},${f(-co * 0.34)}" fill="none" stroke="#fff" stroke-width="${f(co * 0.12)}" stroke-linecap="round" stroke-dasharray="${f(co)}" stroke-dashoffset="${f(co * (1 - tick))}"/>` +
      chuMacDinh(m, co * 1.6, co * 0.33, co * 0.8, { canh: 'start', font: 'sans-serif', mau: '#222', dam: 600 }) + '</g>';
  }).join('');
  const daXong = Math.min(n, Math.floor(doan(u, 0.05, 0.71) * n + 0.0001));
  const demS = dem ? `<text x="${f(x)}" y="${f(y - co * 2.2)}" font-family="sans-serif" font-weight="800" fill="${mau}"><tspan font-size="${f(co * 2.2)}">${daXong}</tspan><tspan font-size="${f(co * 0.8)}" fill="${nen}"> / ${dem}</tspan></text>` : '';
  return `<g opacity="${f(mo1)}">${demS}${s}</g>`;
}

// B06 Headline Storm → baoTin: các dải tít báo (BREAKING, JUST IN…) đập vào khung nghiêng ngả, nửa sau lưng nửa trước mặt.
// Tin đồn dồn dập, cả thiên hạ bàn tán.
export function baoTin(u, the, { hat = 4, mau = '#e5352b', nen = '#ffffff', co = 46, nhan = ['NÓNG', 'MỚI', 'TIN'] } = {}) {
  const rd = ngauNhien(hat), mo1 = 1 - doan(u, 0.88, 1);
  let sau = '', truoc = '';
  the.forEach((t, i) => {
    const t0 = 0.04 + i * (0.55 / the.length), v = ra(doan(u, t0, t0 + 0.12)), y = H * (0.12 + rd() * 0.6), g = (rd() - 0.5) * 14;
    const w = t.length * co * 0.75 + co * 3.4, nh = nhan[i % nhan.length];
    const x = Math.max(W * 0.02, Math.min(W * (0.05 + rd() * 0.6), W * 0.98 - w));
    const g1 = v <= 0 ? '' : `<g transform="translate(${f(x)},${f(y)}) rotate(${f(g)}) scale(${f(1.4 - 0.4 * v)})" opacity="${f(v)}"><rect x="0" y="${f(-co * 0.8)}" width="${f(w)}" height="${f(co * 1.6)}" fill="${nen}" stroke="#111" stroke-width="3"/>` +
      `<rect x="0" y="${f(-co * 0.8)}" width="${f(co * 2.6)}" height="${f(co * 1.6)}" fill="${mau}"/>${chuMacDinh(nh, co * 1.3, co * 0.25, co * 0.6, { mau: '#fff', font: 'sans-serif', dam: 800 })}` +
      chuMacDinh(t, co * 3, co * 0.35, co, { canh: 'start', mau: '#111', font: 'Arial Black, Impact, sans-serif', dam: 900 }) + '</g>';
    if (i % 2) truoc += g1; else sau += g1;
  });
  return { sau: `<g opacity="${f(mo1)}">${sau}</g>`, truoc: `<g opacity="${f(mo1)}">${truoc}</g>` };
}

// B07 Zoom Portal → congTron: một vòng tròn viền màu hiện ở góc, trong có cảnh khác; máy lao vào vòng tới khi cảnh trong
// phủ kín khung. Chuyển cảnh sang nơi khác, hồi tưởng.
export function congTron(u, khungA, khungB, { cx = W * 0.18, cy = H * 0.22, r = Math.min(W, H) * 0.12, mau = '#ff6a2b' } = {}) {
  const hien = ra(doan(u, 0, 0.2)), z = 1 + 30 * vao(doan(u, 0.55, 1)), cid = id('ct');
  const vong = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * hien)}"/>`;
  const trong = `<g transform="translate(${f(cx)},${f(cy)}) scale(${f((2.4 * r) / Math.min(W, H))}) translate(${-W / 2},${-H / 2})">${khungB}</g>`;
  return thuPhong(z, cx, cy, `${khungA}<defs><clipPath id="${cid}">${vong}</clipPath></defs><g clip-path="url(#${cid})">${trong}</g>` +
    `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * hien)}" fill="none" stroke="${mau}" stroke-width="${f(8 / Math.sqrt(z))}"/>`);
}

// B08 Growth Curve → duongTang: nền thành biểu đồ tối có lưới, đường đỏ vẽ dần lên, nhãn hệ số đếm từ 1× tới 10×.
// Tăng trưởng, thế lực lớn dần, giá trị nhân lên.
export function duongTang(u, { tu = 1, den = 10, donVi = '× tăng trưởng', mau = '#ff3b2f', nen = '#0d1424' } = {}) {
  const v = ra(doan(u, 0, 0.15)) * (1 - doan(u, 0.88, 1)), ve = doan(u, 0.15, 0.8), n = 40;
  let luoi = '';
  for (let i = 1; i < 10; i += 1) luoi += `<line x1="${f((W * i) / 10)}" y1="0" x2="${f((W * i) / 10)}" y2="${H}" stroke="#ffffff" stroke-opacity=".06"/><line x1="0" y1="${f((H * i) / 10)}" x2="${W}" y2="${f((H * i) / 10)}" stroke="#ffffff" stroke-opacity=".06"/>`;
  const p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = W * (0.04 + 0.92 * t), y = H * (0.88 - 0.72 * Math.pow(t, 2.4) + 0.03 * Math.sin(t * 19)); return [x, y]; });
  const m = Math.max(1, Math.round(n * ve)), d = p.slice(0, m + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join(' '), [ex, ey] = p[m];
  const so = Math.round(tu + (den - tu) * Math.pow(ve, 2.4));
  return { sau: `<g opacity="${f(v)}"><rect width="${W}" height="${H}" fill="${nen}"/>${luoi}<path d="${d} L${f(ex)},${H} L${f(W * 0.04)},${H}Z" fill="${mau}" opacity=".12"/>` +
    `<path d="${d}" fill="none" stroke="${mau}" stroke-width="8" stroke-linejoin="round"/><circle cx="${f(ex)}" cy="${f(ey)}" r="14" fill="#fff"/>` +
    `<g transform="translate(${f(Math.min(ex, W - 330))},${f(Math.max(80, ey - 60))})"><rect x="-10" y="-46" width="330" height="62" rx="10" fill="${mau}"/>${chuMacDinh(`${so}${donVi}`, 4, 0, 40, { canh: 'start', mau: '#fff', font: 'sans-serif', dam: 800 })}</g></g>`, truoc: '' };
}

// B09 Studio Reveal → phongThu: nền quét sang phòng thu tối có đèn hộp và biển ON AIR. Bước vào "chương trình", phần chính.
export function phongThu(u, { bien = 'ON AIR', mau = '#e5352b' } = {}) {
  const quet = ra(doan(u, 0, 0.3)), mo1 = 1 - doan(u, 0.88, 1), bat = doan(u, 0.3, 0.4), cid = id('pt');
  const den = (x, y, xoay) => `<g transform="translate(${f(x)},${f(y)}) rotate(${xoay})"><rect x="-130" y="-170" width="260" height="340" rx="14" fill="#f4f2ee" opacity="${f(0.35 + 0.65 * bat)}"/><rect x="-130" y="-170" width="260" height="340" rx="14" fill="none" stroke="#555" stroke-width="10"/><line x1="0" y1="170" x2="0" y2="${H}" stroke="#333" stroke-width="10"/></g>`;
  const g = `<defs><radialGradient id="${cid}g" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#3a3f4a"/><stop offset="1" stop-color="#0b0c10"/></radialGradient><clipPath id="${cid}"><rect width="${f(W * quet)}" height="${H}"/></clipPath></defs>`;
  return { sau: `${g}<g clip-path="url(#${cid})" opacity="${f(mo1)}"><rect width="${W}" height="${H}" fill="url(#${cid}g)"/>${den(W * 0.12, H * 0.42, -14)}${den(W * 0.88, H * 0.42, 14)}` +
    `<g transform="translate(${W / 2},${f(H * 0.12)})"><rect x="-150" y="-42" width="300" height="84" rx="12" fill="${bat > 0.5 ? mau : '#3a1512'}"/>${chuMacDinh(bien, 0, 16, 44, { mau: '#fff', font: 'sans-serif', dam: 800 })}</g></g>`, truoc: '' };
}

// B11 Paper Cutout → danNhan: người thành nhãn dán viền trắng trên nền màu đậm có hình khối (sao, tròn, dải). Kiểu cắt dán.
export function danNhan(u, anh, o, { nen = '#ff4b1f', vien = 22, khoi = ['#111', '#2f6bff', '#fff'] } = {}) {
  const v = ra(doan(u, 0, 0.15)) * (1 - doan(u, 0.88, 1)), fid = id('dn'), lac = 3 * Math.sin(u * 40) * (1 - doan(u, 0, 0.3));
  const sao = (x, y, r) => `<path transform="translate(${f(x)},${f(y)}) scale(${f(r / 30)})" d="M0,-30 L9,-9 L30,-9 L13,5 L19,27 L0,15 L-19,27 L-13,5 L-30,-9 L-9,-9Z" fill="${khoi[0]}"/>`;
  const nenS = `<rect width="${W}" height="${H}" fill="${nen}"/>${sao(W * 0.1, H * 0.12, Math.min(W, H) * 0.06)}<circle cx="${f(W * 0.85)}" cy="${f(H * 0.1)}" r="${f(Math.min(W, H) * 0.16)}" fill="${khoi[1]}"/>` +
    `<circle cx="${f(W * 0.07)}" cy="${f(H * 0.45)}" r="${f(Math.min(W, H) * 0.015)}" fill="${khoi[1]}"/><rect x="${f(-W * 0.1)}" y="${f(H * 0.6)}" width="${f(W * 0.5)}" height="${f(H * 0.05)}" fill="${khoi[2]}" transform="rotate(-14 0 ${f(H * 0.6)})"/>` +
    `<rect x="${f(W * 0.65)}" y="${f(H * 0.55)}" width="${f(W * 0.6)}" height="${f(H * 0.05)}" fill="${khoi[0]}" transform="rotate(-14 ${f(W * 0.65)} ${f(H * 0.55)})"/>`;
  const loc = `<filter id="${fid}" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="${vien}"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" result="v"/>` +
    `<feOffset in="v" dx="6" dy="10" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .35 0" result="bo"/><feMerge><feMergeNode in="bo"/><feMergeNode in="v"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  return `<g opacity="${f(v)}"><defs>${loc}</defs>${nenS}<g transform="rotate(${f(lac)} ${f(o.x + o.w / 2)} ${f(o.y + o.h)})">${veAnh(anh, o, `filter="url(#${fid})"`)}</g></g>`;
}

// B13 Magazine Cover → biaBao: khung thành bìa tạp chí: tên báo cực lớn nằm SAU đầu người, dòng tít, mã vạch, nhãn giá.
// Vinh danh, "người của năm". Tên báo là của kênh, không dùng tên tạp chí có thật.
export function biaBao(u, lop, { ten = 'TẠP CHÍ', so = '20', dong = ['Câu chuyện', 'trang bìa'], mau = '#e5352b', giay = '#f3efe8' } = {}) {
  const v = ra(doan(u, 0, 0.18)) * (1 - doan(u, 0.88, 1)), co = Math.min(W * 0.92 / (ten.length * 0.72), H * 0.2);
  const tenS = `<g transform="translate(${W / 2},${f(H * 0.04 + co * 0.85)}) scale(${f(1.15 - 0.15 * ra(doan(u, 0, 0.25)))})">${chuMacDinh(ten, 0, 0, co, { mau, font: 'Georgia, serif', dam: 900 })}</g>`;
  const ma = Array.from({ length: 34 }, (_, i) => `<rect x="${f(W * 0.05 + i * 7)}" y="${f(H * 0.86)}" width="${(i * 7) % 3 + 2}" height="${f(H * 0.07)}" fill="#111"/>`).join('');
  const truoc = `<g opacity="${f(v)}">${chuMacDinh(so, W * 0.06, H * 0.04 + co * 1.9, co * 0.8, { canh: 'start', mau, font: 'Georgia, serif' })}` +
    dong.map((d, i) => chuMacDinh(d, W * 0.06, H * 0.04 + co * 2.4 + i * 44, 36, { canh: 'start', mau: '#111', font: 'sans-serif', dam: 700 })).join('') +
    `<rect x="${f(W * 0.045)}" y="${f(H * 0.855)}" width="250" height="${f(H * 0.08)}" fill="#fff"/>${ma}` +
    `<g transform="translate(${f(W * 0.9)},${f(H * 0.82)}) rotate(-12)"><circle r="70" fill="${mau}"/>${chuMacDinh(so, 0, 18, 56, { mau: '#fff', font: 'sans-serif', dam: 900 })}</g></g>`;
  return `${lop.nen ?? ''}<rect width="${W}" height="${H}" fill="${giay}" opacity="${f(0.55 * v)}"/><g opacity="${f(v)}">${tenS}</g>${lop.nv ?? ''}${truoc}${lop.chu ?? ''}`;
}

// B14 Liquid Glass → kinhLong: một thấu kính nước trượt ngang khung, phóng to và bẻ cong cảnh bên dưới, viền sáng.
// Soi kỹ một chi tiết, chuyển ý nhẹ nhàng.
export function kinhLong(u, khung, { r = Math.min(W, H) * 0.16, phong = 1.35, tu = [W * 0.2, H * 0.62], den = [W * 0.75, H * 0.32] } = {}) {
  const v = Math.sin(Math.PI * kep(u)), t = muot(u), cx = tu[0] + (den[0] - tu[0]) * t, cy = tu[1] + (den[1] - tu[1]) * t + 40 * Math.sin(u * 6), cid = id('kl');
  const rx = r * (1 + 0.12 * Math.sin(u * 9)), ry = r * (1 - 0.1 * Math.sin(u * 9));
  return `${khung}<defs><clipPath id="${cid}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * v)}" ry="${f(ry * v)}"/></clipPath><radialGradient id="${cid}g" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></radialGradient></defs>` +
    `<g clip-path="url(#${cid})">${thuPhong(phong, cx, cy, khung)}<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * v)}" ry="${f(ry * v)}" fill="url(#${cid}g)"/></g>` +
    `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * v)}" ry="${f(ry * v)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>`;
}

// B15 Zoom Through Cut → zoomXuyen: máy lao vào (nhoè), chớp trắng, cắt sang cảnh mới hơi phóng rồi lùi về. Chuyển cảnh nhanh.
export function zoomXuyen(u, khungA, khungB, { tam = [W / 2, H * 0.4] } = {}) {
  const truoc = u < 0.42, k = truoc ? vao(doan(u, 0, 0.42)) : 1 - ra(doan(u, 0.42, 0.8)), z = truoc ? 1 + 1.4 * k : 1 + 0.25 * k;
  const trang = Math.max(0, 1 - Math.abs(u - 0.42) / 0.1), [m, def] = mo(18 * k);
  return `<defs>${def}</defs><g filter="url(#${m})">${thuPhong(z, tam[0], tam[1], truoc ? khungA : khungB)}</g><rect width="${W}" height="${H}" fill="#fff" opacity="${f(trang)}"/>`;
}

// B16 Green Screen → nenXanh: nền đổi thành phông xanh, rồi "tách phông" ra cảnh mới phía sau người. Đưa nhân vật tới nơi khác.
export function nenXanh(u, lop, nenMoi, { xanh = '#00b140' } = {}) {
  const xanhV = ra(doan(u, 0, 0.12)) * (1 - doan(u, 0.4, 0.5)), moi = doan(u, 0.42, 0.55) * (1 - doan(u, 0.9, 1)), cid = id('nx');
  const quet = `<defs><clipPath id="${cid}"><rect width="${W}" height="${f(H * doan(u, 0.42, 0.6))}"/></clipPath></defs>`;
  return `${lop.nen ?? ''}<rect width="${W}" height="${H}" fill="${xanh}" opacity="${f(xanhV)}"/>${quet}<g clip-path="url(#${cid})" opacity="${f(moi > 0 ? 1 - doan(u, 0.9, 1) : 0)}">${nenMoi}</g>${lop.nv ?? ''}${lop.chu ?? ''}`;
}

// B17 Frame Break → voKinh: vết nứt toả ra từ một điểm, khung vỡ thành mảnh kính bay ra, cảnh sau lộ ra. Sự thật vỡ oà, đổi thế giới.
export function voKinh(u, khungA, khungB, { tam = [W * 0.55, H * 0.42], hat = 13, cot = 7 } = {}) {
  const rd = ngauNhien(hat), nut = doan(u, 0, 0.25), bay = vao(doan(u, 0.28, 0.85)), [tx, ty] = tam;
  if (bay <= 0) {
    let v = '';
    for (let i = 0; i < 14; i += 1) { const a = (i / 14) * Math.PI * 2 + rd() * 0.3, l = (300 + rd() * 900) * nut; v += `<path d="M${f(tx)},${f(ty)} L${f(tx + l * 0.5 * Math.cos(a + 0.1))},${f(ty + l * 0.5 * Math.sin(a + 0.1))} L${f(tx + l * Math.cos(a))},${f(ty + l * Math.sin(a))}" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`; }
    for (const rr of [90, 200, 340]) if (nut > rr / 400) v += `<circle cx="${f(tx)}" cy="${f(ty)}" r="${rr}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="40 30" opacity=".7"/>`;
    return khungA + v;
  }
  const hang = Math.round(cot * H / W) + 1, cw = W / cot, ch = H / hang, dinh = [];
  for (let r = 0; r <= hang; r += 1) { dinh.push([]); for (let c = 0; c <= cot; c += 1) dinh[r].push([c * cw + (c % cot ? (rd() - 0.5) * cw * 0.7 : 0), r * ch + (r % hang ? (rd() - 0.5) * ch * 0.7 : 0)]); }
  let manh = '';
  for (let r = 0; r < hang; r += 1) for (let c = 0; c < cot; c += 1) {
    const [a, b, d, e] = [dinh[r][c], dinh[r][c + 1], dinh[r + 1][c + 1], dinh[r + 1][c]];
    for (const tg of [[a, b, d], [a, d, e]]) {
      const mx = (tg[0][0] + tg[1][0] + tg[2][0]) / 3, my = (tg[0][1] + tg[1][1] + tg[2][1]) / 3, dx = mx - tx, dy = my - ty, l = Math.hypot(dx, dy) || 1;
      const di = bay * (500 + rd() * 900), xoay = (rd() - 0.5) * 220 * bay, cid = id('vk');
      manh += `<defs><clipPath id="${cid}"><path d="M${tg.map((p) => `${f(p[0])},${f(p[1])}`).join(' L')}Z"/></clipPath></defs><g transform="translate(${f((dx / l) * di)},${f((dy / l) * di + 400 * bay * bay)}) rotate(${f(xoay)} ${f(mx)} ${f(my)})" opacity="${f(1 - bay)}"><g clip-path="url(#${cid})">${khungA}</g></g>`;
    }
  }
  return khungB + manh;
}

// B18 Digital Zoom → zoomSo: khung ngắm máy quay (REC, góc ngắm, nhãn độ phóng) và máy phóng số 1× → 10×, càng phóng càng nhoè.
// Soi cận, "phóng to bằng chứng".
export function zoomSo(u, khung, { tam = [W / 2, H * 0.38], zMax = 10 } = {}) {
  const k = muot(doan(u, 0.1, 0.8)), z = 1 + (zMax - 1) * k * k, nhoe = 10 * k * k, mo1 = 1 - doan(u, 0.9, 1), [m, def] = mo(nhoe);
  const g = 60, l = 70, goc = [[g, g, 1, 1], [W - g, g, -1, 1], [g, H - g, 1, -1], [W - g, H - g, -1, -1]].map(([x, y, a, b]) => `<path d="M${x},${y + b * l} L${x},${y} L${x + a * l},${y}" fill="none" stroke="#fff" stroke-width="5"/>`).join('');
  const nhap = Math.floor(u * 6) % 2;
  return `<defs>${def}</defs><g filter="url(#${m})">${thuPhong(u > 0.9 ? 1 + (z - 1) * (1 - doan(u, 0.9, 1)) : z, tam[0], tam[1], khung)}</g><g opacity="${f(mo1)}">${goc}` +
    `<circle cx="${g + 40}" cy="${g + 40}" r="14" fill="#ff2b2b" opacity="${nhap ? 1 : 0.3}"/>${chuMacDinh('REC', g + 66, g + 52, 36, { canh: 'start', mau: '#fff', font: 'monospace' })}` +
    `<g transform="translate(${W / 2},${g + 40})"><rect x="-80" y="-34" width="160" height="60" rx="10" fill="#e5352b"/>${chuMacDinh(`${z.toFixed(1)}×`, 0, 10, 34, { mau: '#fff', font: 'monospace' })}</g>` +
    `<line x1="${W / 2 - 40}" y1="${H / 2}" x2="${W / 2 + 40}" y2="${H / 2}" stroke="#fff" stroke-width="3"/><line x1="${W / 2}" y1="${H / 2 - 40}" x2="${W / 2}" y2="${H / 2 + 40}" stroke="#fff" stroke-width="3"/></g>`;
}

// Chạy suốt video ---------------------------------------------------------------------------------------------------
/**
 * Phụ đề từng chữ: ở giây t hiện đúng một chữ đang đọc, chữ to nét trắng viền đen, bật nhẹ khi đổi chữ.
 * tu: [{ chu, tu, den }] (giây), lấy từ mốc thời gian của giọng đọc (vd ElevenLabs trả mốc từng ký tự).
 */
export function phuDeTu(t, tu, { y = H * 0.78, co = Math.min(W, H) * 0.09, mau = '#fff', vien = '#111', font = 'Arial Black, Impact, sans-serif', nhan = [] } = {}) {
  const w = tu.find((x) => t >= x.tu && t < x.den);
  if (!w) return '';
  const p = doan(t, w.tu, w.tu + 0.08), s = 0.85 + 0.15 * ra(p), mauChu = nhan.includes(w.chu.toLowerCase()) ? '#ffd23f' : mau;
  return `<g transform="translate(${W / 2},${f(y)}) scale(${f(s)})" stroke="${vien}" stroke-width="${f(co * 0.16)}" paint-order="stroke" stroke-linejoin="round">${chuMacDinh(w.chu, 0, 0, co, { mau: mauChu, font, dam: 900 })}</g>`;
}
/** Nhãn tên hiệu ứng ở góc trên, kèm dải gạch tiến độ "đã qua n / tổng" (kiểu video trưng bày, hay dùng cho video danh sách). */
export function nhanTen(u, so, ten, tong, { x = 40, y = 70, co = 34, mau = '#e5352b' } = {}) {
  const v = ra(doan(u, 0, 0.15)), gach = Array.from({ length: tong }, (_, i) => `<rect x="${f(x + i * 26)}" y="${f(y - co * 1.5)}" width="18" height="5" rx="2" fill="${i < so - 1 ? mau : i === so - 1 ? '#fff' : '#ffffff55'}"/>`).join('');
  const w = ten.length * co * 0.58 + co * 2.4;
  return `<g opacity="${f(v)}">${gach}<rect x="${x}" y="${f(y - co * 0.95)}" width="${f(w)}" height="${f(co * 1.4)}" rx="8" fill="#fff"/><rect x="${x}" y="${f(y - co * 0.95)}" width="${f(co * 1.5)}" height="${f(co * 1.4)}" rx="8" fill="${mau}"/>` +
    chuMacDinh(String(so).padStart(2, '0'), x + co * 0.75, y + co * 0.05, co * 0.7, { mau: '#fff', font: 'monospace' }) + chuMacDinh(ten, x + co * 1.8, y + co * 0.12, co, { canh: 'start', mau: '#111', font: 'sans-serif', dam: 800 }) + '</g>';
}
