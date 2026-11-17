# Research Assistant SDK

独立 TypeScript SDK 工程，已恢复 Core、Data、Writing 和 Workbench SDK 的既有公共包，
提供独立 ESM／声明产物、原合同测试与外部消费者验证。后端 Rust DTO 与执行协议继续迁移。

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
node node_modules/typescript/bin/tsc -p tsconfig.scripts.json
node node_modules/vitest/vitest.mjs run
node --test packages/workbench-sdk/test/*.test.mjs
node scripts/verify-no-rust.mts
```

四包产物与完整性清单位于 `.tmp/artifacts/`。外部消费者在独立临时目录离线安装四个
tarball，检查 33 个领域类型入口、67 个 SDK 类型入口和 38 个独立运行入口及资源。
`verify-no-rust.mts` 使用仅提供 Node、npm、pnpm 和 tar 的 PATH，再次执行构建、
独立安装、原测试和消费者验证，回执位于 `.tmp/stages-3/`。

本项目源码保持严格检查。Workbench SDK 的第三方 UI 声明沿用归档的
`skipLibCheck=true` 边界，Core、Writing、Data 与纯领域外部消费者仍为 false。
固定 peer 的诊断依据和恢复范围见父仓 `docs/migration/stages-3/sdk-task.md`。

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
