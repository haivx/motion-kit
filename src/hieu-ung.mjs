// motion-kit · thư viện hiệu ứng chuyển động. Mỗi hàm trả SVG (chuỗi) cho MỘT khung, theo tiến độ u ∈ [0, 1] của hiệu ứng:
// mã dựng gọi u = (giây hiện tại - lúc bắt đầu) / thời lượng hiệu ứng. Toạ độ logic W×H = 1920×1080; viewBox của <svg>
// ngoài cùng co về độ phân giải xuất (1280×720, 1920×1080...).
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

export const W = 1920, H = 1080;

// ---------- nhịp ----------
export const kep = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const muot = (u) => u * u * (3 - 2 * u);
export const ra = (u) => 1 - Math.pow(1 - kep(u), 3); // vào nhanh, dừng êm
export const vao = (u) => Math.pow(kep(u), 3);
/** Đoạn [a, b] của u, co về 0..1. */
export const doan = (u, a, b) => kep((u - a) / (b - a));
/** Lên ở [0, a], giữ, xuống ở [b, 1]: dáng chung của mọi hiệu ứng trong video mẫu (bật nhanh, giữ, trả về). */
export const vaoGiuRa = (u, a = 0.2, b = 0.8) => (u < a ? ra(u / a) : u > b ? 1 - vao((u - b) / (1 - b)) : 1);
/** Số giả ngẫu nhiên lặp lại được (cùng hạt giống thì cùng chuỗi). */
export const ngauNhien = (hat = 1) => { let s = hat >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

const f = (v) => (+v).toFixed(1);
let _id = 0;
const id = (t) => `hu${t}${++_id}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Chữ mặc định (thẻ <text>). Kênh truyền hàm chữ riêng (vd chuNet của chu.mjs) qua tham số `chu` của từng hiệu ứng. */
export const chuMacDinh = (s, x, y, co, { mau = '#2a211c', canh = 'middle', font = 'Georgia, serif', dam = 700, nghieng = false, mo = 1 } = {}) =>
  `<text x="${f(x)}" y="${f(y)}" font-size="${f(co)}" font-family="${font}" font-weight="${dam}" ${nghieng ? 'font-style="italic"' : ''} text-anchor="${canh}" fill="${mau}" opacity="${mo}">${esc(s)}</text>`;

// ---------- ảnh nhân vật ----------
/**
 * Nạp ảnh nhân vật (PNG nền trong suốt): data URI để vẽ, và lưới điểm ảnh RGBA nhỏ (cao `cao` điểm) cho các hiệu ứng
 * đọc điểm ảnh (thanChu, baoChi, tanBien). sharp truyền vào để thư viện không tự tìm đường tới node_modules.
 */
export async function napAnh(sharp, tep, { cao = 160, caoVe = 900 } = {}) {
  const b = await sharp(tep).resize({ height: caoVe, withoutEnlargement: true }).png().toBuffer();
  const m = await sharp(b).metadata();
  const pw = Math.max(1, Math.round((cao * m.width) / m.height));
  const px = await sharp(b).resize(pw, cao).ensureAlpha().raw().toBuffer();
  return { uri: `data:image/png;base64,${b.toString('base64')}`, tl: m.width / m.height, px, pw, ph: cao };
}
/** Ô đặt nhân vật: chân ở (x, y), cao h. */
export const oChan = (anh, x, y, h) => ({ x: x - (h * anh.tl) / 2, y: y - h, w: h * anh.tl, h });
export const veAnh = (anh, o, them = '') => `<image href="${anh.uri}" x="${f(o.x)}" y="${f(o.y)}" width="${f(o.w)}" height="${f(o.h)}" preserveAspectRatio="none" ${them}/>`;
/** Điểm ảnh (r, g, b, a ∈ 0..255) của nhân vật ở toạ độ tương đối (0..1, 0..1). */
const diem = (anh, sx, sy) => {
  const x = Math.min(anh.pw - 1, Math.max(0, Math.floor(sx * anh.pw))), y = Math.min(anh.ph - 1, Math.max(0, Math.floor(sy * anh.ph)));
  const i = (y * anh.pw + x) * 4;
  return [anh.px[i], anh.px[i + 1], anh.px[i + 2], anh.px[i + 3]];
};
const doSang = ([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

// =====================================================================================================
// 01 Live cursor → conTro: con trỏ có nhãn bay vào, kéo khung chọn quanh nhân vật, hiện số đo. Mở video kiểu "đang dựng".
export function conTro(u, o, { nhan = 'Claude', mau = '#b02a22' } = {}) {
  const di = ra(doan(u, 0, 0.35)), keo = ra(doan(u, 0.3, 0.75)), mo = 1 - doan(u, 0.85, 1);
  const x1 = o.x + o.w * 0.05, y1 = o.y, x2 = o.x + o.w * (0.05 + 0.9 * keo), y2 = o.y + o.h * 0.85 * keo;
  const cx = (keo > 0 ? x2 : o.x - 500 + (x1 - o.x + 500) * di), cy = (keo > 0 ? y2 : o.y + 300 - 300 * di);
  const khung = keo > 0 ? `<rect x="${f(x1)}" y="${f(y1)}" width="${f(x2 - x1)}" height="${f(y2 - y1)}" fill="none" stroke="${mau}" stroke-width="3"/>` +
    [[x1, y1], [x2, y1], [x1, y2], [x2, y2], [(x1 + x2) / 2, y1], [(x1 + x2) / 2, y2], [x1, (y1 + y2) / 2], [x2, (y1 + y2) / 2]]
      .map(([a, b]) => `<rect x="${f(a - 9)}" y="${f(b - 9)}" width="18" height="18" fill="#fff" stroke="${mau}" stroke-width="3"/>`).join('') +
    `<g transform="translate(${f(x1)},${f(y1 - 52)})"><rect width="190" height="40" rx="8" fill="${mau}"/>${chuMacDinh(`${Math.round(x2 - x1)} × ${Math.round(y2 - y1)}`, 95, 28, 24, { mau: '#fff', font: 'monospace' })}</g>` : '';
  const troi = `<g transform="translate(${f(cx)},${f(cy)})"><path d="M0,0 L0,46 L12,35 L21,56 L30,52 L21,32 L37,32 Z" fill="#fff" stroke="#111" stroke-width="3" stroke-linejoin="round"/>` +
    `<g transform="translate(26,62)"><rect width="${nhan.length * 15 + 30}" height="38" rx="8" fill="#222"/>${chuMacDinh(nhan, (nhan.length * 15 + 30) / 2, 26, 22, { mau: '#fff', font: 'sans-serif', dam: 600 })}</g></g>`;
  return { sau: '', truoc: `<g opacity="${f(mo)}">${khung}${troi}</g>` };
}

// 02 Clone row → nhanBan: các bản sao toả hai bên, nhỏ và tối dần ra xa. Nhiều mặt của một người, "ai cũng có thể là hắn".
export function nhanBan(u, anh, o, { so = 3, gian = 0.5 } = {}) {
  let sau = '';
  const fid = id('toi');
  for (let k = so; k >= 1; k -= 1) {
    const v = ra(doan(u, 0.08 * k, 0.08 * k + 0.35)) * (1 - doan(u, 0.85, 1));
    if (v <= 0) continue;
    const s = Math.pow(0.86, k), w = o.w * s, h = o.h * s;
    for (const dau of [-1, 1]) {
      const cx = o.x + o.w / 2 + dau * o.w * gian * k * v, oo = { x: cx - w / 2, y: o.y + o.h - h, w, h };
      sau += `<g opacity="${f(v * (1 - 0.18 * k))}" filter="url(#${fid})">${veAnh(anh, oo)}</g>`;
    }
  }
  const defs = `<defs><filter id="${fid}"><feComponentTransfer><feFuncR type="linear" slope=".55"/><feFuncG type="linear" slope=".55"/><feFuncB type="linear" slope=".55"/></feComponentTransfer></filter></defs>`;
  return { sau: defs + sau, truoc: '' };
}

// 03 Day dial → matDongHo: mặt đồng hồ in quanh đầu, quạt quét hiện dần, một chữ lặp theo vòng. Thời gian trôi, "mười năm sau".
export function matDongHo(u, cx, cy, r, { chu = 'năm', mau = '#2a211c', giay = '#f3ead2', so = ['十二', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'] } = {}) {
  const quet = ra(doan(u, 0, 0.55)) * 360, mo = 1 - doan(u, 0.85, 1), kim = -90 + quet + 360 * doan(u, 0.55, 1) * 0.25;
  const a1 = (-90 * Math.PI) / 180, a2 = ((quet - 90) * Math.PI) / 180, R = r * 1.6;
  const quat = quet >= 359.9 ? `<circle cx="${cx}" cy="${cy}" r="${R}"/>` :
    `<path d="M${cx},${cy} L${f(cx + R * Math.cos(a1))},${f(cy + R * Math.sin(a1))} A${R},${R} 0 ${quet > 180 ? 1 : 0} 1 ${f(cx + R * Math.cos(a2))},${f(cy + R * Math.sin(a2))} Z"/>`;
  const cid = id('q');
  let mat = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${giay}" stroke="${mau}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="${mau}" stroke-width="2"/>`;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2, ax = cx + Math.cos(a), ay = cy + Math.sin(a);
    mat += `<line x1="${f(cx + r * 0.62 * Math.cos(a))}" y1="${f(cy + r * 0.62 * Math.sin(a))}" x2="${f(cx + r * Math.cos(a))}" y2="${f(cy + r * Math.sin(a))}" stroke="${mau}" stroke-width="2"/>`;
    mat += chuMacDinh(so[i], cx + r * 0.84 * Math.cos(a), cy + r * 0.84 * Math.sin(a) + 18, r * 0.11, { mau });
    const b = a + Math.PI / 12;
    mat += `<g transform="translate(${f(cx + r * 0.5 * Math.cos(b))},${f(cy + r * 0.5 * Math.sin(b))}) rotate(${f((b * 180) / Math.PI + 90)})">${chuMacDinh(chu, 0, 8, r * 0.07, { mau, nghieng: true, dam: 400 })}</g>`;
    void ax; void ay;
  }
  const kx = cx + r * 0.95 * Math.cos((kim * Math.PI) / 180), ky = cy + r * 0.95 * Math.sin((kim * Math.PI) / 180);
  const sau = `<g opacity="${f(mo)}"><defs><clipPath id="${cid}">${quat}</clipPath></defs><g clip-path="url(#${cid})">${mat}</g>` +
    `<line x1="${cx}" y1="${cy}" x2="${f(kx)}" y2="${f(ky)}" stroke="#111" stroke-width="10" stroke-linecap="round"/></g>`;
  return { sau, truoc: '' };
}

