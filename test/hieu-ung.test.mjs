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
  // bộ 2
  vongVat: (u) => HU.vongVat(u, 960, 300, 400, 80), khungUngDung: (u) => ['chat', 'dung-phim', 'dien-thoai'].map((kieu) => HU.khungUngDung(u, khung, { kieu })).join(''),
  khungThoat: (u) => HU.khungThoat(u, lop), zoomGiat: (u) => HU.zoomGiat(u, khung), danhSachTick: (u) => HU.danhSachTick(u, 100, 100, ['a', 'b', 'c'], { dem: 20, cot: 2 }),
  baoTin: (u) => HU.baoTin(u, ['TIN A', 'TIN B']), congTron: (u) => HU.congTron(u, khung, lop.nen), duongTang: (u) => HU.duongTang(u), phongThu: (u) => HU.phongThu(u),
  danNhan: (u) => HU.danNhan(u, anh, o), biaBao: (u) => HU.biaBao(u, lop), kinhLong: (u) => HU.kinhLong(u, khung), zoomXuyen: (u) => HU.zoomXuyen(u, khung, lop.nen),
  nenXanh: (u) => HU.nenXanh(u, lop, lop.nen), voKinh: (u) => HU.voKinh(u, khung, lop.nen), zoomSo: (u) => HU.zoomSo(u, khung),
  phuDeTu: (u) => HU.phuDeTu(u, [{ chu: 'một', tu: 0, den: 0.6 }, { chu: 'hai', tu: 0.6, den: 1.01 }]), nhanTen: (u) => HU.nhanTen(u, 3, 'Tên', 20),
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
test('datKhung đổi kích thước khung cho mọi hàm (video dọc)', () => {
  HU.datKhung(1080, 1920);
  assert.equal(HU.W, 1080); assert.equal(HU.H, 1920);
  assert.match(HU.duongTang(0.5).sau, /width="1080" height="1920"/);
  HU.datKhung(1920, 1080);
});
test('phuDeTu chỉ hiện chữ đang đọc', () => {
  const ds = [{ chu: 'một', tu: 0, den: 1 }, { chu: 'hai', tu: 1, den: 2 }];
  assert.match(HU.phuDeTu(1.5, ds), /hai/); assert.doesNotMatch(HU.phuDeTu(1.5, ds), /một/); assert.equal(HU.phuDeTu(3, ds), '');
});
