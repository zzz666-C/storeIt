# 存储管理解决方案 - 从零开始构建指南

## 📋 项目概览

**项目名称**: Store It - 存储管理解决方案  
**项目类型**: Next.js 15 全栈应用  
**技术栈**: React 19, TypeScript, Tailwind CSS, Appwrite  
**预计构建时间**: 2-3小时  
**难度等级**: 中级  

---

## 🎯 构建前准备

### 📋 必备条件检查清单
- [ ] **Node.js**: 版本 16.0.0 或更高 (推荐 18+)
- [ ] **包管理器**: npm, yarn, 或 pnpm
- [ ] **代码编辑器**: VS Code (推荐) 或其他
- [ ] **Git**: 版本控制工具
- [ ] **Appwrite账户**: 用于后端服务 (可选，后续配置)

### 🔧 环境验证
```bash
# 检查 Node.js 版本
node --version

# 检查 npm 版本
npm --version

# 检查 Git 版本
git --version
```

---

## 🚀 第一步：项目初始化

### 1.1 创建 Next.js 项目
```bash
# 创建新的 Next.js 项目
npx create-next-app@latest storage-management-solution

# 进入项目目录
cd storage-management-solution
```

### 1.2 配置项目选项
在创建过程中，选择以下配置：
- ✅ **TypeScript**: Yes
- ✅ **ESLint**: Yes  
- ✅ **Tailwind CSS**: Yes
- ✅ **src/ directory**: No
- ✅ **App Router**: Yes
- ✅ **Turbopack**: Yes (for dev)
- ❌ **import alias**: No (我们稍后自定义)

**配置作用**
- `TypeScript: Yes`
  - 启用类型系统与 TS 工具链，生成 `tsconfig.json`、`next-env.d.ts`，在构建时进行类型检查
  - 提升可维护性与可靠性；与框架深度集成（例如 `plugins: [{ name: "next" }]`）
  - 在本项目中通过 `tsconfig.json` 的 `strict`、`paths`、`jsx: "preserve"` 等配置生效

- `ESLint: Yes`
  - 启用代码规范检查，生成 `.eslintrc.json`，并内置 `eslint-config-next` 规则
  - 发现潜在问题、统一风格；配合 `npm run lint` 使用
  - 可与 Prettier 协同（本项目已使用 `eslint-config-prettier` 去冲突）

- `Tailwind CSS: Yes`
  - 安装并初始化 Tailwind 与 PostCSS，生成 `tailwind.config.ts`、`postcss.config.mjs`
  - 在 `app/globals.css` 中通过 `@tailwind base/components/utilities` 引入原子类
  - 作为设计系统与样式方案，配合组件库统一 UI 风格

- `src/ directory: No`
  - 选择不使用 `src/` 目录，项目代码直接位于根目录的 `app/`、`components/`、`lib/` 等
  - 路由与布局文件更贴近框架约定，减少额外层级；Tailwind 的 `content` 扫描路径更直观

- `App Router: Yes`
  - 使用新一代路由（`app/` 目录），支持 Server Components、嵌套布局、Route Groups、Server Actions
  - 与本项目结构一致：`app/layout.tsx` 为根布局，`app/(auth)` 与 `app/(root)` 为分组布局
  - 更利于服务端鉴权、数据获取与性能优化

- `Turbopack: Yes (for dev)`
  - 开发模式使用更快的增量打包器，脚本为 `next dev --turbopack`
  - 提升本地启动与热更新速度；生产构建仍使用稳定打包流程（`next build`）

- `import alias: No (我们稍后自定义)`
  - 初始化时不自动生成别名；随后在 `tsconfig.json` 自行配置（本项目已设定 `paths: { "@/*": ["./*"] }`）
  - 作用是简化导入路径、避免相对路径层层上溯；与 `moduleResolution: "bundler"` 协同工作

**实用提示**
- 开发常用命令：`npm run dev`、`npm run build`、`npm run start`、`npm run lint`、`npx tsc --noEmit`
- 如果你需要，我可以继续把每个选项对应的官方文档链接和本项目中的具体文件位置汇总成一个对照表，方便你系统学习与查阅。

### 1.3 验证项目创建
```bash
# 启动开发服务器验证
npm run dev

# 访问 http://localhost:3000 确认项目正常运行
```

---

## 📦 第二步：依赖包安装

### 2.1 安装核心依赖
```bash
# UI 组件库和工具
npm install @hookform/resolvers react-hook-form zod
npm install lucide-react class-variance-authority clsx tailwind-merge
npm install recharts date-fns

# Appwrite SDK
npm install node-appwrite

# 其他工具库
npm install js-cookie
npm install @types/js-cookie --save-dev
```