// 04 Predict keys → goChu: thanh gõ chữ dưới khung, chữ hiện từng ký tự, ba ô gợi ý. Đồ hiện đại: hợp kênh "giải thích", ít hợp truyện cổ.
export function goChu(u, chu, { y = H - 220, goiY = ['', '', ''], mau = '#2b2b2b' } = {}) {
  const v = ra(doan(u, 0, 0.12)) * (1 - doan(u, 0.9, 1)), n = Math.round(chu.length * doan(u, 0.12, 0.7)), nhay = Math.floor(u * 8) % 2 ? 1 : 0;
  const x0 = 300, w = W - 600;
  const o = goiY.map((g, i) => `<rect x="${f(x0 + i * (w / 3) + 8)}" y="${f(y + 90)}" width="${f(w / 3 - 16)}" height="56" rx="12" fill="#3a3a3a"/>${chuMacDinh(g, x0 + i * (w / 3) + w / 6, y + 128, 30, { mau: '#eee', font: 'sans-serif', dam: 500 })}`).join('');
  return `<g opacity="${f(v)}" transform="translate(0,${f(60 * (1 - v))})"><rect x="${x0}" y="${y}" width="${w}" height="76" rx="38" fill="${mau}"/>` +
    chuMacDinh(chu.slice(0, n), x0 + 40, y + 50, 36, { mau: '#fff', canh: 'start', font: 'sans-serif', dam: 500 }) +
    `<rect x="${f(x0 + 44 + n * 19)}" y="${y + 18}" width="3" height="40" fill="#fff" opacity="${nhay}"/>${o}</g>`;
}

