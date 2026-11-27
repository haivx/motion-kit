# Công cụ ngoài: 20 repo trong danh sách gợi ý

Nguồn: danh sách trong bình luận của một video TikTok về "remotion claude code" (người dùng chụp ngày 27/11/2026, dòng 1 bị che, chỉ thấy chữ "…skills" và nhãn "RS" trên màn hình video, nên đoán là Remotion Skills). Đánh giá dưới đây nhìn từ cách dựng của motion-kit: **Node, SVG từng khung → sharp → ffmpeg, không trình duyệt**. Thông tin về repo đọc ngày 27/11/2026.

## Kết luận ngắn

- **Dùng được ngay, không đổi cách dựng:** Satori (dàn chữ và khối bằng CSS ra SVG), SVGO (tối ưu SVG tĩnh), FFmpeg (đang dùng).
- **Cần đổi sang dựng bằng trình duyệt hoặc React (Remotion):** GSAP, Anime.js, Motion, Rive, dotLottie, Motion Canvas, three.js, React Three Fiber, Drei, Rapier, Postprocessing, Howler, Mediabunny. Đây là quyết định kiến trúc, không nên thêm lẻ từng cái.
- **Skill cho agent:** chỉ có ích khi dùng đúng thư viện đó: Remotion Skills đi với Remotion, GSAP Skills đi với GSAP. Motion AI Kit dành cho Motion trên giao diện web.

## Từng repo

| # | Repo | Là gì | Với motion-kit |
|---|---|---|---|
| 1 | remotion-dev/skills (đoán) | Bộ skill chính thức của Remotion cho Claude Code, Codex, Cursor. Cài bằng `npx skills add remotion-dev/skills` | Chỉ dùng khi dự án dựng bằng Remotion |
| 2 | motiondivision/ai-kit | Plugin Cursor cho thư viện Motion: lời khuyên về chuyển động, tra tài liệu Motion, tạo spring CSS. Agent khác cài bằng `npx motion-ai` (cài skill và một máy chủ MCP miễn phí). Bản Motion+ trả phí | Dành cho giao diện web, không cho dựng video |
| 3 | greensock/gsap-skills | Skill chính thức của GSAP: core, timeline, scrolltrigger, plugin, React. MIT. Cài `/plugin marketplace add greensock/gsap-skills` | Chỉ dùng khi dựng bằng GSAP trong trình duyệt |
| 4 | svg/svgo | Tối ưu và rút gọn tệp SVG | Dùng cho SVG tĩnh của kênh (biểu tượng, hoa văn). Không cần cho SVG từng khung |
| 5 | vercel/satori | Đổi HTML và CSS (flexbox, grid, gradient, transform, filter) thành chuỗi SVG; chạy trong Node; nhúng font. Không có chuyển động. MPL-2.0 | **Nên thử.** Thay việc tự tính toạ độ cho các khối nhiều chữ (bìa báo, trang báo, danh sách, thẻ tên): Satori dàn chữ, motion-kit lo chuyển động |
| 6 | greensock/GSAP | Thư viện chuyển động cho web, có timeline và nhiều plugin | Cần trình duyệt. Trong Remotion phải tua theo khung |
| 7 | juliangarnier/anime | Thư viện chuyển động nhẹ cho web | Như GSAP |
| 8 | motiondivision/motion | Thư viện chuyển động cho React và JS | Như GSAP |
| 9 | rive-app/rive-wasm | Chạy hoạt hình Rive (có máy trạng thái) bằng WASM trên canvas | Cần trình duyệt hoặc canvas. Hợp để chèn nhân vật hay biểu tượng do người thiết kế làm sẵn |
| 10 | LottieFiles/dotlottie-web | Chạy hoạt hình Lottie (.lottie, .json) trên canvas | Như Rive. Kho hiệu ứng làm sẵn rất lớn (khói, lửa, lấp lánh); giấy phép tính theo từng tệp |
| 11 | remotion-dev/remotion | Dựng video bằng React: mỗi khung là một component, xuất bằng Chrome không giao diện. Có gói cho Lottie, three.js, phụ đề | Hướng nâng cấp lớn nhất (xem dưới). **Có giấy phép riêng**: công ty phải trả phí theo mức dùng; đọc trang giá trước khi dùng cho kênh kiếm tiền |
| 12 | motion-canvas/motion-canvas | Thư viện TypeScript và trình biên tập để làm video giải thích bằng code | Cũng dựng bằng trình duyệt. Mạnh ở sơ đồ và chữ chạy theo lời |
| 13 | mrdoob/three.js | Đồ hoạ 3D trên web | Cần trình duyệt. Trong Remotion qua gói three |
| 14 | pmndrs/react-three-fiber | three.js viết bằng React | Đi cùng Remotion |
| 15 | pmndrs/drei | Bộ thành phần dựng sẵn cho R3F | Đi cùng R3F |
| 16 | pmndrs/react-three-rapier | Mô phỏng vật lý cho R3F | Đi cùng R3F (vỡ, rơi, va chạm thật) |
| 17 | pmndrs/react-postprocessing | Hậu kỳ cho R3F: bloom, nhiễu hạt, quang sai | Đi cùng R3F |
| 18 | goldfire/howler.js | Phát âm thanh trên web | Không cần: dựng offline trộn tiếng bằng ffmpeg |
| 19 | Vanilagy/mediabunny | Đọc, ghi, chuyển đổi MP4, WebM, MP3… bằng TypeScript thuần; chạy trong trình duyệt, và trong Node qua `@mediabunny/server`. MPL-2.0 | Có ffmpeg rồi thì chưa cần. Có ích khi muốn xuất video ngay trong trình duyệt |
| 20 | FFmpeg/FFmpeg | Bộ công cụ xử lý video và âm thanh | Đang dùng |

## Nên đi tiếp thế nào

1. **Satori trước**, vì nó vừa khít cách dựng hiện tại: viết khối chữ bằng JSX và CSS, ra SVG, rồi motion-kit đặt vào khung và cho chuyển động. Các hiệu ứng nặng chữ (`baoChi`, `biaBao`, `baoTin`, `danhSachTick`) sẽ đỡ tính toạ độ tay và xuống dòng đúng.
2. **Remotion là quyết định riêng**, nên cân nhắc khi bắt đầu kênh có người thật quay. Chèn video quay thật, phụ đề theo lời, Lottie và 3D đều dễ hơn nhiều so với dựng SVG bằng Node. Đổi lại: phụ thuộc Chrome, dựng chậm hơn, và vướng giấy phép. Hàm của motion-kit trả chuỗi SVG nên vẫn đặt được vào một component Remotion, không phải viết lại.
3. Với các kênh dùng nhân vật vẽ trên nền trong suốt (như faceless-studio), cách dựng hiện tại vẫn đủ. Chỉ thêm Lottie khi cần hiệu ứng thiên nhiên làm sẵn mà vẽ bằng code không đẹp.