### 2.2 安装 shadcn/ui 组件库
```bash
# 初始化 shadcn/ui
npx shadcn@latest init

# 安装常用组件
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add label
npx shadcn@latest add form
npx shadcn@latest add dialog
npx shadcn@latest add dropdown-menu
npx shadcn@latest add sheet
npx shadcn@latest add toast
npx shadcn@latest add card
npx shadcn@latest add separator
npx shadcn@latest add select
npx shadcn@latest add alert-dialog
npx shadcn@latest add chart
```

### 2.3 安装开发工具
```bash
# 代码格式化和检查
npm install --save-dev prettier eslint-config-prettier
npm install --save-dev @types/node

# 可选：安装额外的 ESLint 规则
npm install --save-dev @typescript-eslint/eslint-plugin
```

---

## 🏗️ 第三步：项目结构搭建

### 3.1 创建目录结构
```powershell
# 创建主要目录 (Windows PowerShell)
New-Item -ItemType Directory -Force -Path "app\(auth)\sign-in"
New-Item -ItemType Directory -Force -Path "app\(auth)\sign-up"
New-Item -ItemType Directory -Force -Path "app\(root)\[type]"
New-Item -ItemType Directory -Force -Path "components\ui"
New-Item -ItemType Directory -Force -Path "lib\actions"
New-Item -ItemType Directory -Force -Path "lib\appwrite"
New-Item -ItemType Directory -Force -Path "types"
New-Item -ItemType Directory -Force -Path "constants"
New-Item -ItemType Directory -Force -Path "hooks"
New-Item -ItemType Directory -Force -Path "public\assets\icons"
New-Item -ItemType Directory -Force -Path "public\assets\images"
```

```bash
# 或者使用 Unix/Linux 风格命令 (如果使用 Git Bash 或 WSL)
mkdir -p app/\(auth\)/sign-in
mkdir -p app/\(auth\)/sign-up
mkdir -p app/\(root\)/\[type\]
mkdir -p components/ui
mkdir -p lib/actions
mkdir -p lib/appwrite
mkdir -p types
mkdir -p constants
mkdir -p hooks
mkdir -p public/assets/icons
mkdir -p public/assets/images
```

### 3.2 创建基础文件
```bash
# 创建类型定义文件
touch types/index.d.ts

# 创建常量文件
touch constants/index.ts

# 创建工具函数文件
touch lib/utils.ts

# 创建 Appwrite 配置文件
touch lib/appwrite/config.ts
touch lib/appwrite/index.ts

# 创建 Actions 文件
touch lib/actions/user.actions.ts
touch lib/actions/file.actions.ts

# 创建自定义 Hook
touch hooks/use-toast.ts
```

---

## ⚙️ 第四步：核心配置文件

### 4.1 配置 TypeScript (tsconfig.json)
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 4.2 配置 Next.js (next.config.ts)
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "100MB",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.pixabay.com",
      },
      {
        protocol: "https", 
        hostname: "img.freepik.com",
      },
      {
        protocol: "https",
        hostname: "cloud.appwrite.io",
      },
    ],
  },
};

export default nextConfig;
```

### 4.3 配置 Tailwind CSS (tailwind.config.ts)
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        brand: {
          "100": "#EA6365",
          DEFAULT: "#FA7275",
        },
        red: "#FF7474",
        green: "#3DD9B3", 
        blue: "#56B8FF",
        pink: "#EEA8FD",
        orange: "#F9AB72",
        light: {
          "100": "#333F4E",
          "200": "#A3B2C7",
          "300": "#F2F5F9",
          "400": "#F2F4F8",
        },
        dark: {
          "100": "#04050C",
          "200": "#131524",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        poppins: ["var(--font-poppins)"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
```

### 4.4 配置 ESLint (.eslintrc.json)
```json
{
  "extends": [
    "next/core-web-vitals",
    "prettier"
  ],
  "rules": {
    "prefer-const": "error",
    "no-irregular-whitespace": "error"
  }
}
```

### 4.5 配置 Prettier (.prettierrc)
```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "tabWidth": 2,
  "useTabs": false,
  "printWidth": 80
}
```

---

## 🎨 第五步：基础样式和字体

### 5.1 配置全局样式 (app/globals.css)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300;400;500;600;700;800;900&display=swap');

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}

/* 自定义样式 */
.shad-dialog {
  @apply w-full max-w-[400px] rounded-[16px] border-none bg-white px-5 py-7 shadow-xl sm:min-w-[500px];
}