// 05 Orbit ring → vongChu: chữ chạy vòng elip quanh đầu, nửa sau khuất sau đầu, nửa trước đè lên. Một ý ám ảnh nhân vật.
export function vongChu(u, cx, cy, rx, ry, chu, { co = 64, mau = '#7d2420', vien = '#fffaf0', vong = 0.6, chuFn = chuMacDinh } = {}) {
  const v = ra(doan(u, 0, 0.2)) * (1 - doan(u, 0.85, 1)), ky = [...chu], n = ky.length;
  let sau = '', truoc = '';
  ky.forEach((c, i) => {
    const a = (i / n) * Math.PI * 2 + u * vong * Math.PI * 2, x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), sau1 = Math.sin(a) < 0;
    const s = 0.7 + 0.3 * (Math.sin(a) + 1) / 2;
    const g = `<g stroke="${vien}" stroke-width="${f(co * 0.12)}" paint-order="stroke" stroke-linejoin="round">${chuFn(c, x, y + co * 0.35 * s, co * s, { mau, mo: (sau1 ? 0.55 : 1) * v })}</g>`;
    if (sau1) sau += g; else truoc += g;
  });
  return { sau, truoc };
}

// 06 Code body → thanChu: thân nhân vật dệt bằng chữ (màu lấy từ ảnh), quét từ trên xuống rồi trả về ảnh thật. Nhân vật "làm bằng" lời/kinh văn.
export function thanChu(u, anh, o, { chu = '天地不仁以萬物為芻狗', co = 18, nen = '#14110e' } = {}) {
  const ky = [...chu], hang = Math.floor(o.h / co), cot = Math.floor(o.w / (co * 0.9)), quet = ra(doan(u, 0, 0.45)), ve = doan(u, 0.75, 1);
  let s = '', k = 0;
  for (let r = 0; r < hang * quet; r += 1) for (let c = 0; c < cot; c += 1) {
    const p = diem(anh, (c + 0.5) / cot, (r + 0.5) / hang);
    if (p[3] < 128) continue;
    const sang = doSang(p), mau = `rgb(${Math.min(255, p[0] * 1.25 + 30) | 0},${Math.min(255, p[1] * 1.25 + 30) | 0},${Math.min(255, p[2] * 1.25 + 30) | 0})`;
    s += `<text x="${f(o.x + c * co * 0.9)}" y="${f(o.y + (r + 1) * co)}" font-size="${f(co * (0.75 + 0.35 * sang))}" fill="${mau}" font-family="serif">${esc(ky[k++ % ky.length])}</text>`;
  }
  const fid = id('den');
  const bong = `<g opacity="${f(0.85 * (1 - ve))}">${veAnh(anh, o, `filter="url(#${fid})"`)}</g>`;
  const defs = `<defs><filter id="${fid}"><feColorMatrix type="matrix" values="0 0 0 0 ${parseInt(nen.slice(1, 3), 16) / 255} 0 0 0 0 ${parseInt(nen.slice(3, 5), 16) / 255} 0 0 0 0 ${parseInt(nen.slice(5, 7), 16) / 255} 0 0 0 1 0"/></filter></defs>`;
  return `${defs}${bong}<g opacity="${f(1 - ve)}">${s}</g><g opacity="${f(ve)}">${veAnh(anh, o)}</g>`;
}

// 07 Post wall → tuongO: bức tường ô (mỗi ô một hình nhỏ hoặc mảng màu) lật hiện sau nhân vật. "Cả thiên hạ đều bàn tán".
export function tuongO(u, { x = 0, y = 60, w = W, h = 520, hang = 4, cot = 12, anh = [], mau = ['#d9c9a3', '#b2936c', '#928973', '#736853', '#efe4c7'], hat = 7 } = {}) {
  const rd = ngauNhien(hat), cw = w / cot, ch = h / hang, mo = 1 - doan(u, 0.85, 1);
  let s = '';
  for (let r = 0; r < hang; r += 1) for (let c = 0; c < cot; c += 1) {
    const tre = rd() * 0.35, v = ra(doan(u, tre, tre + 0.25));
    if (v <= 0) continue;
    const ox = x + c * cw + 4, oy = y + r * ch + 4 - 30 * (1 - v), a = anh.length ? anh[(r * cot + c) % anh.length] : null;
    s += a ? `<image href="${a}" x="${f(ox)}" y="${f(oy)}" width="${f(cw - 8)}" height="${f(ch - 8)}" preserveAspectRatio="xMidYMid slice" opacity="${f(v)}"/>` :
      `<rect x="${f(ox)}" y="${f(oy)}" width="${f(cw - 8)}" height="${f(ch - 8)}" rx="6" fill="${mau[Math.floor(rd() * mau.length)]}" opacity="${f(v)}"/>`;
  }
  return { sau: `<g opacity="${f(mo)}">${s}</g>`, truoc: '' };
}

