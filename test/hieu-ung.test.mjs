// Mỗi hiệu ứng trong DANH_MUC chạy được ở đầu, giữa, cuối và trả SVG không rỗng (không cần sharp: ảnh giả 4×4).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as HU from '../src/hieu-ung.mjs';

const pw = 4, ph = 4, px = Buffer.alloc(pw * ph * 4, 200);
const anh = { uri: 'data:image/png;base64,', tl: 0.5, px, pw, ph };
const o = HU.oChan(anh, 960, 1060, 800);
const lop = { nen: '<rect width="1920" height="1080" fill="#888"/>', nv: HU.veAnh(anh, o), chu: '' };
const khung = lop.nen + lop.nv;
const GOI = {
  conTro: (u) => HU.conTro(u, o), nhanBan: (u) => HU.nhanBan(u, anh, o), matDongHo: (u) => HU.matDongHo(u, 960, 400, 300),
  goChu: (u) => HU.goChu(u, 'thử'), vongChu: (u) => HU.vongChu(u, 960, 300, 300, 80, 'VÒNG'), thanChu: (u) => HU.thanChu(u, anh, o),
  tuongO: (u) => HU.tuongO(u), lanVaoChu: (u) => HU.lanVaoChu(u, lop, 'chữ'), nhanBat: (u) => HU.nhanBat(u, 960, 900, 'nhãn'),
  noTang: (u) => HU.noTang(u, lop), chuPhac: (u) => HU.chuPhac(u, 960, 300, 'chữ'), chemDoi: (u) => HU.chemDoi(u, khung),
  chongThe: (u) => HU.chongThe(u, 960, 300, ['a', 'b']), lechNet: (u) => HU.lechNet(u, lop), tienGiay: (u) => HU.tienGiay(u, anh),
  khungVa: (u) => HU.khungVa(u, anh, o), dollyZoom: (u) => HU.dollyZoom(u, lop), baoChi: (u) => HU.baoChi(u, anh),
  xeGiay: (u) => HU.xeGiay(u, khung, lop.nen), tanBien: (u) => HU.tanBien(u, anh, o),
};
const chuoi = (r) => (typeof r === 'string' ? r : r.sau + r.truoc);

test('mọi hàm trong DANH_MUC đều có và có lời gọi thử', () => {
  for (const d of HU.DANH_MUC) { assert.equal(typeof HU[d.ham], 'function', d.ham); assert.ok(GOI[d.ham], `thiếu lời gọi thử cho ${d.ham}`); }
});
test('mỗi hiệu ứng trả SVG ở u = 0, 0.5, 1', () => {
  for (const [ten, g] of Object.entries(GOI)) for (const u of [0, 0.5, 1]) assert.equal(typeof chuoi(g(u)), 'string', `${ten} u=${u}`);
  for (const [ten, g] of Object.entries(GOI)) assert.ok(chuoi(g(0.5)).length > 0, `${ten} rỗng ở giữa`);
});
test('nhịp: vaoGiuRa lên 1 và về 0, doan kẹp trong 0..1', () => {
  assert.equal(HU.vaoGiuRa(0), 0); assert.equal(HU.vaoGiuRa(0.5), 1); assert.ok(HU.vaoGiuRa(1) < 1e-9);
  assert.equal(HU.doan(-1, 0, 1), 0); assert.equal(HU.doan(2, 0, 1), 1);
});
test('hopVoi lọc theo kiểu kênh', () => {
  assert.ok(HU.hopVoi('truyen').some((d) => d.ham === 'tanBien'));
  assert.ok(!HU.hopVoi('truyen').some((d) => d.ham === 'goChu'));
});
