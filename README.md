# 个人作品集网站

这是一个可直接部署到 GitHub Pages 的纯静态个人作品集网站，不依赖飞书。

## 功能

- 首页介绍
- 作品分类筛选
- 视频弹窗预览
- 响应式布局
- 可公开访问
- 适合个人分享和对外展示

## 文件说明

- `index.html` 页面入口
- `styles.css` 页面样式
- `script.js` 前端交互与渲染
- `api/portfolio.json` 作品数据

## 本地运行

建议用静态服务器打开，不要直接双击 HTML。

```bash
python -m http.server 8000
```

然后访问：

```text
http://localhost:8000
```

## 修改作品内容

编辑 `api/portfolio.json` 即可更新作品卡片。

每个作品建议包含：

- `title`
- `categories`
- `duration`
- `tools`
- `description`
- `cover`
- `video`

## 上线到 GitHub Pages

1. 把代码推到 GitHub
2. 打开仓库 `Settings`
3. 进入 `Pages`
4. 选择 `Deploy from a branch`
5. 分支选 `main`
6. 路径选 `/root`
7. 保存并等待部署完成

部署后，任何人都可以通过公开网址访问你的作品集。
