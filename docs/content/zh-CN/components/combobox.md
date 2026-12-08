---
title: Combobox
description: 边输入边筛选的选择框。
links:
  - label: 源码
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/combobox/Combobox.vue
  - label: Combobox
    href: https://reka-ui.com/docs/components/combobox
---

<Demo name="combobox/hero" />

## 用法 {#usage}

```ts
import { Combobox } from '@hina-ui/vue'
```

组合框由输入框与浮层列表组成，与 `Select` 共用同一套选项数据。`v-model` 绑定选中的值，输入文字即按选项文字筛选列表，末尾的按钮展开或者收起列表。输入区与输入框共用同一副输入面，未声明的属性都会传给内部的 `input`。

<Demo name="combobox/basic" />

组件从 `options` 推断完整选项类型，插槽中的 `option` 保留额外字段及其类型；`v-model` 仍绑定 `value`。类型定义见 [Select](/components/select#types)。

## 示例 {#examples}

### 分组 {#groups}

分组项带 `label` 与 `options`，筛选时空的分组会一并隐藏。

<Demo name="combobox/groups" />

### 远程数据 {#remote}

`ignoreFilter` 关闭本地筛选，`v-model:search` 提供输入文字，调用方将搜索结果直接传给 `options`。下拉列表只渲染这份结果。

`selectedOption` 单独提供已选项资料，`value` 与 `v-model` 匹配时用于显示名称，不会加入候选列表，也不会改变选中值。组件会记住选项名称，搜索结果替换或清空后仍能回显。资料异步到达或名称更新时同步显示，正在输入的搜索词不会被覆盖；关闭列表后恢复最新名称。同一值同时出现在两份资料中时，回显名称以 `selectedOption` 为准。

`loading` 将展开按钮中的箭头切换为加载指示，并保留输入、选择和清除操作。请求状态与防抖由调用方控制。

示例请求随文档发布的静态 JSON，并在调用方模拟筛选，无需服务端代理。接入实际接口时替换请求地址与结果映射。

<Demo name="combobox/remote" />

### 可清除 {#clearable}

`clearable` 在有值时显示清除按钮，点击后清空值与输入文字。

<Demo name="combobox/clearable" />

### 无匹配 {#empty}

::: vue

`#empty` 插槽替换输入文字没有匹配项时显示的提示。

:::

::: react

`empty` 替换输入文字没有匹配项时显示的提示。

:::

<Demo name="combobox/empty" />

### 尺寸 {#sizes}

三档尺寸与输入框相同。

<Demo name="combobox/sizes" />

### 形态 {#variants}

`primary` 直接放在页面底色上，带边框与阴影；`secondary` 放在卡片等表面内，只有一层浅色底。

<Demo name="combobox/variants" />

### 状态 {#states}

`invalid` 标出校验未通过，`disabled` 禁用整个组合框，选项上的 `disabled` 只禁用该项。

<Demo name="combobox/states" />

### 在表单中 {#form}

放进 [FormField](/components/form-field) 后，标签指向输入区，说明与错误信息由字段渲染并关联到控件；校验规则与提交交给 [Form](/components/form)。

<Demo name="combobox/form" />

### 虚拟滚动 {#virtual}

::: vue

`virtualize` 按需渲染可见范围附近的条目，与 [VirtualList](/components/virtual-list) 共用测量与滚动底层。默认关闭；可传 `{ estimateSize, overscan }` 调整预估行高和两侧预渲染数量，行高会按实际内容测量。键盘导航覆盖完整数据，禁用项会跳过。 搜索仍处理完整数据。 条目离开渲染范围后会卸载；插槽内需要持久保留的状态应按唯一 value 存在外部。

:::

::: react

`virtualize` 按需渲染可见范围附近的条目，与 [VirtualList](/components/virtual-list) 共用测量与滚动底层。默认关闭；可传 `{ estimateSize, overscan }` 调整预估行高和两侧预渲染数量，行高会按实际内容测量。键盘导航覆盖完整数据，禁用项会跳过。 搜索仍处理完整数据。 条目离开渲染范围后会卸载；`renderOption` 内需要持久保留的状态应按唯一 value 存在外部。

:::

<Demo name="combobox/virtual" />

## 行为 {#behavior}

- 点击输入区或者按下方向键打开列表，输入文字时按选项文字筛选，无匹配时显示提示。
- 选中后列表关闭，输入框显示选项文字；失焦时未选中的输入文字恢复为已选项，把文字删干净则清除选中值。
- 浮层贴着输入区展开，宽度与输入区相同，列表超出高度时在浮层内滚动。
- 展开按钮与清除按钮不会让输入区失焦。

## 无障碍 {#a11y}

- 输入区为 `role="combobox"` 并带 `aria-autocomplete="list"`，列表为 `role="listbox"`，选项为 `role="option"` 并带 `aria-selected`。
- 展开按钮不进入 Tab 序列，名称随语言包本地化。
- 加载时输入面设置 `aria-busy="true"`。
- 应当配合 `label` 元素或者 `aria-label` 提供名称。`invalid` 同时设置 `aria-invalid`。

## API {#api}

### Props {#props}

`T extends SelectOption` 从 `options` 与 `selectedOption` 推断，默认是 `SelectOption`。

| 属性             | 类型                       | 默认值      | 说明                                            |
| ---------------- | -------------------------- | ----------- | ----------------------------------------------- |
| `modelValue`     | `string \| number \| null` | —           | 选中的值                                        |
| `options`        | `SelectItems<T>`           | —           | 选项，类型见 [Select](/components/select#types) |
| `virtualize`     | `VirtualizeOptions`        | `false`     | 虚拟滚动；预估行高按内容，overscan 6            |
| `selectedOption` | `T \| null`                | —           | 已选项资料，仅用于回显，不加入候选列表          |
| `search`         | `string`                   | `''`        | 当前输入的文字，支持 `v-model:search`           |
| `placeholder`    | `string`                   | 语言包      | 无值时显示的文字                                |
| `ignoreFilter`   | `boolean`                  | `false`     | 是否交由调用方筛选                              |
| `loading`        | `boolean`                  | `false`     | 是否显示加载指示                                |
| `clearable`      | `boolean`                  | `false`     | 是否显示清除按钮                                |
| `open`           | `boolean`                  | `false`     | 浮层是否打开，支持 `v-model:open`               |
| `variant`        | `'primary' \| 'secondary'` | `'primary'` | 形态                                            |
| `size`           | `'sm' \| 'md' \| 'lg'`     | `'md'`      | 尺寸                                            |
| `invalid`        | `boolean`                  | `false`     | 是否校验未通过                                  |
| `disabled`       | `boolean`                  | `false`     | 是否禁用                                        |
| `class`          | `string`                   | —           | 追加至根元素的类名                              |

### 插槽 {#slots}

| 插槽     | 参数            | 说明                   |
| -------- | --------------- | ---------------------- |
| `option` | `{ option: T }` | 列表中每一项的内容     |
| `empty`  | —               | 没有匹配项时显示的提示 |

### 事件 {#events}

| 事件                | 参数                      | 说明         |
| ------------------- | ------------------------- | ------------ |
| `update:modelValue` | `value: string \| number` | 选中值变化   |
| `update:search`     | `search: string`          | 输入文字变化 |
| `update:open`       | `open: boolean`           | 浮层开合变化 |
| `clear`             | —                         | 被清空       |

```ts
type VirtualizeOptions = boolean | { estimateSize?: number; overscan?: number }
```
