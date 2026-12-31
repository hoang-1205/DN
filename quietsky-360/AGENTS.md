# Quy tắc code của nhóm

- Next.js App Router, TypeScript strict, SCSS Modules.
- Không dùng `any`, kiểu dữ liệu đặt trong `types/`.
- Màu, cỡ chữ, khoảng cách lấy trong `styles/`, không ghi cứng. Không viết inline style.
- Tên class theo BEM. Ảnh dùng `next/image`, link nội bộ dùng `next/link`.
- Trước khi commit: `npx tsc --noEmit`, `npm run lint`, `npm test`, xem ở 375 / 768 / 1440px.
- Không sửa thẳng `main`. Nhánh: `nhu`, `truc`, `hoang`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