.shad-dialog button {
  @apply focus:ring-0 focus:ring-offset-0 focus-visible:border-none focus-visible:outline-none focus-visible:ring-transparent focus-visible:ring-offset-0 !important;
}

.shad-select-trigger {
  @apply h-[52px] border-light-200 bg-light-400 placeholder:text-light-100 focus:ring-offset-0 focus-visible:ring-transparent focus-visible:ring-offset-0 focus-visible:border-brand !important;
}

.shad-select-content {
  @apply border-light-200 bg-light-400;
}

.shad-input {
  @apply h-[52px] border-light-200 bg-light-400 placeholder:text-light-100 focus-visible:ring-transparent focus-visible:ring-offset-0 focus-visible:border-brand !important;
}

.shad-textArea {
  @apply border-light-200 bg-light-400 placeholder:text-light-100 focus-visible:ring-transparent focus-visible:ring-offset-0 focus-visible:border-brand !important;
}

.shad-button {
  @apply h-[52px] border-brand bg-brand text-white hover:bg-brand hover:shadow-drop-3 focus-visible:ring-transparent focus-visible:ring-offset-0 !important;
}

.shad-submit-button {
  @apply h-[52px] bg-brand-100 text-white hover:bg-brand hover:shadow-drop-3 focus-visible:ring-transparent focus-visible:ring-offset-0 !important;
}

.shad-remove-button {
  @apply h-[52px] bg-transparent text-red hover:bg-red hover:text-white focus-visible:ring-transparent focus-visible:ring-offset-0 !important;
}

/* 文件上传样式 */
.file-upload {
  @apply flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[16px] border border-dashed border-brand bg-light-400 px-5 py-7 shadow-drop-2;
}

.file-upload_label {
  @apply text-center text-sm text-light-100;
}

/* 缩略图样式 */
.thumbnail {
  @apply flex min-w-[100px] justify-center p-2;
}

/* 移动端导航 */
.mobile-nav {
  @apply flex h-full flex-col justify-between pt-5 text-white;
}

/* 侧边栏样式 */
.sidebar {
  @apply remove-scrollbar hidden h-full flex-col justify-between bg-brand p-5 lg:flex lg:w-[270px] lg:min-w-[270px];
}

/* 工具类 */
.remove-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.remove-scrollbar::-webkit-scrollbar {
  display: none;
}

.dropdown-content {
  @apply flex flex-col gap-2 rounded-[10px] bg-white p-2 shadow-drop-1;
}

.dropdown-item {
  @apply flex cursor-pointer items-center gap-2 rounded-[8px] p-2 transition-all hover:bg-light-300;
}

.sort-item {
  @apply flex cursor-pointer items-center justify-between rounded-lg p-2 text-light-100 transition-all hover:bg-brand hover:text-white;
}

.progress-bar {
  @apply h-1 w-full rounded-full bg-light-300;
}

.progress-fill {
  @apply h-full rounded-full bg-brand transition-all duration-300;
}

/* 响应式隐藏类 */
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}

/* 动画类 */
.animate-spin-slow {
  animation: spin 3s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
```

### 5.2 配置根布局 (app/layout.tsx)
```typescript
import type { Metadata } from "next";
import { Poppins } from 'next/font/google'
import "./globals.css";

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins',
})

