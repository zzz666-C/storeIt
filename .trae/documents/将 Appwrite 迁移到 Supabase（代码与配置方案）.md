## 迁移总览

* 目标：把现有 Appwrite（账户、数据库、存储）全部替换为 Supabase（Auth、Postgres、Storage），保持页面与交互不变。

* 范围：`lib/appwrite/*` → `lib/supabase/*`；`lib/actions/*.ts` 中所有 Appwrite SDK 调用；使用 `Models.Document` 的组件与类型；与文件上传/分享/下载相关的工具函数。

* 方式：最小改动优先，沿用现有数据结构含义（users / files），把查询与上传等操作迁移到 Supabase。

## 依赖与环境

* 依赖：

  * `@supabase/supabase-js`（核心客户端）

  * `@supabase/ssr`（Next.js SSR 集成，自动处理 Cookie 会话）

* 环境变量（`.env.local`）：

  * `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`

  * `SUPABASE_SERVICE_ROLE_KEY`（服务端安全操作，如强权限写入）

  * `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=files`（建议）

  * 删除所有 `APPWRITE_*` 环境变量

## Supabase 客户端（新建）

* 文件：`lib/supabase/server.ts`

  * 使用 `@supabase/ssr` 的 `createServerClient` 与 `next/headers` 的 `cookies()` 适配器，得到 SSR 下会话自动持久化的客户端。

  * 伪代码：

    ```ts
    import { createServerClient } from '@supabase/ssr'
    import { cookies } from 'next/headers'
    export const createSupabaseServerClient = () => {
      const cookieStore = cookies()
      return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
          cookies: {
            get: (name) => cookieStore.get(name)?.value,
            set: (name, value, options) => cookieStore.set(name, value, options as any),
            remove: (name, options) => cookieStore.delete(name),
          },
        }
      )
    }
    ```

* 文件：`lib/supabase/admin.ts`

  * 使用服务端密钥创建高权限客户端：

    ```ts
    import { createClient } from '@supabase/supabase-js'
    export const createSupabaseAdminClient = () => createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    ```

## 数据库与存储模型（Supabase 控制台配置）

* 存储 Bucket：`files`

  * 可选设为 public（下载使用 public URL），或私有（下载使用签名 URL）。

* 表 `users`（应用层用户资料）：

  * `id uuid` PK（可用默认 uuid）

  * `account_id uuid`（Auth 用户 id，唯一）

  * `full_name text`、`email text unique`、`avatar text`

* 表 `files`（文件元数据）：

  * `id uuid` PK、`name text`、`type text`、`size int8`、`extension text`

  * `url text`（文件访问 URL）、`path text`（存储路径）

  * `account_id uuid`、`owner uuid`（引用 users.id）

  * `users text[]`（共享邮箱列表）

* RLS 策略（核心）：

  * `users`：`select` where `account_id = auth.uid()`

  * `files`：

    * `select` where `owner = (select id from users where account_id = auth.uid()) OR auth.email() = ANY(users)`

    * `insert/update/delete` 仅限 `owner` 自己

## 鉴权与 OTP（替换 Appwrite 逻辑）

* 旧流程：`sendEmailOTP` → 返回 `accountId` → `verifySecret`（创建会话）

* 新流程（Supabase）：

  * `sendEmailOTP({ email })`：`supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })`；返回 `accountId=email` 以兼容现有 UI 的 `OtpModal`。（OTP 输入框的 `password` 将作为 `token` 使用）

  * `verifySecret({ accountId, password })`：`supabase.auth.verifyOtp({ email: accountId, token: password, type: 'email' })`；SSR 客户端会自动写入会话 Cookie，无需手动 `cookies().set(...)`。

  * `getCurrentUser()`：从 `supabase.auth.getUser()` 读取当前用户；然后查询 `users` 表，如果不存在则补建一条（把 `full_name/email/account_id` 写入）。

  * `signOutUser()`：`supabase.auth.signOut()`，并重定向到 `/sign-in`。

## 文件操作迁移（`lib/actions/file.actions.ts`）

