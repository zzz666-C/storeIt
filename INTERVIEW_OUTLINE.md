# 登录与注册功能代码总览（Store It）

## 功能综述
- 登录与注册统一由一个表单组件承载，使用 OTP（邮箱一次性密码）完成会话创建。
- 注册：创建用户基础信息（`users`表）并发送 OTP；登录：直接发送 OTP；用户在 OTP 弹窗输入验证码后创建会话并同步 `account_id`。
- 会话与数据访问使用 Supabase（SSR 客户端 + Admin 客户端）。

          
**页面与组件**
- 登录页渲染：`app/(auth)/sign-in/page.tsx:1-2` 使用复用组件 `AuthForm`，传入 `type="sign-in"`
- 注册页渲染：`app/(auth)/sign-up/page.tsx:1-2` 使用复用组件 `AuthForm`，传入 `type="sign-up"`
- 认证布局：`app/(auth)/layout.tsx:6-27` 左栏品牌、右栏表单容器，承载上述页面

**核心流程**
- 表单校验与初始化
  - 动态校验规则：`components/AuthForm.tsx:28-45` 根据模式与登录方式返回 Zod 规则
  - RHF 初始化：`components/AuthForm.tsx:64-71` 绑定 `resolver` 与默认值
- 登录方式切换（仅登录页）
  - 切换按钮：`components/AuthForm.tsx:116-133` 在“邮箱验证码”与“邮箱+密码”间切换
- 提交与分支逻辑：`components/AuthForm.tsx:73-106`
  - 登录-邮箱验证码：调用 `signInUser`，返回 `accountId` → 打开 OTP 弹窗
    - 方法调用：`lib/actions/user.actions.ts:142-156`
    - 弹窗挂载：`components/AuthForm.tsx:287-289`
  - 登录-邮箱+密码：调用 `signInWithEmailPassword`，成功后跳转首页
    - 方法调用：`lib/actions/user.actions.ts:185-199`
    - 跳转首页：`components/AuthForm.tsx:88-89`
  - 注册：调用 `createAccount`，创建账户并发送 OTP，返回 `accountId` → 打开 OTP 弹窗
    - 方法调用：`lib/actions/user.actions.ts:54-82`
    - 弹窗挂载：`components/AuthForm.tsx:287-289`
- OTP 验证与重发
  - 验证提交：`components/OTPModal.tsx:18-32` 调用 `verifySecret` 校验后跳转首页
    - 方法调用：`lib/actions/user.actions.ts:83-106`
    - 跳转首页：`components/OTPModal.tsx:26`
  - 重新发送：`components/OTPModal.tsx:33-35` 调用 `sendEmailOTP`
    - 方法调用：`lib/actions/user.actions.ts:37-53`

**服务端动作（Server Actions）**
- 发送 OTP：`lib/actions/user.actions.ts:37-53` 调用 `supabase.auth.signInWithOtp`
- 注册账户：`lib/actions/user.actions.ts:54-82` 调用 `supabase.auth.signUp` 并写入 `users` 表
- 验证 OTP：`lib/actions/user.actions.ts:83-106` 调用 `supabase.auth.verifyOtp` 并同步 `account_id`
- 登录（OTP）：`lib/actions/user.actions.ts:142-156` 存在用户则发送验证码
- 登录（密码）：`lib/actions/user.actions.ts:185-199` 直接 `supabase.auth.signInWithPassword`
- 获取当前用户：`lib/actions/user.actions.ts:107-129` 合并 Auth 与 `users` 表数据

**Supabase 客户端**
- SSR 客户端（读写 Cookie，会话态）：`lib/supabase/server.ts:4-18`
- Admin 客户端（服务角色 Key，数据库读写）：`lib/supabase/admin.ts:3-7`

**受保护与跳转**
- 受保护区域：`app/(root)/layout.tsx:12-14` 未登录时重定向到 `/sign-in`
- 用户态加载：`app/(root)/layout.tsx:12` 通过 `getCurrentUser` 拉取用户资料（参见 `lib/actions/user.actions.ts:107-129`）




          
**上传文件**
- 复用组件与入口
  - `components/FileUploader.tsx:53-57` 渲染上传按钮（带拖拽区域，使用 `react-dropzone`）
  - 组件复用位置：`components/Header.tsx:27`（桌面头部）和 `components/MobileNavigation.tsx:98-101`（移动端抽屉）