export const metadata: Metadata = {
  title: "StoreIt",
  description: "StoreIt - The only storage solution you need.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.variable} font-poppins antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

---

## 🔧 第六步：工具函数和类型定义

### 6.1 创建工具函数 (lib/utils.ts)
```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const convertFileToUrl = (file: File) => URL.createObjectURL(file);

export const convertFileSize = (sizeInBytes: number, digits?: number) => {
  if (sizeInBytes < 1024) {
    return sizeInBytes + " Bytes"; // Less than 1 KB, show in Bytes
  } else if (sizeInBytes < 1024 * 1024) {
    const sizeInKB = sizeInBytes / 1024;
    return sizeInKB.toFixed(digits || 1) + " KB"; // Less than 1 MB, show in KB
  } else if (sizeInBytes < 1024 * 1024 * 1024) {
    const sizeInMB = sizeInBytes / (1024 * 1024);
    return sizeInMB.toFixed(digits || 1) + " MB"; // Less than 1 GB, show in MB
  } else {
    const sizeInGB = sizeInBytes / (1024 * 1024 * 1024);
    return sizeInGB.toFixed(digits || 1) + " GB"; // 1 GB or more, show in GB
  }
};

export const formatDateTime = (isoString: string | null | undefined) => {
  if (!isoString) return "—";

  const date = new Date(isoString);
  
  // Get hours and adjust for 12-hour format
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? "pm" : "am";

  // Convert to 12-hour format
  hours = hours % 12 || 12;

  // Format the time and date parts
  const time = `${hours}:${minutes.toString().padStart(2, "0")} ${period}`;
  const day = date.getDate();
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  const month = monthNames[date.getMonth()];

  return `${time}, ${day} ${month}`;
};

export const getFileType = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  if (!extension) return { type: "other", extension: "" };

  const documentExtensions = [
    "pdf", "doc", "docx", "txt", "xls", "xlsx", "ppt", "pptx",
  ];
  const imageExtensions = ["jpg", "jpeg", "png", "gif", "bmp", "svg", "webp"];
  const videoExtensions = ["mp4", "avi", "mov", "wmv", "flv", "webm"];
  const audioExtensions = ["mp3", "wav", "flac", "aac", "ogg"];

  if (documentExtensions.includes(extension))
    return { type: "document", extension };
  if (imageExtensions.includes(extension)) return { type: "image", extension };
  if (videoExtensions.includes(extension)) return { type: "video", extension };
  if (audioExtensions.includes(extension)) return { type: "audio", extension };

  return { type: "other", extension };
};

export const constructFileUrl = (bucketFileId: string) => {
  return `${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID}/files/${bucketFileId}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT}`;
};

export const constructDownloadUrl = (bucketFileId: string) => {
  return `${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID}/files/${bucketFileId}/download?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT}`;
};

export const getUsageSummary = (totalSpace: any) => {
  return [
    {
      title: "Documents",
      size: totalSpace.document.size,
      latestDate: totalSpace.document.latestDate,
      icon: "/assets/icons/file-document-light.svg",
      url: "/documents",
    },
    {
      title: "Images",
      size: totalSpace.image.size,
      latestDate: totalSpace.image.latestDate,
      icon: "/assets/icons/file-image-light.svg",
      url: "/images",
    },
    {
      title: "Media",
      size: totalSpace.video.size,
      latestDate: totalSpace.video.latestDate,
      icon: "/assets/icons/file-video-light.svg",
      url: "/media",
    },
    {
      title: "Others",
      size: totalSpace.other.size,
      latestDate: totalSpace.other.latestDate,
      icon: "/assets/icons/file-other-light.svg",
      url: "/others",
    },
  ];
};
```

### 6.2 创建类型定义 (types/index.d.ts)
```typescript
/* eslint-disable no-unused-vars */

declare type FileType = "document" | "image" | "video" | "audio" | "other";

declare type SearchParamProps = {
  params?: Promise<SegmentParams>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
};

declare type SegmentParams = {
  [key: string]: string;
};

declare type UploadFileProps = {
  file: File;
  ownerId: string;
  accountId: string;
  path: string;
};

declare type GetFilesProps = {
  types: FileType[];
  searchText?: string;
  sort?: string;
  limit?: number;
};

declare type RenameFileProps = {
  fileId: string;
  name: string;
  extension: string;
  path: string;
};

declare type UpdateFileUsersProps = {
  fileId: string;
  emails: string[];
  path: string;
};

declare type DeleteFileProps = {
  fileId: string;
  bucketFileId: string;
  path: string;
};

declare interface ActionType {
  label: string;
  icon: string;
  value: string;
}

declare interface SearchProps {
  query: string;
  results: Models.Document[];
}

declare interface UploadProps {
  ownerId: string;
  accountId: string;
  className?: string;
}

declare interface FileUploaderProps {
  ownerId: string;
  accountId: string;
  className?: string;
}

declare interface MobileNavigationProps {
  ownerId: string;
  accountId: string;
  fullName: string;
  avatar: string;
  email: string;
}

declare interface SidebarProps {
  fullName: string;
  avatar: string;
  email: string;
}

declare interface ThumbnailProps {
  type: string;
  extension: string;
  url?: string;
  className?: string;
  imageClassName?: string;
}

declare interface ShareInputProps {
  file: Models.Document;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (email: string) => void;
}
```

