# 服务器部署记录

部署日期：2026-12-07（Asia/Shanghai）。本次为全新上线，没有迁移本机业务数据库或上传素材。

## 访问入口

- 网站：https://huichuangedu.com/
- 后台：https://huichuangedu.com/#/admin
- 健康检查：https://huichuangedu.com/api/health
- 服务器：`47.93.166.127`，Alibaba Cloud Linux 3，约 2 GB 内存。
- 运行目录：`/www/wwwroot/zhiqi`，Nginx 网站根目录为其 `frontend/`。

## 运行环境

| 项目 | 配置 |
| --- | --- |
| Java | OpenJDK 17，应用服务使用明确的 Java 17 路径；系统原有 Java 11 保留 |
| MySQL | 8.0.46，数据库 `zhiqi_platform`，专用账号 `zhiqi_app` |
| 数据库监听 | `127.0.0.1:3306`，应用连接要求 TLS |
| 后端监听 | `127.0.0.1:3001` |
| 应用模式 | `prod,mysql` |
| JVM | 初始堆 128 MB，最大堆 512 MB，最大元空间 192 MB |
| Nginx 配置 | `/www/server/panel/vhost/nginx/huichuangedu.com.conf` |
| HTTPS | Let's Encrypt，证书有效期至 2027-03-07 |
| 证书文件 | `/www/server/panel/vhost/letsencrypt/huichuangedu.com/` |
| 上传素材 | `/www/wwwroot/zhiqi/backend/data/media` |
| 生产配置 | `/www/wwwroot/zhiqi/backend/.env`，仅应用账号可读 |

网站及应用数据库已登记到宝塔。Java 后端由 systemd 管理，不通过宝塔 Java 项目插件启动；不要在面板额外启动第二个相同后端进程。

原 MySQL 5.7 中只有系统库。替换前已保存程序、配置、数据库目录、逻辑导出及宝塔元数据，备份路径为 `/root/zhiqi-before-deploy-20261207-183451`。这份备份属于部署前空库快照，不包含上线后新增的业务数据。

## 服务管理

```bash
systemctl status zhiqi --no-pager
systemctl restart zhiqi
journalctl -u zhiqi -n 100 --no-pager
curl -f https://huichuangedu.com/api/health
```

`zhiqi` 和 `mysqld` 已启用开机启动，已实际重启两项服务并验证健康接口恢复正常，没有重启整台服务器。

证书续期由 `zhiqi-cert-renew.timer` 管理，每天北京时间 04:20 后随机延迟不超过 30 分钟进行检查，剩余有效期不超过 30 天时续期，成功后检查并重载 Nginx。首次检查已成功执行；因证书新签发，未强制进行再次签发。

```bash
systemctl list-timers zhiqi-cert-renew.timer --no-pager
journalctl -u zhiqi-cert-renew.service -n 50 --no-pager
```

续期脚本位于 `/root/zhiqi-deploy-work/renew-certificate.py`，依赖宝塔自带 Python 和 ACME 模块；后续升级宝塔后应检查续期服务仍能正常运行。HTTP 的 ACME 验证路径已保留。

## 首次登录

管理员使用部署时提供的手机号。随机初始密码保存在服务器 `/root/zhiqi-first-login.txt`，文件权限为 `600`，没有写入本仓库。通过宝塔终端查看：

```bash
cat /root/zhiqi-first-login.txt
```

首次登录强制修改密码。管理员创建完成后已关闭环境配置中的自动开户，并清空配置中的初始管理员密码；初始登录文件不会随用户改密同步更新。

## 验证结果与内容状态

- 上传的运行包 101 个清单文件全部通过 SHA-256 验证。
- MySQL 已创建 18 张业务表，目前只有初始化管理员账号。
- 公网 HTTPS 首页、健康接口、HTTP 到 HTTPS 跳转通过检查。
- 浏览器已验证管理员登录、首次改密提示、Secure/HttpOnly 会话及退出失效。
- 首页图片解码、390px 手机布局、Python JavaScript/WASM 的 MIME 类型及 CORS 检查通过，没有页面运行错误。
- 公开短信注册关闭，未接入短信或 AI 供应商。
- 未自动导入或发布示例课程、新闻和商品；可以在后台导入初始草稿，核实内容后发布。

升级时先备份 MySQL 和上传素材，保留服务器 `.env` 和 `backend/data/`。不能用本地空数据库替换服务器库，也不要将整个项目根目录设为网站公开目录。

## 首页样式更新（2026-12-07）

按用户提供的首页参考图调整为更紧凑的排版：桌面主体最大宽度 1200px，横幅约 411px 高，栏目标题约 29px，课程卡片约 360px 高；页脚改为白底，移除贯穿页面底部的大幅插画背景。在 1760px 宽的检查视口中，首页由约 5648px 缩短为约 3692px。

本次更新只发布前端静态文件，数据库、后台内容和服务端配置不变。发布前备份现有前端，先上传带内容哈希的新资源，最后原子替换 `index.html`；旧资源暂时保留，支持已经打开的页面继续加载。

已完成前端格式检查、生产构建、首页 30 条路由及交互检查、10 种宽度的溢出与标题截断检查，以及 36 个公开页面的布局检查。新闻仍读取后台已发布数据，不会自动发布参考图中的示例资讯。

新版前端已于 2026-12-07 发布。旧版备份为 `/root/zhiqi-frontend-backups/20261207-194448`；线上浏览器实测主体宽度 1200px、横幅高度 411px、页面高度 3692px，白底页脚已生效，10 种宽度的布局与标题检查、产品分类、手机菜单、后台登录入口和后端健康检查均通过。证书续期及数据库服务保持运行。
