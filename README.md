# 智启未来科技教育云平台

Vue 3 + Vite 前端，Spring Boot 3.5.6 + Spring Security + Spring JDBC 后端。支持分级账号、内容发布、素材、课程学习、教学批阅、作品审核、人工订单及运营统计。开发环境支持 H2，生产环境使用 MySQL。

## 项目结构

```text
project/
├── frontend/              # 前端源码、网页图片、前端检查脚本
├── backend/               # 后端源码、测试、运行时 SQL、Maven Wrapper
├── assets/                # 设计原图、设计参考和素材映射，不参与部署
├── docs/                  # 操作、数据库、开发规范和历史归档
├── deploy/                # 部署配置模板、启动脚本和第三方许可
├── scripts/               # 仓库校验、图片处理、打包及清理工具
├── .github/workflows/     # 持续集成和静态预览发布
└── pom.xml                # Maven 聚合入口
```

`production/` 为生成的服务器运行包；`artifacts/`、`frontend/dist/`、`backend/target/` 为生成目录。真实 `.env`、数据库和上传素材留在运行环境，不提交、不随构建复制。完整规范见 [项目目录规范](docs/project-structure.md)。

## 本地开发

需要 JDK 17+、Node.js 22.11+ 和 npm。首次构建需要联网下载依赖。

在 `backend` 启动后端：

```powershell
.\mvnw.cmd spring-boot:run
```

在 `frontend` 启动前端：

```powershell
npm ci
npm run dev
```

Linux/macOS 在根目录使用 `sh backend/mvnw spring-boot:run`；在 IDEA 可加载根目录 `pom.xml`，使用共享运行配置“Spring Boot 后端”，工作目录为 `backend`。

前端地址 `http://localhost:5173/`，后台入口 `http://localhost:5173/#/admin`。后端默认监听 `127.0.0.1:3001`，健康检查 `/api/health`，Vite 代理 `/api`。

未配置数据库时使用 H2，文件位于启动工作目录的 `data/`。开发环境首次创建管理员 `13800000000` / `DevAdmin123!`；已有账号不会随环境变量变化重置密码。可复制 `backend/.env.example` 为 `.env` 配置 MySQL、短信和管理员。详细说明见 [后端说明](backend/README.md)。

## 验证与构建

从根目录执行：

```powershell
node scripts/check-git-files.mjs
```

在 `backend` 执行：

```powershell
.\mvnw.cmd --batch-mode verify
```

在 `frontend` 执行：

```powershell
npm ci
npm run format:check
npm test
npm run build
npm run test:production
```

浏览器回归需要 Chromium，首次执行 `npx playwright install chromium`，然后 `npm run test:browser`。可通过 `BROWSER_EXECUTABLE` 指定已有浏览器；检查使用隔离的 H2 内存库。更多命令见 [前端说明](frontend/README.md)。

## 服务器部署

后端验证及前端构建成功后，在根目录生成发布包：

```powershell
node scripts/package-production.mjs
```

将 `production/` 中的运行文件传到服务器。服务器需要 JDK 17+、MySQL 8.0.16+、Nginx 和 HTTPS；无需上传源码、设计原图或 `node_modules`。填写生产配置，按 [生产部署说明](deploy/README.md) 启动，并配置同域 `/api` 代理。

生产使用 `prod,mysql`、实际 `PUBLIC_ORIGIN` 和管理员强密码；默认关闭公开短信注册，现有账号和分级开户可继续使用。启用短信需配置供应商，AI 可保持未配置。发布包不会复制本机密钥、账号数据库及上传素材；迁移已有服务时须另行迁移数据库和素材。

GitHub Pages 工作流用于静态预览；完整业务需要 Spring Boot 服务。发布包校验通过后，可运行 `powershell -File scripts/clean-generated.ps1` 预览生成目录清理范围，核对后加 `-Apply` 执行。

## 文档入口

- [服务器部署记录](docs/server-deployment.md)：当前域名、服务管理和首次登录方式。
- [部署前检查结果](docs/deployment-readiness.md)：本次整理、验证和剩余事项。
- [后台使用指南](docs/admin-guide.md)：角色、内容、教学、订单与素材管理。
- [数据库说明](docs/database.md)：表用途、SQL 来源及备份。
- [前端说明](frontend/README.md)：页面路由、素材与浏览器检查。
- [后端说明](backend/README.md)：接口、数据库、短信及生产配置。
- [素材源文件](assets/README.md)：原图、设计参考及图片再生成。
- [Git 工作流](docs/git-guide.md)：提交范围、共享钩子和持续集成。
- [历史复查记录](docs/archive/review-2026-11-09.md)：历史状态，仅供追溯。
