# 待发布

## 新增

- `PluginDataDeclaration` 新增可选 `statementsBundle` 字段，`PluginDataStatement.path` 在使用单文件打包时可省略（仍强制校验整包与每条语句的 SHA-256）。
- `BuiltinPluginManifest` 新增可选静态声明字段 `contributes.views` 与 `activationEvents`，供宿主在不执行插件 JS 的前提下渲染导航入口并按需懒激活插件。
- 插件构建工具链新增 `buildStatementsBundle` 并在 `frontend-plugin-build` 中自动将声明的 SQL 语句打包为单一 `data/statements.bundle.json`。
- `@research-assistant/common-components` 新增 `./picker` 公开入口，提供共享的 `SearchablePicker` 与 `SearchablePickerPanel` 可搜索选择器组件。

## 修复

- 将 `@research-assistant/data/notes` 中的 `NOTE_CATALOG_COLLATION_VERSION` 同步更新为 `icu4x-2.4.1/zh-CN/kn-primary/v1`，与宿主自包含 ICU4X 排序键保持一致。
