# 回滚手册

## 适用场景

- 新版本发布后出现页面异常、资源 404、渲染错误等问题。

## 操作步骤

1. 登录 VPS：

```bash
ssh user@vps
```

2. 查看可用发布版本：

```bash
ls -1 /var/www/myblog/releases
```

3. 切回上一个稳定版本（替换 `<previous_release>`）：

```bash
ln -sfn /var/www/myblog/releases/<previous_release> /var/www/myblog/current
```

4. 校验并重载 Nginx：

```bash
nginx -t && nginx -s reload
```

5. 重新验证首页与文章详情页访问。
