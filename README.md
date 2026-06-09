# 🏋️ CoreSync

智能化个人健身与饮食管理平台。支持 PWA，可添加至手机主屏幕。

## 功能

- 📱 **手机号注册/登录** — JWT 令牌认证
- 📊 **身体数据追踪** — 体重、三围、可视化图表（Recharts）
- 🍎 **饮食记录** — 60+ 食物库、热量/宏量营养素计算、Mifflin-St Jeor 公式
- 💪 **训练记录** — 35+ 动作库、分组记录、AI 训练计划生成
- 📈 **营养目标** — 根据身体数据自动计算每日热量和宏量营养素目标
- 📲 **PWA** — 可安装到手机主屏幕

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | Next.js 16、TypeScript、Tailwind CSS、shadcn/ui、Recharts |
| 后端 | Java 22、Spring Boot 3.3、Spring Security、Spring Data JPA |
| 数据库 | MySQL 8、Redis |
| AI | DeepSeek v4 Pro（训练计划生成） |
| 部署 | Cloudflare Tunnel（内网穿透）+ Spring Boot 静态资源服务 |

## 项目结构

```
CoreSync/
├── frontend/                    # 前端（Next.js，静态导出）
│   └── src/
│       ├── app/                 # 页面路由
│       │   ├── login/           # 登录页
│       │   ├── register/        # 注册页
│       │   ├── dashboard/       # 仪表盘
│       │   ├── nutrition/       # 饮食记录
│       │   ├── workout/         # 训练记录
│       │   └── body-data/       # 身体数据图表
│       ├── components/ui/       # shadcn/ui 组件
│       ├── lib/api.ts           # API 调用封装
│       └── types/               # TypeScript 类型
│
├── backend/                     # 后端（Spring Boot）
│   └── src/main/java/com/coresync/
│       ├── config/              # Security / CORS / MVC 配置
│       ├── controller/          # REST API 接口
│       ├── service/             # 业务逻辑
│       ├── model/
│       │   ├── entity/          # JPA 实体（数据库表映射）
│       │   └── dto/             # 请求/响应对象
│       ├── repository/          # 数据库操作
│       └── security/            # JWT 令牌
```

## 数据库表

```
users                 — 用户（phone, password_hash）
user_profile          — 身体资料（gender, age, height, weight, goal）
food_items            — 食物库（60 种，含热量/蛋白/碳水/脂肪）
exercises             — 动作库（35 个，按部位分类）
nutrition_targets     — 每日营养目标
nutrition_logs        — 饮食记录
workout_logs          — 训练记录
workout_sets          — 训练组详情
workout_plans         — AI 训练计划
body_measurements     — 身体测量历史
```

## 本地运行

### 前提

- JDK 22+
- Maven 3.8+
- Node.js 20+
- MySQL 8
- Redis

### 1. 创建数据库

```sql
CREATE DATABASE coresync DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 启动后端

```bash
cd backend

# Windows CMD
set MYSQL_PASSWORD=你的MySQL密码
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx512m"

# macOS / Linux / Git Bash
export MYSQL_PASSWORD="你的MySQL密码"
mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx512m"
```

首次启动自动建表 + 导入种子数据（60 食物 + 35 动作）。

后端运行在 `http://localhost:8080`。

### 3. 构建前端

```bash
cd frontend
npm install
npm run build
cp -r out ../backend/src/main/resources/static
```

### 4. 公网访问（可选）

```bash
cloudflared tunnel --url http://localhost:8080
```

把输出的 `https://xxx.trycloudflare.com` 发给任何人即可访问。

## 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `MYSQL_PASSWORD` | MySQL 密码 | `root` |
| `MYSQL_USER` | MySQL 用户名 | `root` |
| `DATABASE_URL` | 数据库连接 | `jdbc:mysql://localhost:3306/coresync` |
| `REDIS_HOST` | Redis 地址 | `localhost` |
| `REDIS_PORT` | Redis 端口 | `6379` |
| `JWT_SECRET` | JWT 签名密钥 | `coresync-jwt-dev-secret` |
| `NEXT_PUBLIC_API_URL` | 前端 API 地址 | `/api` |
| `PORT` | 服务端口 | `8080` |

## API 接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 注册 | 否 |
| POST | `/api/auth/login` | 登录 | 否 |
| GET | `/api/user/profile` | 获取个人资料 | 是 |
| PUT | `/api/user/profile` | 更新资料 | 是 |
| GET | `/api/food?search=` | 搜索食物 | 否 |
| GET | `/api/exercise?bodyPart=` | 动作列表 | 否 |
| GET | `/api/nutrition/target/today` | 今日营养目标 | 是 |
| GET | `/api/nutrition/summary/today` | 今日饮食汇总 | 是 |
| POST | `/api/nutrition/log` | 记录饮食 | 是 |
| GET | `/api/workout/log` | 训练记录 | 是 |
| POST | `/api/workout/log` | 记录训练 | 是 |
| POST | `/api/workout/plan/generate` | 生成训练计划 | 是 |
| POST | `/api/body/measurement` | 记录身体数据 | 是 |
| GET | `/api/body/measurement?period=` | 身体数据图表 | 是 |

## 部署架构

```
用户浏览器
    ↓ HTTPS
Cloudflare Tunnel（免费）
    ↓
localhost:8080（Spring Boot）
    ├── /          → 前端静态页面
    ├── /api/*     → REST API
    ├── /login     → login.html
    ├── /register  → register.html
    └── ...
         ↓
    MySQL + Redis（本地）
```

前后端同源部署，无 CORS 问题。

## 许可

MIT License
