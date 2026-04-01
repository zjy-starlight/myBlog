# MyBlog

个人博客项目，使用 Astro + Tailwind + Markdown 构建，部署形态为静态站点（VPS + Nginx）。

## 开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

## 内容校验

```bash
npm run validate:content
```

## 发布

发布步骤见：

- `docs/deploy/manual-release.md`
- `docs/runbook/rollback.md`

Nginx 示例配置见：

- `ops/nginx/myblog.conf.example`
