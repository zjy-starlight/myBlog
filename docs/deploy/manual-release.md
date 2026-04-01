# 手动发布指南

## 前提条件

- 本地已安装 Node.js 与 npm。
- VPS 已安装并启用 Nginx。
- 已通过 SSH Key 连接 VPS。

## 发布步骤

1. 在本地构建产物：

```bash
npm run build
```

2. 使用 `rsync` 上传构建目录（示例）：

```bash
rsync -avz --delete dist/ user@vps:/var/www/myblog/releases/20260401/
```

3. 登录 VPS 切换当前版本并重载 Nginx：

```bash
ssh user@vps "ln -sfn /var/www/myblog/releases/20260401 /var/www/myblog/current && nginx -t && nginx -s reload"
```

## 发布后检查

- 访问首页是否正常。
- 访问文章列表页是否正常。
- 访问至少两篇文章详情页。
- 检查 HTTPS 证书状态。
