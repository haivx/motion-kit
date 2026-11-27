# motion-kit

Kho hiệu ứng chuyển động dùng chung cho các dự án video dựng bằng code: SVG từng khung → sharp → ffmpeg. Gồm:

- `src/hieu-ung.mjs`: 20 hiệu ứng (hàm thuần, u ∈ 0..1 → SVG), kèm `DANH_MUC` có nhãn kiểu kênh.
- `DANH-MUC.md`: mỗi hiệu ứng làm gì, hợp kiểu kênh nào, hợp với lời kiểu nào.
- `scripts/thu.mjs` (lệnh `motion-kit-thu`): tờ thử và video thử bằng ảnh nhân vật của bạn.
- `skill/hieu-ung/`: skill Claude Code để chọn và gắn hiệu ứng.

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
pnpm test
```

## Nguồn

Các hiệu ứng học kỹ thuật từ video "20 Claude Effects in 20 Secs" (Skill Stack Store, 15/11/2026). Không dùng hình, người hay chữ của video gốc.

## Thay đổi

- 0.1.0 (27/11/2026): 20 hiệu ứng đầu tiên, nhãn kiểu kênh, lệnh thử, skill `hieu-ung`.