// 08 Letter dive → lanVaoChu: giấy phủ kín khung, cảnh chỉ lộ qua lòng nét chữ; chữ hiện từng ký tự rồi máy lao vào một nét
// tới khi nét chữ phủ hết khung, quay lại cảnh. Nhấn một từ khoá và chuyển cảnh cùng lúc.
export function lanVaoChu(u, lop, chu, { co = 520, y = 700, giay = '#efe4c7', tam = null, chuFn = null } = {}) {
  const ky = [...chu], n = Math.max(1, Math.round(ky.length * ra(doan(u, 0.05, 0.4)))), z = 1 + 40 * vao(doan(u, 0.5, 0.95));
  const [tx, ty] = tam ?? [W / 2, y - co * 0.3];
  const mid = id('m'), net = chuFn ? chuFn(ky.slice(0, n).join(''), W / 2, y, co, { mau: '#000' }) : chuMacDinh(ky.slice(0, n).join(''), W / 2, y, co, { mau: '#000', font: 'Georgia, serif' });
  const giayVao = doan(u, 0, 0.06);
  return `${lop.nen ?? ''}${lop.nv ?? ''}${lop.chu ?? ''}<defs><mask id="${mid}" maskUnits="userSpaceOnUse" x="-99999" y="-99999" width="199999" height="199999">` +
    `<rect x="-99999" y="-99999" width="199999" height="199999" fill="#fff"/>${u > 0.05 ? net : ''}</mask></defs>` +
    `<g opacity="${f(giayVao * (1 - doan(u, 0.93, 1)))}"><g transform="translate(${f(tx)},${f(ty)}) scale(${f(z)}) translate(${f(-tx)},${f(-ty)})">` +
    `<rect x="-99999" y="-99999" width="199999" height="199999" fill="${giay}" mask="url(#${mid})"/></g></g>`;
}

// • Comment drop + 15 Voice note → nhanBat: thẻ chữ bật lên (co giãn nhẹ), giữ, thu lại. Kêu gọi bình luận, tên người nói, nguồn.
export function nhanBat(u, x, y, chu, { co = 44, nen = '#fffaf0', mau = '#2a211c', vien = '#2a211c', dong2 = null } = {}) {
  const v = vaoGiuRa(u, 0.15, 0.85), s = 0.6 + 0.4 * v + 0.08 * Math.sin(Math.PI * doan(u, 0.05, 0.25));
  const w = Math.max(chu.length, dong2 ? dong2.length : 0) * co * 0.55 + co * 1.4, h = co * (dong2 ? 2.7 : 1.6);
  return `<g opacity="${f(v)}" transform="translate(${f(x)},${f(y)}) scale(${f(s)})"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(co * 0.4)}" fill="${nen}" stroke="${vien}" stroke-width="4"/>` +
    chuMacDinh(chu, 0, dong2 ? -co * 0.25 : co * 0.35, co, { mau, font: 'sans-serif' }) + (dong2 ? chuMacDinh(dong2, 0, co * 0.95, co * 0.8, { mau, font: 'sans-serif', dam: 500 }) : '') + '</g>';
}

// 09 Layer explode → noTang: khung tách thành các tấm kính theo chiều sâu (nền, nhân vật, chữ), xoay nghiêng rồi ghép lại.
// "Bóc lớp" một nhân vật hay một sự việc.
export function noTang(u, lop, { do: manh = 1, vien = '#e8f0ff' } = {}) {
  const k = Math.sin(Math.PI * muot(u)) * manh, ds = [lop.nen ?? '', lop.nv ?? '', lop.chu ?? ''];
  const s = ds.map((g, i) => {
    const sau = i - 1, sx = 1 - 0.32 * k, kx = -14 * k, tx = W / 2 + sau * 260 * k, ty = H / 2 + sau * 40 * k;
    const m = `translate(${f(tx)},${f(ty)}) skewY(${f(kx)}) scale(${f(sx)},${f(1 - 0.12 * k)}) translate(${-W / 2},${-H / 2})`;
    return `<g transform="${m}">${g}${k > 0.05 ? `<rect width="${W}" height="${H}" fill="${vien}" fill-opacity="${f(0.04 * k)}" stroke="${vien}" stroke-opacity="${f(0.8 * k)}" stroke-width="4"/>` : ''}</g>`;
  }).join('');
  return `<rect width="${W}" height="${H}" fill="#0e1412"/>${s}`;
}

// 10 Sketch words → chuPhac: nền ngả trắng giấy, một từ được vẽ nét chì từng nét rồi tô. Hợp "truyện trên giấy".
// duong: chuỗi path d của chữ (vd từ opentype: font.getPath(chu, x, y, co).toPathData()). Không có thì dùng <text> và chỉ mờ dần vào.
export function chuPhac(u, x, y, chu, { co = 260, duong = null, mau = '#3b2f28', to = '#7d2420', nen = '#f6f0e1', phuNen = 0.85 } = {}) {
  const nenV = ra(doan(u, 0, 0.15)) * (1 - doan(u, 0.88, 1)) * phuNen, net = doan(u, 0.1, 0.7), toV = doan(u, 0.6, 0.8);
  const nenR = `<rect width="${W}" height="${H}" fill="${nen}" opacity="${f(nenV)}"/>`;
  if (!duong) return nenR + chuMacDinh(chu, x, y, co, { mau, mo: f(net * (1 - doan(u, 0.88, 1))) });
  const tat = 1 - doan(u, 0.88, 1);
  return nenR + `<g opacity="${f(tat)}"><path d="${duong}" fill="${to}" opacity="${f(toV * 0.9)}"/>` +
    `<path d="${duong}" fill="none" stroke="${mau}" stroke-width="3" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${f(1 - net)}"/>` +
    `<path d="${duong}" fill="none" stroke="${mau}" stroke-width="1.5" opacity=".5" transform="translate(3,-2)" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${f(1 - doan(u, 0.15, 0.75))}"/></g>`;
}

