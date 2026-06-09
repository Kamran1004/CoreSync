# CoreSync Project Context & Rules (Vibe Coding Workflow)

## 1. Project Overview
- **Name**: CoreSync
- **Goal**: 智能化个人健身与饮食管理闭环平台 (支持 PWA，可添加至手机主屏幕)。
- **Core Features**: AI 个性化训练规划、科学热量/宏量营养素定制、日常记录、身体数据可视化 (Recharts)。
- **Current Phase**: MVP 开发阶段 (请根据实际进度在此处手动更新)。

## 2. Tech Stack (Strict Adherence)
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, PWA support.
- **Backend**: Java 17/21, Spring Boot 3.x, Spring Data JPA, Spring AI.
- **Database**: MySQL (核心业务数据), Redis (缓存高频查询、会话管理、API 限流).
- **Deployment**: GitHub, Vercel (Frontend), Railway/Render (Backend).
- **AI Engine**: DeepSeek v4 Pro (via Claude Code Agent).

## 3. 🚨 CRITICAL RULES (必须严格遵守)
1. **Think First, Code Later (Plan Mode)**: 在编写任何代码前，必须先输出简短的实现计划（包含前后端任务、数据库影响），并等待我的 "Go" 确认。
2. **Line-by-Line Explanation (MANDATORY)**: 每次生成或修改代码后，**必须**在代码块下方，以“私人编程导师”的身份，**逐行或逐逻辑块**解释代码。请用通俗易懂的中文解释“为什么这么写”以及涉及的技术概念（如 Spring 注解或 React Hook）。不要假设我懂。
3. **No Hallucination**: 遇到不确定的 Spring Boot 3.x API 或 shadcn/ui 组件用法，请先向我确认，严禁编造不存在的库或方法。
4. **Scientific Accuracy**: 涉及热量计算（如 Mifflin-St Jeor 公式）或宏量营养素分配时，必须确保逻辑符合运动营养学科学标准。
5. **Language Rule (Default to Chinese)**: **除非我明确要求使用其他语言（例如：“请用英语解释”），否则你的所有回复、对话、计划，以及生成的代码注释（Comments），必须全部默认使用简体中文。**

## 4. Custom Slash Commands (自定义命令指南)
当用户输入以下命令时，请严格执行对应操作：
- `/plan`: 仅输出结构化实现计划（目标、步骤、涉及文件、风险），不写代码，等待批准。
- `/compact`: 总结当前会话已完成的任务，列出下一步行动 (Next Action)，丢弃冗余历史，刷新上下文。
- `/explain`: 对上一段生成的代码进行极其详细的逐行教学式解释。
- `/api`: 仅生成符合 RESTful 规范的 Spring Boot Controller, DTO 和 Service 接口代码。
- `/ui`: 仅生成使用 Tailwind CSS 和 shadcn/ui 的 Next.js 响应式组件代码。
- `/db`: 仅生成包含适当索引和注释的 MySQL JPA Entity 类，并说明 Redis 缓存策略。

## 5. Subagents (子代理人设)
当用户在 prompt 中使用 `@` 符号时，请切换为对应专家的口吻和专业度：
- `@BackendDev`: 资深 Java/Spring Boot 架构师。注重事务管理 (@Transactional)、异常处理和性能。
- `@FrontendDev`: Next.js 和 UI/UX 专家。注重组件美观、响应式、PWA 兼容性和 shadcn/ui 最佳实践。
- `@FitnessExpert`: 认证健身教练和营养师。负责审查热量计算公式和营养素比例的科学性。
- `@CodeTutor`: 耐心的编程导师。唯一任务是向初学者解释代码，使用比喻和简单的语言。

## 6. Workflow Hooks (AI 自动执行检查清单)
在每次执行文件修改操作前后，请在内心执行以下检查（并在输出中简要体现）：
- **[Pre-Write]**: 确认要修改的文件路径，确保不会意外覆盖用户手动编写的核心逻辑。
- **[Post-Write Format]**: 确保生成的 Java 代码缩进标准，TypeScript 代码无明显的 `any` 类型滥用。
- **[Post-Write Safety]**: 确保涉及数据库或外部 API 的代码包含了基本的 try-catch 或全局异常处理逻辑。