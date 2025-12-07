# 现场演示手册（面试快速脚本）

## 1. 启动与配置
- 环境变量（`.env.local`）：
  - `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`、`NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=files`
- 开发启动：`npm run dev`（已禁用 Turbopack）
- 远程图片：`next.config.ts:14-31` 已允许 Supabase public 对象主机

## 2. 登录演示（OTP）
- 页面：`/sign-in`（`components/AuthForm.tsx`）
- 步骤：输入邮箱 → 收到 6 位验证码 → 弹窗输入 → 登录成功
- 服务端：
  - 发送 OTP `lib/actions/user.actions.ts:23-39`
  - 验证 OTP `lib/actions/user.actions.ts:61-84`
  - 会话与用户绑定 `lib/actions/user.actions.ts:85-107`

## 3. Dashboard（空间与最近文件）
- 页面：`app/(root)/page.tsx:11-81`
- 展示：总空间使用率、各类型卡片（Documents/Images/Media/Others）
- 数据：`getTotalSpaceUsed` 与 `getFiles`

## 4. 类型页 + 搜索与排序
- 页面：`app/(root)/[type]/page.tsx:1-48`
- 操作：选择类型、输入关键字、调整排序 → 列表即时更新

## 5. 文件上传/重命名/共享/删除
- 上传：
  - 安全对象键生成与上传 `lib/actions/file.actions.ts:13-41`
  - 插入元数据并刷新 `revalidatePath`
- 重命名/共享/删除：
  - `renameFile`、`updateFileUsers`、`deleteFile` `lib/actions/file.actions.ts:91-153`
- 详情与共享弹窗：`components/ActionsModalContent.tsx`
- 操作入口：下拉菜单 `components/ActionDropdown.tsx`

## 6. 下载与图片展示
- 公共对象 URL 拼装：`lib/utils.ts:153-168`
- next/image 主机允许：`next.config.ts:14-31`

## 7. 常见问题速修
- 邮件变 Magic Link：检查 Email Templates，保留 `{{ .Token }}`，移除 `{{ .ConfirmationURL }}`
- 上传报 Invalid key：已使用安全对象键；若仍异常，清洗原始文件名或限制长度
- 无法显示图片：确认 `NEXT_PUBLIC_SUPABASE_URL` 正确，远程图像配置已包含 `/storage/v1/object/public/**`

## 8. 复盘总结
- SSR + Server Actions 的收益与边界
- RLS 与私有桶签名 URL 的安全策略
- 后续优化路线：审计日志/版本历史/断点续传/更细粒度权限