// 11 Blade slice → chemDoi: một vệt sáng mảnh chém chéo khung, hai nửa trượt lệch dọc vết chém rồi khép lại. Nhát kiếm, một lời phán.
export function chemDoi(u, khung, { goc = -14, tach = 70, nen = '#0b0908', vet = '#fffdf4' } = {}) {
  const a = (goc * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const keo = ra(doan(u, 0, 0.2)), mo = ra(doan(u, 0.18, 0.45)) * (1 - muot(doan(u, 0.75, 1))), d = tach * mo;
  const L = 4000, cx = W / 2, cy = H / 2;
  const tren = `M${f(cx - dx * L)},${f(cy - dy * L)} L${f(cx + dx * L)},${f(cy + dy * L)} L${f(cx + dx * L - nx * L)},${f(cy + dy * L - ny * L)} L${f(cx - dx * L - nx * L)},${f(cy - dy * L - ny * L)}Z`;
  const duoi = `M${f(cx - dx * L)},${f(cy - dy * L)} L${f(cx + dx * L)},${f(cy + dy * L)} L${f(cx + dx * L + nx * L)},${f(cy + dy * L + ny * L)} L${f(cx - dx * L + nx * L)},${f(cy - dy * L + ny * L)}Z`;
  const c1 = id('c'), c2 = id('c');
  const x1 = cx - dx * 1200, y1 = cy - dy * 1200, x2 = x1 + dx * 2400 * keo, y2 = y1 + dy * 2400 * keo;
  return `<rect width="${W}" height="${H}" fill="${nen}"/><defs><clipPath id="${c1}"><path d="${tren}"/></clipPath><clipPath id="${c2}"><path d="${duoi}"/></clipPath></defs>` +
    `<g clip-path="url(#${c1})"><g transform="translate(${f(-dx * d - nx * d * 0.15)},${f(-dy * d - ny * d * 0.15)})">${khung}</g></g>` +
    `<g clip-path="url(#${c2})"><g transform="translate(${f(dx * d + nx * d * 0.15)},${f(dy * d + ny * d * 0.15)})">${khung}</g></g>` +
    `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${vet}" stroke-width="${f(3 + 3 * (1 - mo))}" opacity="${f(1 - doan(u, 0.6, 0.8))}"/>`;
}

// 12 Head stack → chongThe: các thẻ chữ bay tới chồng quanh đầu, xoay lệch nhẹ. Danh hiệu, tội danh, lời đồn chồng lên một người.
export function chongThe(u, cx, cy, the, { co = 46, nen = '#fffaf0', mau = '#7d2420', hat = 3, chuFn = chuMacDinh } = {}) {
  const rd = ngauNhien(hat), mo = 1 - doan(u, 0.85, 1);
  const s = the.map((t, i) => {
    const tre = i * 0.09, v = ra(doan(u, tre, tre + 0.3)), gx = (rd() - 0.5) * 420, gy = -60 - i * (co * 1.25) + (rd() - 0.5) * 30, xoay = (rd() - 0.5) * 16;
    const tx = cx + gx * 0.55 + (1 - v) * gx * 3, ty = cy + gy - (1 - v) * 400, w = t.length * co * 0.5 + co;
    return v <= 0 ? '' : `<g transform="translate(${f(tx)},${f(ty)}) rotate(${f(xoay * v + (1 - v) * 90)})" opacity="${f(v)}"><rect x="${f(-w / 2)}" y="${f(-co * 0.8)}" width="${f(w)}" height="${f(co * 1.5)}" rx="6" fill="${nen}" stroke="${mau}" stroke-width="3"/>${chuFn(t, 0, co * 0.32, co, { mau })}</g>`;
  }).join('');
  return { sau: '', truoc: `<g opacity="${f(mo)}">${s}</g>` };
}

// 13 Rack focus → lechNet: chuyển nét từ nền sang nhân vật (hoặc ngược). Dẫn mắt người xem sang thứ cần nhìn.
export function lechNet(u, lop, { tu = 'nen', manh = 9 } = {}) {
  const k = muot(u), mNen = tu === 'nen' ? manh * k : manh * (1 - k), mNv = tu === 'nen' ? manh * (1 - k) : manh * k, a = id('b'), b = id('b');
  return `<defs><filter id="${a}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${f(mNen)}"/></filter><filter id="${b}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f(mNv)}"/></filter></defs>` +
    `<g filter="url(#${a})">${lop.nen ?? ''}</g><g filter="url(#${b})">${lop.nv ?? ''}</g>${lop.chu ?? ''}`;
}

// 14 Banknote → tienGiay: nhân vật in kiểu khắc trong khung bầu dục của tờ tiền, hoa văn guilloche, con số đếm lên.
// Tiền, giá trị, lòng tham. Chữ trên tiền là của kênh, không chép mẫu tiền thật.
export function tienGiay(u, anh, { so = 174953, donVi = 'lượng', ten = 'NGÂN PHIẾU', mau = '#3f5a46', giay = '#dfe6d6' } = {}) {
  const v = ra(doan(u, 0, 0.12)) * (1 - doan(u, 0.9, 1)), dem = Math.round(so * ra(doan(u, 0.2, 0.75))).toLocaleString('vi-VN');
  const cx = W / 2, cy = H * 0.42, rx = 330, ry = 380, oid = id('o'), fid = id('k');
  let hoa = '';
  for (let i = 0; i < 36; i += 1) hoa += `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 60}" ry="${ry * 0.35}" fill="none" stroke="${mau}" stroke-width="1.2" opacity=".55" transform="rotate(${i * 5},${cx},${cy})"/>`;
  for (const [gx, gy] of [[260, 200], [W - 260, 200], [260, H - 200], [W - 260, H - 200]]) for (let i = 0; i < 14; i += 1) hoa += `<circle cx="${gx}" cy="${gy}" r="${30 + i * 5}" fill="none" stroke="${mau}" stroke-width="1" opacity=".5" stroke-dasharray="${2 + (i % 3)} 3"/>`;
  const h = ry * 2.1, w = h * anh.tl;
  const chan = `<defs><clipPath id="${oid}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>` +
    `<filter id="${fid}"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="discrete" tableValues="0.15 0.4 0.7 0.95"/><feFuncG type="discrete" tableValues="0.2 0.45 0.72 0.95"/><feFuncB type="discrete" tableValues="0.17 0.4 0.68 0.92"/></feComponentTransfer></filter>` +
    `<pattern id="${fid}l" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="2" fill="${mau}" opacity=".35"/></pattern></defs>`;
  return `<g opacity="${f(v)}">${chan}<rect width="${W}" height="${H}" fill="${giay}"/><rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${mau}" stroke-width="10"/>${hoa}` +
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#eef2e8" stroke="${mau}" stroke-width="8"/>` +
    `<g clip-path="url(#${oid})"><image href="${anh.uri}" x="${f(cx - w / 2)}" y="${f(cy - ry * 0.85)}" width="${f(w)}" height="${f(h)}" filter="url(#${fid})"/><rect width="${W}" height="${H}" fill="url(#${fid}l)"/></g>` +
    chuMacDinh(ten, cx, 120, 64, { mau, font: 'Georgia, serif' }) +
    `<rect x="${cx - 520}" y="${H - 250}" width="1040" height="170" fill="#f3f5ee" stroke="${mau}" stroke-width="5"/>` +
    chuMacDinh(`${dem} ${donVi}`, cx, H - 135, 110, { mau: '#1d2a20', font: 'Georgia, serif' }) + '</g>';
}

// 16 Impact frame → khungVa: khung truyện tranh đen trắng: nhân vật tách hai sắc độ, tia tốc độ toả từ tâm, chữ to dưới đáy, rung.
// Khoảnh khắc va chạm: nhát kiếm trúng, sự thật lộ ra. Giữ ngắn (0,4–0,7 giây).
export function khungVa(u, anh, o, { chu = 'KIẾM!', nguong = 0.3, hat = 11, yChu = H - 60 } = {}) {
  const rd = ngauNhien(hat), rung = 14 * (1 - doan(u, 0, 0.4)), dx = rung * Math.sin(u * 90), dy = rung * Math.cos(u * 70), fid = id('v');
  const cx = o.x + o.w / 2, cy = o.y + o.h * 0.3;
  let tia = '';
  for (let i = 0; i < 90; i += 1) {
    const a = rd() * Math.PI * 2, r0 = 380 + rd() * 200, b = 0.004 + rd() * 0.012;
    tia += `<path d="M${f(cx + r0 * Math.cos(a))},${f(cy + r0 * Math.sin(a))} L${f(cx + 3000 * Math.cos(a - b))},${f(cy + 3000 * Math.sin(a - b))} L${f(cx + 3000 * Math.cos(a + b))},${f(cy + 3000 * Math.sin(a + b))}Z" fill="#000"/>`;
  }
  const t = (nguong - 0.5) * 2;
  return `<defs><filter id="${fid}"><feColorMatrix type="matrix" values=".3 .59 .11 0 ${-t} .3 .59 .11 0 ${-t} .3 .59 .11 0 ${-t} 0 0 0 1 0"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/></feComponentTransfer></filter></defs>` +
    `<g transform="translate(${f(dx)},${f(dy)})"><rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#fff"/>${tia}${veAnh(anh, o, `filter="url(#${fid})"`)}` +
    `<g transform="translate(${W / 2},${yChu}) scale(${f(1 + 0.15 * (1 - ra(doan(u, 0, 0.3))))})" stroke="#fff" stroke-width="26" paint-order="stroke" stroke-linejoin="round">${chuMacDinh(chu, 0, 0, 220, { mau: '#000', font: 'Impact, Arial Black, sans-serif', dam: 900 })}</g></g>`;
}

// 17 Dolly zoom → dollyZoom: nhân vật đứng yên, nền phóng ra (hoặc thu vào) quanh tâm. Choáng, nhận ra điều gì đó.
export function dollyZoom(u, lop, { manh = 0.45, tam = [W / 2, H * 0.4], huong = 1 } = {}) {
  const k = muot(u), z = huong > 0 ? 1 + manh * k : 1 + manh * (1 - k), [tx, ty] = tam;
  return `<g transform="translate(${tx},${ty}) scale(${f(z)}) translate(${-tx},${-ty})">${lop.nen ?? ''}</g>${lop.nv ?? ''}${lop.chu ?? ''}`;
}

// 18 Press front → baoChi: trang nhất (hay cáo thị) đập vào khung: tiêu đề to, ảnh in chấm (halftone) ở giữa, hai cột chữ.
// Một sự kiện "lên báo", tổng kết. Với truyện cổ nên đổi thành cáo thị, bảng vàng.
export function baoChi(u, anh, { tieuDe = 'TIN TRANG NHẤT', phu = 'một sự kiện làm thay đổi tất cả', trai = [], phai = [], giay = '#efe7d6', muc = '#1a1714', o = 9 } = {}) {
  const v = ra(doan(u, 0, 0.25)), s = 1.25 - 0.25 * v, xoay = -6 * (1 - v), mo = doan(u, 0, 0.08) * (1 - doan(u, 0.9, 1));
  const px = 600, py = 330, pw = 720, ph = 650;
  let cham = '';
  const hang = Math.floor(ph / o), cot = Math.floor(pw / o), hInh = ph * 1.25, wInh = hInh * anh.tl, x0 = px + (pw - wInh) / 2;
  for (let r = 0; r < hang; r += 1) for (let c = 0; c < cot; c += 1) {
    const X = px + c * o + o / 2, Y = py + r * o + o / 2, sx = (X - x0) / wInh, sy = (Y - py) / hInh;
    let toi = 0;
    if (sx >= 0 && sx <= 1 && sy <= 1) { const p = diem(anh, sx, sy); toi = p[3] < 128 ? 0 : 0.08 + 0.92 * (1 - doSang(p)); }
    const r0 = (o / 2) * Math.sqrt(toi) * 1.15;
    if (r0 > 0.6) cham += `<circle cx="${X}" cy="${Y}" r="${f(r0)}"/>`;
  }
  const cot2 = (ds, x) => ds.map((d, i) => chuMacDinh(d, x, 470 + i * 44, 28, { mau: muc, canh: 'start', font: 'Georgia, serif', dam: 400, nghieng: i % 3 === 0 })).join('');
  return `<g opacity="${f(mo)}" transform="translate(${W / 2},${H / 2}) rotate(${f(xoay)}) scale(${f(s)}) translate(${-W / 2},${-H / 2})">` +
    `<rect x="80" y="20" width="${W - 160}" height="${H - 20}" fill="${giay}"/>` + chuMacDinh(tieuDe, W / 2, 150, 120, { mau: muc, font: 'Georgia, serif' }) +
    chuMacDinh(phu, W / 2, 235, 60, { mau: muc, font: 'Georgia, serif', dam: 400, nghieng: true }) +
    `<line x1="120" y1="290" x2="${W - 120}" y2="290" stroke="${muc}" stroke-width="3"/><rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="${giay}" stroke="${muc}" stroke-width="2"/>` +
    `<g fill="${muc}">${cham}</g>${cot2(trai, 140)}${cot2(phai, px + pw + 40)}</g>`;
}

// 19 Paper tear → xeGiay: khung xé dọc theo đường răng cưa, hai nửa xoay ra hai bên, cảnh sau lộ ra. Chuyển phần, đổi thời.
export function xeGiay(u, khungA, khungB, { hat = 5, mep = '#f7f1e3' } = {}) {
  const rd = ngauNhien(hat), k = vao(doan(u, 0.1, 0.9)), pts = [];
  for (let y = -40; y <= H + 40; y += 28) pts.push([W / 2 + (rd() - 0.5) * 70 + Math.sin(y / 90) * 40, y]);
  const rang = pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L');
  const trai = `M-50,-50 L${rang} L-50,${H + 50}Z`, phai = `M${W + 50},-50 L${rang} L${W + 50},${H + 50}Z`, c1 = id('x'), c2 = id('x');
  const net = `<path d="M${rang}" fill="none" stroke="${mep}" stroke-width="10" stroke-linejoin="round"/>`;
  const nua = (c, dau) => `<g transform="translate(${f(dau * 1300 * k)},${f(80 * k)}) rotate(${f(dau * 8 * k)},${W / 2},${H})"><g clip-path="url(#${c})">${khungA}</g><g clip-path="url(#${c})">${net}</g></g>`;
  return `${khungB}<defs><clipPath id="${c1}"><path d="${trai}"/></clipPath><clipPath id="${c2}"><path d="${phai}"/></clipPath></defs>${nua(c1, -1)}${nua(c2, 1)}`;
}

// 20 Blow away → tanBien: nhân vật tan thành hạt bay theo gió từ một bên, để lại cảnh trống. Chết, biến mất, "như chưa từng có".
export function tanBien(u, anh, o, { huong = 1, o: co = 6, gio = 520, hat = 9 } = {}) {
  const rd = ngauNhien(hat), cot = Math.floor(o.w / co), hang = Math.floor(o.h / co), lan = 0.55;
  // mặt tan: hạt ở phía ngược gió (huong=1: bên trái) đi trước; mỗi hàng lệch một chút cho mép rách
  const lech = Array.from({ length: hang }, () => (rd() - 0.5) * 0.12);
  const batDau = (c, r) => { const t = huong > 0 ? c / cot : 1 - c / cot; return t * (1 - lan) * 0.9 + lech[r] + 0.05; };
  let hatS = '';
  const bien = [];
  for (let r = 0; r < hang; r += 1) {
    let xb = huong > 0 ? o.w : 0;
    for (let c = 0; c < cot; c += 1) {
      const t0 = batDau(c, r), d = (u - t0) / lan, rr = rd(), rr2 = rd();
      if (d <= 0) { if (huong > 0) xb = Math.min(xb, c * co); else xb = Math.max(xb, (c + 1) * co); continue; }
      const p = diem(anh, (c + 0.5) / cot, (r + 0.5) / hang);
      if (p[3] < 128 || d >= 1) continue;
      const e = Math.pow(d, 1.6), x = o.x + c * co + huong * (gio * (0.6 + rr)) * e, y = o.y + r * co - (60 + 220 * rr2) * e + 30 * Math.sin(d * 6 + rr * 9);
      hatS += `<rect x="${f(x)}" y="${f(y)}" width="${f(co * (1 - 0.6 * d))}" height="${f(co * (1 - 0.6 * d))}" fill="rgb(${p[0]},${p[1]},${p[2]})" opacity="${f(1 - d)}"/>`;
    }
    bien.push(xb);
  }
  // phần chưa tan: ảnh thật, cắt theo mép từng hàng
  const cid = id('t');
  const da = bien.map((xb, r) => huong > 0 ? `M${f(o.x + xb)},${f(o.y + r * co)} H${f(o.x + o.w + 5)} V${f(o.y + (r + 1) * co + 0.5)} H${f(o.x + xb)}Z` : `M${f(o.x - 5)},${f(o.y + r * co)} H${f(o.x + xb)} V${f(o.y + (r + 1) * co + 0.5)} H${f(o.x - 5)}Z`).join('');
  return `<defs><clipPath id="${cid}"><path d="${da}"/></clipPath></defs><g clip-path="url(#${cid})">${veAnh(anh, o)}</g>${hatS}`;
}

/**
 * Tìm điểm nằm sâu nhất trong nét chữ (chỗ nét dày nhất) để lanVaoChu lao vào: lao vào khoảng trống thì giấy phủ kín khung.
 * netSvg: SVG của chữ (màu đen) đúng toạ độ sẽ vẽ. Chạy một lần cho mỗi chữ.
 */
export async function tamNet(sharp, netSvg, { tl = 4 } = {}) {
  const w = W / tl, h = H / tl;
  const px = await sharp(Buffer.from(`<svg width="${w}" height="${h}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="#fff"/>${netSvg}</svg>`)).greyscale().raw().toBuffer();
  const den = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[y * w + x] < 128;
  let tot = [W / 2, H / 2], sau = -1;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    if (!den(x, y)) continue;
    let r = 1;
    while (r < 40 && den(x + r, y) && den(x - r, y) && den(x, y + r) && den(x, y - r) && den(x + r * 0.7 | 0, y + r * 0.7 | 0) && den(x - r * 0.7 | 0, y - r * 0.7 | 0)) r += 1;
    if (r > sau) { sau = r; tot = [x * tl, y * tl]; }
  }
  return tot;
}