### 6.3 创建常量定义 (constants/index.ts)
```typescript
export const navItems = [
  {
    name: "Dashboard",
    icon: "/assets/icons/dashboard.svg",
    url: "/",
  },
  {
    name: "Documents",
    icon: "/assets/icons/documents.svg",
    url: "/documents",
  },
  {
    name: "Images",
    icon: "/assets/icons/images.svg",
    url: "/images",
  },
  {
    name: "Media",
    icon: "/assets/icons/video.svg",
    url: "/media",
  },
  {
    name: "Others",
    icon: "/assets/icons/others.svg",
    url: "/others",
  },
];

export const actionsDropdownItems = [
  {
    label: "Rename",
    icon: "/assets/icons/edit.svg",
    value: "rename",
  },
  {
    label: "Details",
    icon: "/assets/icons/info.svg",
    value: "details",
  },
  {
    label: "Share",
    icon: "/assets/icons/share.svg",
    value: "share",
  },
  {
    label: "Download",
    icon: "/assets/icons/download.svg",
    value: "download",
  },
  {
    label: "Delete",
    icon: "/assets/icons/delete.svg",
    value: "delete",
  },
];

export const sortTypes = [
  {
    label: "Date created (newest)",
    value: "$createdAt-desc",
  },
  {
    label: "Created Date (oldest)",
    value: "$createdAt-asc",
  },
  {
    label: "Name (A-Z)",
    value: "name-asc",
  },
  {
    label: "Name (Z-A)",
    value: "name-desc",
  },
  {
    label: "Size (Highest)",
    value: "size-desc",
  },
  {
    label: "Size (Lowest)",
    value: "size-asc",
  },
];

export const avatarPlaceholderUrl =
  "https://img.freepik.com/free-psd/3d-illustration-person-with-sunglasses_23-2149436188.jpg";

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
```

---

## 🔐 第七步：Appwrite 配置

### 7.1 创建环境变量文件 (.env.local)
```bash
# Appwrite 配置
NEXT_PUBLIC_APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"
NEXT_PUBLIC_APPWRITE_PROJECT=""
APPWRITE_KEY=""

# 数据库配置
NEXT_PUBLIC_APPWRITE_DATABASE_ID=""
NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID=""
NEXT_PUBLIC_APPWRITE_FILES_COLLECTION_ID=""

# 存储配置
NEXT_PUBLIC_APPWRITE_BUCKET_ID=""
```

### 7.2 配置 Appwrite 客户端 (lib/appwrite/config.ts)
```typescript
import * as sdk from "node-appwrite";

export const {
  NEXT_PUBLIC_APPWRITE_ENDPOINT: ENDPOINT,
  NEXT_PUBLIC_APPWRITE_PROJECT: PROJECT_ID,
  APPWRITE_KEY: API_KEY,
  NEXT_PUBLIC_APPWRITE_DATABASE_ID: DATABASE_ID,
  NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID: USERS_COLLECTION_ID,
  NEXT_PUBLIC_APPWRITE_FILES_COLLECTION_ID: FILES_COLLECTION_ID,
  NEXT_PUBLIC_APPWRITE_BUCKET_ID: BUCKET_ID,
} = process.env;

const client = new sdk.Client();

client.setEndpoint(ENDPOINT!).setProject(PROJECT_ID!).setKey(API_KEY!);

export const databases = new sdk.Databases(client);
export const users = new sdk.Users(client);
export const storage = new sdk.Storage(client);
export const messaging = new sdk.Messaging(client);
```

### 7.3 创建 Appwrite 服务 (lib/appwrite/index.ts)
```typescript
"use server";

import { Client, Account, Avatars, Databases, Storage } from "node-appwrite";
import { cookies } from "next/headers";

export async function createSessionClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);

  const session = (await cookies()).get("appwrite-session");

  if (!session || !session.value) {
    throw new Error("No session");
  }

  client.setSession(session.value);

  return {
    get account() {
      return new Account(client);
    },
    get databases() {
      return new Databases(client);
    },
    get storage() {
      return new Storage(client);
    },
    get avatars() {
      return new Avatars(client);
    },
  };
}

export async function createAdminClient() {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!)
    .setKey(process.env.APPWRITE_KEY!);

  return {
    get account() {
      return new Account(client);
    },
    get databases() {
      return new Databases(client);
    },
    get storage() {
      return new Storage(client);
    },
    get avatars() {
      return new Avatars(client);
    },
    get users() {
      return new Users(client);
    },
  };
}
```

---

## 📄 第八步：创建基础页面

### 8.1 创建主页 (app/page.tsx)
```typescript
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/user.actions";

const Home = async () => {
  const currentUser = await getCurrentUser();

  if (!currentUser) return redirect("/sign-in");

  return redirect("/dashboard");
};

export default Home;
```