* `uploadFile({ file, ownerId, accountId, path })`

  * 使用 `supabase.storage.from('files').upload(objectPath, file)` 上传

  * 通过 `getPublicUrl(objectPath)` 或 `createSignedUrl` 得到可访问 URL

  * 插入 `files` 表一条记录（含 `name/type/size/extension/url/path/owner/account_id/users=[]`）

* `getFiles({ types, searchText, sort, limit })`

  * `supabase.from('files').select('*').or('owner.eq.{currentUserId},users.cs.{currentUserEmail}')`

  * 条件：`type.in(types)`、`name.ilike('%searchText%')`

  * 排序：`order(sortBy, { ascending })`、`limit(limit)`

* `renameFile({ fileId, name, extension, path })`

  * `update files set name = ${name}.${extension} where id = fileId`

* `updateFileUsers({ fileId, emails, path })`

  * `update files set users = emails where id = fileId`

* `deleteFile({ fileId, bucketFileId, path })`

  * 先删除 `files` 表行；再 `supabase.storage.from('files').remove([bucketFileId])`

* `getTotalSpaceUsed()`

  * 查询当前用户 `owner` 的所有文件，按 `type` 聚合 `size` 与最近更新时间，计算 `used` 与总配额 `all=2GB`。

## 工具函数与类型

* 替换 `lib/utils.ts` 的 Appwrite URL 构造：

  * `constructFileUrl(path)`：`supabase.storage.from('files').getPublicUrl(path)`（或生成签名 URL）

  * `constructDownloadUrl(path)`：同上（签名 URL 或 public URL）

* 移除组件中的 `import { Models } from 'node-appwrite'`：

  * 新增一个应用内类型 `FileRow`（字段与 `files` 表对应），更新 `Card/ActionDropdown/ActionsModalContent/Search` 的 `file` 类型。

  * 时间字段统一使用 `created_at/updated_at`，在组件里替换 `$createdAt/$updatedAt` 的读取。

## 页面与布局的适配点

* `(root)/layout.tsx`：`getCurrentUser()` 仍用于鉴权重定向；不再依赖 `appwrite-session` Cookie。

* `AuthForm` 与 `OTPModal`：保留 UI；把 `password` 作为 Supabase OTP `token`；`accountId` 传递 `email`。

## 配置步骤（Supabase 控制台）

1. 创建项目并获取 `URL` 与 `anon key`、`service_role key`
2. Auth → Providers：启用 Email OTP；必要时配置 SMTP（生产环境建议）
3. Storage：创建 `files` bucket（选择 public 或私有）
4. Database：创建 `users` 与 `files` 表；添加上述列
5. RLS：启用并添加上述策略（确保仅 owner 和共享用户可访问）
6. 把 `.env.local` 填入 Supabase 相关变量，删除 Appwrite 变量

## 验证与运行

* 步骤：

  * 安装依赖：`npm i @supabase/supabase-js @supabase/ssr`

  * 本地运行：`npm run dev`

  * 注册流程：填写邮箱与姓名 → 收到 6 位 OTP → 输入 OTP → 自动登录

  * 上传文件：在 Dashboard 上传并查看列表、下载、重命名、分享

* 自动化检查：`npm run lint`、`npx tsc --noEmit`

## 安全与注意事项

* 服务端操作（如删除对象）使用 `service_role key` 客户端（仅在 Server Action 中使用，切勿暴露到浏览器）。

* 如果采用 public bucket，下载 URL 可直接公开；如需私有访问，改用 `createSignedUrl` 并设置有效期。

* 生产环境建议配置 SMTP 发信与自定义域名。

## 回滚策略

* 本次改动仅替换基础设施调用；如需回滚，保留原 `lib/appwrite/*`，把 `lib/actions/*` 的调用还原即可。

***

请确认以上迁移方案。我将据此：

1. 新增 `lib/supabase/server.ts`、`lib/supabase/admin.ts`，
2. 重写 `lib/actions/user.actions.ts` 与 `lib/actions/file.actions.ts`，
3. 更新 `lib/utils.ts` 的 URL 构造，
4. 移除 `Models.Document` 并更新涉及的组件与类型，
5. 提供 Supabase 控制台建表/策略 SQL（如你需要我也可直接给出 SQL 脚本）。

