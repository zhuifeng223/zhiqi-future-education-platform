# 网页图片

这里只保存网页图片和来源说明。完整分辨率原图及设计参考统一存放在根目录 [assets/](../../assets/README.md)，不参与生产打包。

| 目录 | 用途 |
| --- | --- |
| `brand/` | Logo、网站图标、关注二维码 |
| `banners/` | 首页主视觉及课程、培训二级页横幅 |
| `banners/archive/` | 其他页面仍在使用的摄影背景 |
| `news/` | 热点资讯图片 |
| `courses/` | 课程展示图 |
| `products/` | 产品服务图 |
| `competitions/` | 赛事服务图 |
| `teachers/` | 教师成长栏目图 |
| `photography/` | 教学场景摄影 |
| `backgrounds/` | 学习及页脚插画背景 |

首页素材入口为 `src/data/homeAssets.js`。原始文件到网页图的映射见 [素材清单](../../assets/asset-manifest.json)，`original` 相对于仓库根目录，`web` 相对于本目录。

从根目录运行 `python scripts/prepare-home-assets.py` 生成首页与二级页横幅图片及二维码，运行 `python scripts/optimize-portal-images.py` 生成摄影 WebP。依赖安装见 [设计源文件说明](../../assets/README.md)。来源及许可见 [SOURCES.md](SOURCES.md)。
