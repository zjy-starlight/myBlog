# Personal Blog V1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 `D:\cursorWorkSpace\myBlog` 搭建一个可上线的 Astro 静态博客，支持 Markdown 文章、基础页面、手动部署与 Nginx 扩展预留。

**Architecture:** 博客核心保持静态生成，文章通过 `content/posts` 管理并在构建时校验 frontmatter 与 slug 唯一性。部署采用本地构建后手动同步到 VPS，Nginx 负责 HTTPS、静态托管与后续 `/api/` 反代预留。

**Tech Stack:** Astro, TypeScript, Tailwind CSS, Markdown 内容集合, Node.js, Nginx

---

### Task 1: 初始化项目与基础依赖

**Files:**
- Create: `package.json`（由 Astro CLI 生成）
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `tailwind.config.mjs`
- Create: `src/styles/global.css`

- [ ] **Step 1: 初始化 Astro + Tailwind 项目（先观察失败点）**

```bash
cd D:\cursorWorkSpace\myBlog
npm create astro@latest . -- --template blog --typescript strict
npx astro add tailwind
```

Expected: 目录中生成 Astro 项目结构，并完成 Tailwind 集成。

- [ ] **Step 2: 运行安装与基础检查**

```bash
npm install
npm run astro -- --version
```

Expected: 输出 Astro 版本号，无依赖安装错误。

- [ ] **Step 3: 启动开发服务验证初始可运行**

```bash
npm run dev
```

Expected: 本地开发服务启动成功（默认 4321 端口）。

- [ ] **Step 4: 提交初始化版本**

```bash
git add .
git commit -m "chore: initialize astro blog with tailwind"
```

---

### Task 2: 定义内容模型与 frontmatter 校验

**Files:**
- Create: `src/content/config.ts`
- Create: `src/content/posts/hello-myblog.md`
- Modify: `src/pages/index.astro`
- Test: `npm run build`（构建即校验）

- [ ] **Step 1: 先写一个会失败的 frontmatter 用例文章**

```markdown
---
title: "缺少日期的文章"
description: "用于验证 schema"
---

这篇文章故意缺少 date 字段。
```

保存为 `src/content/posts/invalid-post.md`。

- [ ] **Step 2: 定义严格 schema（让无效文章构建失败）**

```ts
import { defineCollection, z } from "astro:content";

const posts = defineCollection({
    type: "content",
    schema: z.object({
        title: z.string().min(1),
        date: z.coerce.date(),
        description: z.string().min(1),
        tags: z.array(z.string()).default([]),
        draft: z.boolean().default(false),
        slug: z.string().optional()
    })
});

export const collections = { posts };
```

- [ ] **Step 3: 运行构建验证失败**

```bash
npm run build
```

Expected: FAIL，提示 `date` 缺失。

- [ ] **Step 4: 修正无效文章并新增一篇有效文章**

```markdown
---
title: "Hello MyBlog"
date: 2026-04-01
description: "我的博客第一篇文章"
tags: ["intro"]
draft: false
slug: "hello-myblog"
---

欢迎来到我的博客。
```

- [ ] **Step 5: 再次构建验证通过**

```bash
npm run build
```

Expected: PASS，生成静态产物目录。

- [ ] **Step 6: 提交内容模型**

```bash
git add src/content src/pages
git commit -m "feat: add markdown content schema and sample post"
```

---

### Task 3: 实现首页、文章列表与详情页

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/pages/posts/index.astro`
- Create: `src/pages/posts/[...slug].astro`
- Create: `src/layouts/BaseLayout.astro`
- Test: `npm run dev`, `npm run build`

- [ ] **Step 1: 先写列表页逻辑（草稿过滤 + 时间倒序）**

```ts
const posts = (await getCollection("posts"))
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
```

- [ ] **Step 2: 添加基础布局与全站样式入口**

```astro
---
const { title = "MyBlog", description = "Personal Blog" } = Astro.props;
---
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width" />
    <title>{title}</title>
    <meta name="description" content={description} />
  </head>
  <body class="mx-auto max-w-3xl px-4 py-8">
    <slot />
  </body>
</html>
```

- [ ] **Step 3: 实现详情页按 slug 路由渲染**

```astro
---
import { getCollection } from "astro:content";

export async function getStaticPaths() {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  return posts.map((post) => ({
    params: { slug: post.slug },
    props: { post }
  }));
}