### 8.2 创建认证布局 (app/(auth)/layout.tsx)
```typescript
import Image from "next/image";
import React from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="flex min-h-screen">
      <section className="bg-brand p-10 hidden w-1/2 items-center justify-center lg:flex xl:w-2/5">
        <div className="flex max-h-[800px] max-w-[430px] flex-col justify-center space-y-12">
          <Image
            src="/assets/icons/logo-full-brand.svg"
            alt="logo"
            width={224}
            height={82}
            className="h-auto"
          />

          <div className="space-y-5 text-white">
            <h1 className="h1">Manage your files the best way</h1>
            <p className="body-1">
              Awesome, we&apos;ve created the perfect place for you to store all
              your documents.
            </p>
          </div>
          <Image
            src="/assets/images/files.png"
            alt="Files"
            width={342}
            height={342}
            className="transition-all hover:rotate-2 hover:scale-105"
          />
        </div>
      </section>

      <section className="flex flex-1 flex-col items-center bg-white p-4 py-10 lg:justify-center lg:p-10 lg:py-0">
        <div className="mb-16 lg:hidden">
          <Image
            src="/assets/icons/logo-full-brand.svg"
            alt="logo"
            width={224}
            height={82}
            className="h-auto w-[200px] lg:w-[250px]"
          />
        </div>

        {children}
      </section>
    </div>
  );
};

export default Layout;
```

### 8.3 创建登录页面 (app/(auth)/sign-in/page.tsx)
```typescript
import AuthForm from "@/components/AuthForm";
import React from "react";

const SignIn = () => <AuthForm type="sign-in" />;

export default SignIn;
```

### 8.4 创建注册页面 (app/(auth)/sign-up/page.tsx)
```typescript
import AuthForm from "@/components/AuthForm";
import React from "react";

const SignUp = () => <AuthForm type="sign-up" />;

export default SignUp;
```

---

## 🎯 第九步：测试和验证

### 9.1 运行开发服务器
```bash
# 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

### 9.2 检查构建
```bash
# 类型检查
npx tsc --noEmit

# ESLint 检查
npm run lint

# 构建测试
npm run build
```

### 9.3 验证清单
- [ ] 项目能正常启动
- [ ] 页面路由正常工作
- [ ] TypeScript 编译无错误
- [ ] ESLint 检查通过
- [ ] 样式正确应用
- [ ] 响应式设计正常

---

## 🚀 第十步：后续开发

### 10.1 需要完成的组件
1. **AuthForm** - 认证表单组件
2. **Header** - 页面头部组件
3. **Sidebar** - 侧边栏组件
4. **FileUploader** - 文件上传组件
5. **Search** - 搜索组件
6. **其他业务组件**

### 10.2 需要实现的功能
1. **用户认证** - 登录/注册/登出
2. **文件管理** - 上传/下载/删除/重命名
3. **文件分享** - 分享链接/权限管理
4. **搜索功能** - 文件搜索/筛选
5. **仪表板** - 存储统计/最近文件

### 10.3 Appwrite 设置

#### 🚀 第一步：创建 Appwrite 项目

1. **访问 Appwrite 控制台**
   ```
   打开浏览器访问：https://cloud.appwrite.io
   ```

2. **注册/登录账户**
   - 如果没有账户，点击 "Sign Up" 注册
   - 已有账户直接登录

3. **创建新项目**
   - 点击 "Create Project" 按钮
   - 输入项目名称：`Storage Management Solution`
   - 选择项目区域（建议选择离您最近的区域）
   - 点击 "Create" 创建项目

4. **获取项目配置信息**
   - 项目创建成功后，在项目概览页面可以看到：
     - **Project ID**：复制此 ID（用于 `NEXT_PUBLIC_APPWRITE_PROJECT`）
     - **API Endpoint**：默认为 `https://cloud.appwrite.io/v1`

#### 🔑 第二步：创建 API 密钥

1. **进入 API Keys 设置**
   - 在左侧菜单点击 "Settings" → "API Keys"
   - 点击 "Create API Key" 按钮

2. **配置 API 密钥**
   - **Name**: `storage-management-server-key`
   - **Expiration**: 选择 "Never" 或设置较长的过期时间
   - **Scopes**: 选择以下权限：
     ```
     ✅ users.read
     ✅ users.write
     ✅ databases.read
     ✅ databases.write
     ✅ collections.read
     ✅ collections.write
     ✅ documents.read
     ✅ documents.write
     ✅ files.read
     ✅ files.write
     ✅ buckets.read
     ✅ buckets.write
     ```

3. **保存 API 密钥**
   - 点击 "Create" 创建密钥
   - **重要**：立即复制生成的密钥（用于 `NEXT_APPWRITE_KEY`）
   - 密钥只显示一次，请妥善保存

#### 🗄️ 第三步：配置数据库和集合

