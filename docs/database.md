# 数据库 SQL

开发环境可使用 H2；生产环境使用 MySQL 8.0.16+。数据库、专用账号和密码由部署环境提供，真实配置保存在未提交版本控制的 `backend/.env`。开发环境选择 `dev,mysql`，生产环境选择 `prod,mysql`。

MySQL 完整表结构统一维护在 [`schema-mysql.sql`](../backend/src/main/resources/schema-mysql.sql)。当前共 18 张表，启动自动创建缺失的表，无需重复手工导入。脚本使用 InnoDB 和 utf8mb4。

| 表 | 用途 |
| --- | --- |
| users | 六类用户、上下级关系及名额 |
| sessions | 登录会话摘要和有效期 |
| password_changes_required | 内部初始密码及重置密码的强制改密标记 |
| sms_codes | 验证码摘要、冷却和错误次数 |
| rate_limits | 注册、登录、改密码限流 |
| purchases | 购买确认凭证 |
| audit_logs | 账号操作记录 |
| operation_locks | 按机构、手机号和限流键的事务锁 |
| site_content | 内容草稿、发布快照及版本 |
| content_revisions | 内容历史版本 |
| media_assets | 素材元数据及访问范围，文件在独立目录 |
| platform_events | 内容、教学、审核和订单操作日志 |
| teaching_tasks | 教学任务及指定学生 |
| task_submissions | 作业提交、附件、评分及反馈 |
| learning_records | 章节完成状态与课程收藏 |
| student_works | 个人源码、作品及审核状态 |
| platform_orders | 商品价格快照、凭证及人工处理状态 |
| ai_usage | AI 调用状态与用量 |

管理员由 Spring Boot 初始化，SQL 不保存明文登录密码。更改结构时检查 MySQL 与 H2 两种方言并运行后端测试；已有表的字段变更需单独制定迁移方案，`CREATE TABLE IF NOT EXISTS` 不会自动修改已有字段。运行中的锁行不可手动删除。

H2 完整建表脚本为 [`schema.sql`](../backend/src/main/resources/schema.sql)，供自动化测试及未配置 MySQL 的环境使用。H2 数据文件位于启动工作目录下的 `data/`。H2 与 MySQL 之间没有自动数据迁移。

备份须同时包含数据库及 `MEDIA_DIRECTORY`（默认 backend/data/media）；先停止写入或使用一致性备份。建表不会自动导入或发布初始内容，管理员可在工作台导入草稿后检查发布。