- 按钮/拖拽后的方法调用
  - `components/FileUploader.tsx:21-42` `onDrop` 收到文件后：
    - 校验大小 `MAX_FILE_SIZE`：`components/FileUploader.tsx:24` 与 `constants/index.ts:82`
    - 逐个调用服务端方法 `uploadFile`：`components/FileUploader.tsx:35-39`
- 服务端与 Supabase 调用
  - 服务端方法定义：`lib/actions/file.actions.ts:11-43`（顶端 `use server`）
  - 存储上传：`lib/actions/file.actions.ts:18-24` 使用 Admin 客户端将二进制文件上传到 `process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET`
  - 获取公开访问 URL：`lib/actions/file.actions.ts:22-24`
  - 插入文件元数据到数据库 `files` 表：`lib/actions/file.actions.ts:26-36`
  - 刷新页面缓存：`lib/actions/file.actions.ts:38` `revalidatePath(path)` 让 UI 立即反映新文件
  - Supabase 客户端
    - 服务端用户态：`lib/supabase/server.ts:1-18`
    - 服务端 Admin（服务角色 Key）：`lib/supabase/admin.ts:3-7`

**侧边导航栏分类**
- 复用组件与导航渲染
  - 导航数据常量：`constants/index.ts:1-27`（仪表盘/文档/图片/媒体/其他）
  - 侧边栏组件：`components/Sidebar.tsx:32-45` 遍历 `navItems` 渲染，可点击 `Link` 跳转对应页面
- 跳转目标页面与列表渲染
  - 分类页文件：`app/(root)/[type]/page.tsx:1-45`
  - 解析路由与查询：`app/(root)/[type]/page.tsx:6-12`
  - 将路由段映射为类型数组：`lib/utils.ts:197-210` `getFileTypesParams`
  - 服务端拉取文件列表：`lib/actions/file.actions.ts:49-68` `getFiles({ types, searchText, sort })`
  - 列表卡片渲染（复用）：`components/Card.tsx:1-54`
- 服务端与 Supabase查询
  - 组合条件：只看“本人或与我共享”的文件：`lib/actions/file.actions.ts:54-58`
  - 搜索与排序：`lib/actions/file.actions.ts:59-63`（模糊匹配名称、创建时间/大小/名称排序）

**搜索功能**
- 复用组件与交互
  - 搜索框组件：`components/Search.tsx:42-71`（放在头部）
  - 防抖输入与结果面板：`components/Search.tsx:18-31`（300ms 防抖后触发查询）
- 方法与跳转
  - 调用服务端 `getFiles`（仅按名称搜索，不限类型）：`components/Search.tsx:26`
  - 点击结果跳转到对应分类页并携带查询参数：`components/Search.tsx:37-41`（`/documents|images|media|others?query=...`）
- 服务端与 Supabase查询
  - 同侧边分类页的查询逻辑：`lib/actions/file.actions.ts:49-68`（用户态 Server 客户端）

**登出**
- 复用组件与入口
  - 桌面头部登出按钮：`components/Header.tsx:31-41`（放在 `<form>` 的服务器动作中）
  - 移动端登出按钮：`components/MobileNavigation.tsx:102-112`
- 方法与跳转
  - 服务端方法：`lib/actions/user.actions.ts:136-148` `signOutUser` 先 `supabase.auth.signOut()`，再 `redirect("/sign-in")`
- 服务端与 Supabase调用
  - 使用用户态 Server 客户端：`lib/supabase/server.ts:1-18` 进行登出

**页面骨架（上下文）**
- 受保护区域布局：`app/(root)/layout.tsx:12-15` 未登录直接重定向到 `/sign-in`
- 布局内嵌组件
  - 侧边栏：`app/(root)/layout.tsx:17`
  - 移动导航：`app/(root)/layout.tsx:22`
  - 头部（含上传、搜索、登出）：`app/(root)/layout.tsx:25`
  - 主内容：`app/(root)/layout.tsx:28`
- 仪表盘数据（总空间与最近文件）
  - 统计与可视化入口：`app/(root)/page.tsx:11-16,20-24`
  - 总空间计算（服务端 + Supabase）：`lib/actions/file.actions.ts:106-136`

这份流程总结覆盖了“上传文件、侧边导航分类、登出、搜索”的组件入口、交互方法、路由跳转、服务端 Server Actions、Supabase 的读写/存储调用，并给出了精准的代码位置，便于在面试中快速定位与讲解。