const { post } = Astro.props;
const { Content } = await post.render();
---
<Content />
```

- [ ] **Step 4: 本地验证关键路径**

```bash
npm run dev
```

Expected: `/`、`/posts/`、`/posts/hello-myblog/` 正常访问。

- [ ] **Step 5: 构建验证**

```bash
npm run build
```

Expected: PASS，生成详情页静态文件。

- [ ] **Step 6: 提交页面功能**

```bash
git add src/pages src/layouts src/styles
git commit -m "feat: implement homepage posts list and post detail pages"
```

---

### Task 4: 增加 slug 唯一性校验与失败阻断

**Files:**
- Create: `scripts/validate-content.mjs`
- Modify: `package.json`
- Test: `npm run validate:content`, `npm run build`

- [ ] **Step 1: 先构造冲突用例（让校验脚本能失败）**

创建两篇文章都使用 `slug: "same-slug"`。

- [ ] **Step 2: 编写 slug 冲突检测脚本**

```js
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const postsDir = path.resolve("src/content/posts");
const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".md"));
const seen = new Map();

for (const file of files) {
    const full = path.join(postsDir, file);
    const raw = fs.readFileSync(full, "utf-8");
    const { data } = matter(raw);
    const slug = data.slug ?? file.replace(/\.md$/, "");
    if (seen.has(slug)) {
        console.error(`Slug 冲突: ${slug} -> ${seen.get(slug)} 与 ${file}`);
        process.exit(1);
    }
    seen.set(slug, file);
}

console.log("内容校验通过：未发现 slug 冲突");
```

- [ ] **Step 3: 在 `package.json` 挂接校验命令**

```json
{
  "scripts": {
    "validate:content": "node scripts/validate-content.mjs",
    "build": "npm run validate:content && astro build"
  }
}
```

- [ ] **Step 4: 运行并确认失败，再修复冲突后确认通过**

```bash
npm run validate:content
npm run build
```

Expected: 冲突时 FAIL；修复后 PASS。

- [ ] **Step 5: 提交校验能力**

```bash
git add scripts package.json
git commit -m "feat: add content validation for slug uniqueness"
```

---

### Task 5: 文档化手动发布、回滚与 Nginx 预留配置

**Files:**
- Create: `docs/deploy/manual-release.md`
- Create: `ops/nginx/myblog.conf.example`
- Create: `docs/runbook/rollback.md`

- [ ] **Step 1: 编写手动发布文档（含命令）**

```bash
npm run build
rsync -avz --delete dist/ user@vps:/var/www/myblog/releases/20260401/
ssh user@vps "ln -sfn /var/www/myblog/releases/20260401 /var/www/myblog/current && nginx -t && nginx -s reload"
```

- [ ] **Step 2: 提供 Nginx 示例配置（含 `/api/` 预留）**

```nginx
server {
    listen 443 ssl;
    server_name blog.example.com;

    root /var/www/myblog/current;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /assets/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 预留动态能力，后续接入服务时再启用
    # location /api/ {
    #     proxy_pass http://127.0.0.1:9000/;
    # }
}
```

- [ ] **Step 3: 编写回滚手册**

```bash
ssh user@vps
ls -1 /var/www/myblog/releases
ln -sfn /var/www/myblog/releases/<previous_release> /var/www/myblog/current
nginx -t && nginx -s reload
```

- [ ] **Step 4: 提交运维文档**

```bash
git add docs ops
git commit -m "docs: add manual deployment rollback and nginx template"
```

---

### Task 6: 最终验收与最小可用发布

**Files:**
- Modify: `README.md`
- Test: 全量验收命令与访问清单

- [ ] **Step 1: 补充 README 快速开始**

```md
## 开发
npm install
npm run dev

## 构建
npm run build

## 发布
参考 docs/deploy/manual-release.md
```

- [ ] **Step 2: 执行本地最终检查**

```bash
npm run validate:content
npm run build
```

Expected: 均 PASS。

- [ ] **Step 3: 按清单完成线上验收**

```text
1) 首页可访问
2) 文章列表倒序正确
3) 两篇文章详情页正常
4) 404 正常
5) 静态资源缓存头生效
6) HTTPS 正常
```

- [ ] **Step 4: 提交最终可用版本**

```bash
git add .
git commit -m "feat: deliver blog v1 with manual deploy workflow"
```

---

## Plan Self-Review

- **Spec coverage:** 已覆盖站点初始化、Markdown 内容模型、页面范围、手动部署、回滚策略、Nginx 预留扩展、发布验证。
- **Placeholder scan:** 无 TBD/TODO/“后续实现”类占位步骤；每个任务均给出文件和命令示例。
- **Type consistency:** frontmatter 字段、slug 规则、目录路径在各任务中保持一致。
