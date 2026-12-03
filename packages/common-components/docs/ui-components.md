# Common Components 组件目录

`@research-assistant/common-components` 是跨插件复用的领域中立 UI 组件，作为 SDK 的公共包随 `install-sdk` 安装。共享组件只负责外壳、搜索、筛选、排序、布局控件和通用状态；卡片、领域动作、缩略图、持久化和工作区生命周期留在插件。

## Gallery

`GalleryShell`、`GalleryToolbar`、`GalleryCollection`、`GalleryEmptyState`、`GalleryNoResults` 和 `GalleryErrorState` 位于 `src/gallery/`，通过 `@research-assistant/common-components/gallery` 使用。样式由该入口自行引入，不需要也不支持单独引入 `styles.css`。

| 信息 | 内容 |
| --- | --- |
| 使用时机 | 插件的对象列表需要同一套工具栏、搜索、网格/列表和空态时。卡片与领域动作留在插件。 |
| 使用入口 | `@research-assistant/common-components/gallery`。插件在 `package.json` 声明 `"@research-assistant/common-components": "0.1.0"`，并在 `pnpm-workspace.yaml` 的 `overrides` 里指到 `.dependencies/sdk/web/common-components-<版本>.tgz`，然后 `pnpm install`。 |
| 交互约定 | 工具栏一行排列，依次为范围、搜索、排序、显示方式、操作；窄于 560px 时只有搜索换行到首行。区间与排序为分段控件，选中项白底加浅阴影。显示方式与操作为图标按钮，提示由使用方通过 `hint` 传入并显示在下方；没有 `hint` 时图标按钮不带提示。⌘K／Ctrl K 聚焦搜索，Esc 清除，搜索框有内容时以清除按钮代替快捷键提示。字号使用共享 `--ui-font-label` 等变量。 |
| 实际用法 | `plugins/ra-wechat-post/src/features/WechatPostGallery.tsx` 传入 `ControlHint placement="bottom"` 作为 `hint`。 |
| 预览与 Mock | 调用方的 preview 装配同一生产组件，数据来自各自的仓储或适配器；本包不含 Mock。 |

组件样式使用 `#f1f0ea` 工作区、`#fffefa` 卡片、`#d9d8d0` 分隔线、`#7a9884` focus ring 和 `--ui-font-*` 字体变量。需要改变外观时先修改这里的共享 token，再检查调用方。
