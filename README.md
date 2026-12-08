# Research Assistant SDK

独立 TypeScript SDK 工程，已恢复 Core、Data、Writing 和 Workbench SDK 的既有公共包，
九个公共包现已生成独立 ESM／声明产物。原后端 Rust DTO、编码器与执行协议已完成首轮
源码转写，并通过已列合同测试；完整产品接线与逐功能一致性验收仍按父仓计划推进。

| 目录 | 职责 |
|---|---|
| `packages/core/src` | 框架无关领域与 HBS 纯逻辑 |
| `packages/data/src` | 公开数据网关与共享控制器 |
| `packages/writing/src` | 纯写作契约与不变量 |
| `packages/workbench-sdk/src` | 前端声明、激活与公开能力接口 |
| `packages/workbench-backend-sdk/src` | 后端有限协议、路径规则与资源契约 |
| `packages/agent-api/src` | Agent 公开输入与编解码 |
| `packages/semantic-engine-api/src` | 向量存储公开 DTO |
| `packages/note-query/src` | Web／Node 共享查询与排序 |
| `packages/common-components/src` | 跨插件共享的领域中立 UI 组件（如 GalleryShell） |
| `tests/contracts` | 公共合同验收 |
| `tests/compatibility` | 固定样本与版本兼容验收 |

工程作为独立 Git submodule 维护自己的 pnpm 工作区、锁文件和构建工具。
消费者通过版本化包使用 SDK。Workbench SDK 的 UI／hook 声明继续由原 Core facade
绑定，领域包与 SDK 的独立执行入口通过各自公开 exports 消费。

## 公共包构建与验证

```sh
pnpm install --frozen-lockfile --ignore-scripts
node scripts/build.mts
node scripts/verify-consumer.mts
pnpm exec tsc -p tsconfig.scripts.json
node node_modules/vitest/vitest.mjs run
node --test packages/workbench-sdk/test/*.test.mjs
node scripts/verify-no-rust.mts
```

九包产物、`install-sdk.mts` 与完整性清单位于 `.tmp/artifacts/`。外部消费者在独立
临时目录离线安装九个 tarball，检查纯类型入口、UI 类型入口、
独立运行入口及资源，公开消费者不读取本工程私有源码。
`verify-no-rust.mts` 使用仅提供 Node、npm、pnpm 和 tar 的 PATH，再次执行构建、
独立安装、原测试和消费者验证，回执位于 `.tmp/stages-3/`。

本项目固定官方 TypeScript 7.0.2 原生 CLI，使用 NodeNext 和显式 ESM 导入路径。
九包及纯领域／UI 外部消费者均保留 `skipLibCheck=false` 和严格选项。
`patches/` 中的 ICU、Ariakit、BlockNote 补丁只修声明，运行文件字节保持不变。
对应来源与验证见父仓 `docs/migration/stages-3/sdk-backend-repair-task.md` 和
`sdk-ui-declaration-repair-task.md`。

Workbench 在自身目录执行 `pnpm sdk:install -- <本目录的绝对路径>/.tmp/artifacts`，
使用独立产物提供的原安装器。安装保留版本 pin、逐文件完整性、复用与 mtime、
原子切换和回滚；不从 SDK 私有源码建立运行依赖。

### 文件结果声明的状态

`PluginDataDeclaration.fileResults` 目前只有声明与构包校验，**宿主尚未实现文件结果协议，插件不能依靠它读取或返回文件**。非空声明要求后台协议 2、必需的 `core.plugin-file-results@1` Core 能力，并将每项绑定到同包的 exact JSON 只读操作和单文本列只读语句。声明本身不会授予文件或 SQL 权限。

现有 Workbench 尚未提供该能力；不要在正式插件中启用它。旧版宿主是否能激活由其能力解析决定，旧版后台数据解码器会拒绝新的声明字段。后续仍需完成 Core 的独立准入、握手、文件生命周期及实际调用验收，才能把该能力作为可用接口发布。

### 会话就绪查询的状态

`readConversationSessionReadiness` 目前仅有 SDK 类型声明；当前 Workbench 尚未发布 `core.agent.conversation-session-readiness` v1，也未提供该公共调用入口。声明不代表功能可用，正式插件应等待宿主发布该能力后再使用。查询结果只描述启动快照中的绑定解析和数据 schema 准备状态，不保证插件实例、渲染器或具体资源已就绪。

SDK 还定义了后台协议 2 的文件块帧和顺序读写 API，供宿主实现与定向合同验证使用；这不代表 Workbench 已接线。单块最多 64 KiB，EOF 是独立空块，路径与文件句柄不会交给插件。总量、期限、文件生命周期和发布结果由未来的宿主负责。

## 迁移验证

使用固定锁文件安装开发依赖后运行以下命令。

```sh
pnpm typecheck:validation
pnpm check:icu-query
```

比较探针使用官方预编译 ICU4X 2.4.0，记录原查询所需的 Unicode 和排序行为。
持久排序键与浏览器一致性继续按迁移计划验证，结果位于 `.tmp/stages-1-2/query/`。

阶段二的 `packages/note-query` 提供文本规范化、原反向键和外部排序引擎合同。
可执行测试与独立候选包通过以下入口验证。

```sh
node tests/compatibility/query-text-contract.mts
node tests/compatibility/query-duckdb-contract.mts
node tests/compatibility/query-index-contract.mts
node tests/compatibility/query-package.mts
```

DuckDB 探针要求 `.tmp/stages-1-2/query/duckdb/icu.duckdb_extension.wasm` 为已登记
SHA-256 的官方文件。Node 加载器使用其固定版本用户缓存，适配器仅原子发布校验过的
本地文件。测试保存创建回执，已有缓存按哈希复用。浏览器 IndexedDB 合同生成独立
ESM 供外部 Workbench 验证。候选 tarball 使用 `0.0.0-migration.2`，完整 SDK 交付继续
按迁移阶段实施。查询选型与已知差异见父仓 `docs/migration/stages-1-2/query-assessment.md`。