1. **创建数据库**
   - 在左侧菜单点击 "Databases"
   - 点击 "Create Database" 按钮
   - 输入数据库名称：`storage_management_db`
   - 点击 "Create" 创建数据库
   - 复制生成的 **Database ID**（用于 `NEXT_PUBLIC_APPWRITE_DATABASE`）

2. **创建用户集合 (Users Collection)**
   - 在数据库页面点击 "Create Collection"
   - 输入集合名称：`users`
   - 点击 "Create" 创建集合
   - 复制生成的 **Collection ID**（用于 `NEXT_PUBLIC_APPWRITE_USERS_COLLECTION`）

   **配置用户集合属性：**
   ```
   属性名称: fullName
   类型: String
   大小: 255
   必需: ✅
   数组: ❌

   属性名称: email
   类型: Email
   必需: ✅
   数组: ❌

   属性名称: avatar
   类型: URL
   必需: ❌
   数组: ❌

   属性名称: accountId
   类型: String
   大小: 255
   必需: ✅
   数组: ❌
   ```

   **配置用户集合权限：**
   - **Create**: `users`
   - **Read**: `users`
   - **Update**: `users`
   - **Delete**: `users`

3. **创建文件集合 (Files Collection)**
   - 继续在数据库页面点击 "Create Collection"
   - 输入集合名称：`files`
   - 点击 "Create" 创建集合
   - 复制生成的 **Collection ID**（用于 `NEXT_PUBLIC_APPWRITE_FILES_COLLECTION`）

   **配置文件集合属性：**
   ```
   属性名称: name
   类型: String
   大小: 255
   必需: ✅
   数组: ❌

   属性名称: type
   类型: String
   大小: 50
   必需: ✅
   数组: ❌

   属性名称: size
   类型: Integer
   必需: ✅
   数组: ❌

   属性名称: extension
   类型: String
   大小: 10
   必需: ✅
   数组: ❌

   属性名称: url
   类型: URL
   必需: ✅
   数组: ❌

   属性名称: bucketFileId
   类型: String
   大小: 255
   必需: ✅
   数组: ❌

   属性名称: accountId
   类型: String
   大小: 255
   必需: ✅
   数组: ❌

   属性名称: owner
   类型: String
   大小: 255
   必需: ✅
   数组: ❌

   属性名称: users
   类型: String
   大小: 255
   必需: ❌
   数组: ✅
   ```

   **配置文件集合权限：**
   - **Create**: `users`
   - **Read**: `users`
   - **Update**: `users`
   - **Delete**: `users`

#### 📁 第四步：设置文件存储桶

1. **创建存储桶**
   - 在左侧菜单点击 "Storage"
   - 点击 "Create Bucket" 按钮
   - 输入存储桶名称：`storage_management_files`
   - 点击 "Create" 创建存储桶
   - 复制生成的 **Bucket ID**（用于 `NEXT_PUBLIC_APPWRITE_BUCKET`）

2. **配置存储桶设置**
   - **File Security**: 启用
   - **Maximum File Size**: `50MB` (50000000 bytes)
   - **Allowed File Extensions**: 留空（允许所有文件类型）
   - **Compression**: `gzip`
   - **Encryption**: 启用
   - **Antivirus**: 启用（如果可用）

3. **配置存储桶权限**
   - **Create**: `users`
   - **Read**: `users`
   - **Update**: `users`
   - **Delete**: `users`

#### 🔐 第五步：配置用户认证

1. **启用认证方法**
   - 在左侧菜单点击 "Auth"
   - 点击 "Settings" 标签

2. **配置邮箱/密码认证**
   - 找到 "Email/Password" 选项
   - 点击开关启用此认证方法
   - **Session Length**: 设置为 `31536000` (1年)
   - **Password History**: 设置为 `5`
   - **Password Dictionary**: 启用
   - **Personal Data**: 启用

3. **配置安全设置**
   - **Mock Numbers**: 禁用（生产环境）
   - **Phone Verification**: 根据需要启用
   - **Email Verification**: 启用
   - **Magic URL**: 根据需要启用

