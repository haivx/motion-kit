// motion-kit · nền tảng chung: kích thước khung, nhịp, số ngẫu nhiên lặp lại được, chữ mặc định, ảnh nhân vật.
// Không import gì: sharp truyền vào napAnh().

/** Kích thước khung logic. Đổi bằng datKhung(1080, 1920) cho video dọc 9:16 (mọi hàm đọc W, H lúc gọi). */
export let W = 1920, H = 1080;
export const datKhung = (w, h) => { W = w; H = h; };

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

export const f = (v) => (+v).toFixed(1);
let _id = 0;
export const id = (t) => `hu${t}${++_id}`;
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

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
export const diem = (anh, sx, sy) => {
  const x = Math.min(anh.pw - 1, Math.max(0, Math.floor(sx * anh.pw))), y = Math.min(anh.ph - 1, Math.max(0, Math.floor(sy * anh.ph)));
  const i = (y * anh.pw + x) * 4;
  return [anh.px[i], anh.px[i + 1], anh.px[i + 2], anh.px[i + 3]];
};
export const doSang = ([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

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

