# motion-kit

Kho hiệu ứng chuyển động dùng chung cho các dự án video dựng bằng code: SVG từng khung → sharp → ffmpeg. Gồm:

- `src/`: hiệu ứng (hàm thuần, u ∈ 0..1 → SVG). `nen-tang.mjs` (khung, nhịp, ảnh), `bo-1.mjs` và `bo-2.mjs` (mỗi bộ học từ một video mẫu), `hieu-ung.mjs` gom lại kèm `DANH_MUC` có nhãn kiểu kênh. Khung mặc định 1920×1080; video dọc gọi `datKhung(1080, 1920)`.
- `DANH-MUC.md`: mỗi hiệu ứng làm gì, hợp kiểu kênh nào, hợp với lời kiểu nào.
- `scripts/thu.mjs` (lệnh `motion-kit-thu`): tờ thử và video thử bằng ảnh nhân vật của bạn.
- `skill/hieu-ung/`: skill Claude Code để chọn và gắn hiệu ứng.
- `docs/CONG-CU.md`: đánh giá 20 repo công cụ ngoài (Remotion, Satori, GSAP, Lottie…) và nên đi tiếp thế nào.

## Cài vào một dự án

```sh
pnpm add github:haivx/motion-kit
pnpm approve-builds   # nếu pnpm hỏi về sharp
```

Repo riêng tư: máy cần quyền đọc GitHub (`gh auth login` hoặc khoá SSH).

```js
import * as HU from 'motion-kit';
console.log(HU.hopVoi('truyen').map((d) => d.ham));
```

## Cài skill cho Claude Code

Một trong hai cách:

- **Mọi dự án trên máy:** `mkdir -p ~/.claude/skills && ln -s "$(pwd)/node_modules/motion-kit/skill/hieu-ung" ~/.claude/skills/hieu-ung`. Hoặc chép thư mục nếu không muốn liên kết.
- **Một dự án:** chép `skill/hieu-ung/` vào `.claude/skills/` của dự án, rồi thêm phần luật riêng của dự án vào đó.

## Thử

```sh
pnpm install
node scripts/thu.mjs --nv nhan-vat.png --nen nen.jpg --font font.ttf --hop truyen --video
node scripts/thu.mjs --nv nhan-vat.png --bo 2 --doc        # chỉ bộ 2, khung dọc 9:16
pnpm test
```

## Nguồn

Các hiệu ứng học kỹ thuật từ hai video: "20 Claude Effects in 20 Secs" (Skill Stack Store, 15/11/2026) và "20 Video Effects Created by Claude" (Taki Wong, 20/10/2026). Không dùng hình, người hay chữ của video gốc.

## Thay đổi

- 0.2.0 (27/11/2026): bộ 2 (18 hàm mới: vòng biểu tượng, khung ứng dụng, khung thoát, zoom giật, danh sách tick, tít báo, cổng tròn, biểu đồ, phòng thu, nhãn dán, bìa tạp chí, kính lỏng, zoom xuyên, phông xanh, vỡ kính, zoom số, phụ đề từng chữ, nhãn tên). Chia mã thành nen-tang / bo-1 / bo-2; `datKhung` cho video dọc; `DANH_MUC` thêm trường `bo`; lệnh thử thêm `--bo`, `--doc`. Đánh giá công cụ ngoài ở `docs/CONG-CU.md`.
- 0.1.0 (27/11/2026): 20 hiệu ứng đầu tiên, nhãn kiểu kênh, lệnh thử, skill `hieu-ung`.