4. **配置域名设置（重要）**
   
   **方法一：在 Auth 设置中配置（推荐）**
   - 在左侧菜单点击 "Auth"
   - 点击 "Settings" 标签
   - 找到 "Security" 部分
   - 在 "Hostnames" 或 "Allowed Origins" 字段中添加：
     ```
     http://localhost:3000
     https://yourdomain.com
     ```
   
   **方法二：在项目设置中配置**
   - 在左侧菜单点击 "Settings"
   - 点击 "General" 标签
   - 找到 "Platforms" 部分
   - 点击 "Add Platform" 添加 Web 平台
   - 输入平台名称：`Storage Management Web`
   - 输入域名：`http://localhost:3000`（开发环境）
   - 对于生产环境，重复添加：`https://yourdomain.com`
   
   **注意事项：**
   - 必须添加开发环境域名 `http://localhost:3000`，否则本地开发时会出现 CORS 错误
   - 生产环境部署时需要添加实际的域名
   - 域名必须包含协议（http:// 或 https://）
   - 不要在域名末尾添加斜杠

#### 📝 第六步：更新环境变量

1. **创建环境变量文件**
   - 在项目根目录创建 `.env.local` 文件
   - 复制以下内容并填入您获取的值：

   ```env
   # Appwrite 服务端点
   NEXT_PUBLIC_APPWRITE_ENDPOINT="https://cloud.appwrite.io/v1"

   # 项目配置
   NEXT_PUBLIC_APPWRITE_PROJECT="您的项目ID"
   NEXT_APPWRITE_KEY="您的API密钥"

   # 数据库配置
   NEXT_PUBLIC_APPWRITE_DATABASE="您的数据库ID"
   NEXT_PUBLIC_APPWRITE_USERS_COLLECTION="您的用户集合ID"
   NEXT_PUBLIC_APPWRITE_FILES_COLLECTION="您的文件集合ID"

   # 存储配置
   NEXT_PUBLIC_APPWRITE_BUCKET="您的存储桶ID"
   ```

2. **验证配置**
   - 确保所有环境变量都已正确填写
   - 重启开发服务器：`npm run dev`
   - 检查控制台是否有连接错误

#### ✅ 配置完成检查清单

- [ ] ✅ Appwrite 项目已创建
- [ ] ✅ API 密钥已生成并保存
- [ ] ✅ 数据库已创建
- [ ] ✅ 用户集合已创建并配置属性和权限
- [ ] ✅ 文件集合已创建并配置属性和权限
- [ ] ✅ 存储桶已创建并配置权限
- [ ] ✅ 邮箱认证已启用
- [ ] ✅ 域名已添加到认证设置
- [ ] ✅ 环境变量文件已创建并配置
- [ ] ✅ 开发服务器可以正常启动

#### 🔧 常见问题排查

**问题1：连接失败**
```bash
# 检查环境变量是否正确加载
console.log(process.env.NEXT_PUBLIC_APPWRITE_PROJECT)
```

**问题2：权限错误**
- 确保 API 密钥具有足够的权限
- 检查集合和存储桶的权限设置

**问题3：认证失败**
- 确保域名已添加到 Appwrite 项目设置中
- 检查邮箱认证是否已启用

**问题4：文件上传失败**
- 检查存储桶权限设置
- 确认文件大小限制配置

---

## 🔧 常见问题和故障排除

### Q1: TypeScript 编译错误
```bash
# 解决方案：检查 tsconfig.json 配置
# 确保路径映射正确设置
"paths": {
  "@/*": ["./*"]
}
```

### Q2: Tailwind 样式不生效
```bash
# 解决方案：检查 tailwind.config.ts 中的 content 配置
content: [
  "./app/**/*.{js,ts,jsx,tsx,mdx}",
  "./components/**/*.{js,ts,jsx,tsx,mdx}",
]
```

### Q3: 环境变量未加载
```bash
# 解决方案：确保 .env.local 文件在项目根目录
# 重启开发服务器
npm run dev
```

### Q4: 依赖包安装失败
```bash
# 解决方案：清除缓存重新安装
rm -rf node_modules package-lock.json
npm install
```

### Q5: 构建失败
```bash
# 解决方案：检查所有导入路径
# 确保所有文件都存在且正确导出
npm run build
```

---

## 📚 参考资源

- [Next.js 官方文档](https://nextjs.org/docs)
- [TypeScript 配置指南](https://www.typescriptlang.org/tsconfig)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [Appwrite 文档](https://appwrite.io/docs)
- [shadcn/ui 组件库](https://ui.shadcn.com/)

---

## 🎉 完成！

恭喜！您已经成功从零开始搭建了存储管理解决方案的基础架构。现在您可以开始开发具体的业务功能了。

**下一步建议：**
1. 设置 Appwrite 后端服务
2. 实现用户认证功能
3. 开发文件上传功能
4. 构建用户界面组件
5. 添加文件管理功能

**预计完成时间：** 2-4 周（取决于功能复杂度）

---

*最后更新时间: 2024年12月*  
*文档版本: v2.0*  
*构建指南类型: 从零开始*