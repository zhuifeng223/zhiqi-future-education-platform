# 设计源文件

本目录保存可重新生成网页图片的源文件，不属于服务器运行包。

| 路径 | 内容 |
| --- | --- |
| `source/home/` | 首页的 21 个原始素材，按网页用途命名 |
| `source/portal/` | 课程中心与培训中心二级页横幅 |
| `source/photography/` | 原有摄影的完整分辨率版本 |
| `source/design/homepage-reference.jpg` | 首页设计参考及关注二维码来源 |
| `source/design/banner-tech-v2.png` | 历史横幅设计稿，保留以便追溯 |
| `asset-manifest.json` | 原始文件名、相对仓库根目录的源文件路径、网页图和裁切尺寸 |

在根目录执行以下命令可重新生成前端图片，需要 Python 3 和 Pillow：

```powershell
python -m pip install -r scripts/requirements-assets.txt
python scripts/prepare-home-assets.py
python scripts/optimize-portal-images.py
```

输出位于 `frontend/img/`，来源说明见 [SOURCES.md](../frontend/img/SOURCES.md)。脚本直接读取本目录的规范原图，不依赖旧 `图片/图片/` 输入目录或本机临时检查产物。素材清单中的 `source` 保留最初收到的文件名作为来源信息；`original` 是当前实际源文件路径。