/**
 * Danh mục. so: số thứ tự trong video mẫu "20 Claude Effects in 20 Secs" (0 = thẻ không đánh số); goc: tên gốc;
 * ham: tên hàm; loai: lop | thay-nv | khung | chu; hop: kiểu kênh hợp (truyen = kể truyện bằng hình vẽ, giai-thich =
 * kênh giải thích/kiến thức, nguoi-that = có người thật quay, intro-ket = mở/kết video); can: thứ hàm cần.
 */
export const DANH_MUC = [
  { so: 1, goc: 'Live cursor', ham: 'conTro', loai: 'lop', hop: ['giai-thich', 'nguoi-that', 'intro-ket'], can: 'ô nhân vật' },
  { so: 2, goc: 'Clone row', ham: 'nhanBan', loai: 'lop', hop: ['truyen', 'nguoi-that'], can: 'ảnh trong suốt' },
  { so: 3, goc: 'Day dial', ham: 'matDongHo', loai: 'lop', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: '' },
  { so: 4, goc: 'Predict keys', ham: 'goChu', loai: 'chu', hop: ['giai-thich', 'nguoi-that'], can: '' },
  { so: 5, goc: 'Orbit ring', ham: 'vongChu', loai: 'lop', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt' },
  { so: 6, goc: 'Code body', ham: 'thanChu', loai: 'thay-nv', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt (điểm ảnh)' },
  { so: 7, goc: 'Post wall', ham: 'tuongO', loai: 'lop', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'ảnh nhỏ cho ô (tuỳ chọn)' },
  { so: 8, goc: 'Letter dive', ham: 'lanVaoChu', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'tamNet()' },
  { so: 0, goc: 'Comment drop', ham: 'nhanBat', loai: 'chu', hop: ['intro-ket', 'giai-thich', 'nguoi-that'], can: '' },
  { so: 9, goc: 'Layer explode', ham: 'noTang', loai: 'khung', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'lớp nen/nv/chu' },
  { so: 10, goc: 'Sketch words', ham: 'chuPhac', loai: 'chu', hop: ['truyen', 'giai-thich'], can: 'đường nét chữ (opentype)' },
  { so: 11, goc: 'Blade slice', ham: 'chemDoi', loai: 'khung', hop: ['truyen', 'nguoi-that'], can: '' },
  { so: 12, goc: 'Head stack', ham: 'chongThe', loai: 'lop', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: '' },
  { so: 13, goc: 'Rack focus', ham: 'lechNet', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'lớp nen/nv' },
  { so: 14, goc: 'Banknote', ham: 'tienGiay', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'ảnh trong suốt' },
  { so: 15, goc: 'Voice note', ham: 'nhanBat', loai: 'chu', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: '' },
  { so: 16, goc: 'Impact frame', ham: 'khungVa', loai: 'thay-nv', hop: ['truyen', 'nguoi-that'], can: 'ảnh trong suốt' },
  { so: 17, goc: 'Dolly zoom', ham: 'dollyZoom', loai: 'khung', hop: ['truyen', 'nguoi-that'], can: 'lớp nen/nv' },
  { so: 18, goc: 'Press front', ham: 'baoChi', loai: 'khung', hop: ['giai-thich', 'nguoi-that', 'truyen'], can: 'ảnh trong suốt (điểm ảnh)' },
  { so: 19, goc: 'Paper tear', ham: 'xeGiay', loai: 'khung', hop: ['truyen', 'giai-thich', 'nguoi-that'], can: 'hai khung' },
  { so: 20, goc: 'Blow away', ham: 'tanBien', loai: 'thay-nv', hop: ['truyen', 'nguoi-that'], can: 'ảnh trong suốt (điểm ảnh)' },
];
/** Các hiệu ứng hợp một kiểu kênh. */
export const hopVoi = (kieu) => DANH_MUC.filter((d) => d.hop.includes(kieu));
