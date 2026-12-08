---
title: Select
description: 从列表中选择一项。
links:
  - label: 源码
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/select/Select.vue
  - label: Select
    href: https://reka-ui.com/docs/components/select
---

<Demo name="select/hero" />

## 用法 {#usage}

```ts
import { Select } from '@hina-ui/vue'
```

下拉选择框由触发器与浮层列表组成。`options` 提供选项，`v-model` 绑定选中的值。每个选项是 `{ value, label }`，可以附带 `description` 与 `disabled`；带 `options` 且不带 `value` 的项是分组。触发器与输入框共用同一副输入面。

<Demo name="select/basic" />

## 示例 {#examples}

### 清除 {#clearable}

::: vue

`clearable` 在有值且未禁用时显示清除按钮。点击后将 `v-model` 设为 `null` 并触发 `clear`，焦点回到触发器，列表保持关闭。

:::

::: react

`clearable` 在有值且未禁用时显示清除按钮。点击后以 `null` 调用 `onValueChange`，再调用 `onClear`，焦点回到触发器，列表保持关闭。

:::

<Demo name="select/clearable" />

### 分组 {#groups}

分组项带 `label` 与 `options`，可以与普通选项混排。

<Demo name="select/groups" />

### 定制内容 {#custom}

`option` 插槽定制列表中每一项的内容，`value` 插槽定制触发器里显示的内容，两者都能拿到当前选项。

::: vue

组件从 `options` 推断完整选项类型，插槽中的 `option` 保留额外字段及其类型；`v-model` 仍绑定 `value`。可用 `SelectOption<{ icon: Component }>` 声明额外字段，示例直接通过 `option.icon` 读取图标。

:::

::: react

组件从 `options` 推断完整选项类型，渲染函数中的 `option` 保留额外字段及其类型；`value / onValueChange` 仍绑定 `value`。可用 `SelectOption<{ icon: LucideIcon }>` 声明额外字段，示例直接通过 `option.icon` 读取图标。

:::

<Demo name="select/custom" />

### 尺寸 {#sizes}

三档尺寸与输入框相同。

<Demo name="select/sizes" />

### 形态 {#variants}

`primary` 直接放在页面底色上，带边框与阴影；`secondary` 放在卡片等表面内，只有一层浅色底。

<Demo name="select/variants" />

### 状态 {#states}

`invalid` 标出校验未通过，`disabled` 禁用整个选择框，选项上的 `disabled` 只禁用该项。选项为空时列表显示提示。

<Demo name="select/states" />

### 在表单中 {#form}

放进 [FormField](/components/form-field) 后，标签指向触发器，说明与错误信息由字段渲染并关联到它；校验规则、校验时机与提交交给 [Form](/components/form)。

<Demo name="select/form" />

### 虚拟滚动 {#virtual}

::: vue

`virtualize` 按需渲染可见范围附近的条目，与 [VirtualList](/components/virtual-list) 共用测量与滚动底层。默认关闭；可传 `{ estimateSize, overscan }` 调整预估行高和两侧预渲染数量，行高会按实际内容测量。键盘导航覆盖完整数据，禁用项会跳过。 条目离开渲染范围后会卸载；插槽内需要持久保留的状态应按唯一 value 存在外部。

:::

::: react

`virtualize` 按需渲染可见范围附近的条目，与 [VirtualList](/components/virtual-list) 共用测量与滚动底层。默认关闭；可传 `{ estimateSize, overscan }` 调整预估行高和两侧预渲染数量，行高会按实际内容测量。键盘导航覆盖完整数据，禁用项会跳过。条目离开渲染范围后会卸载；`renderOption` 渲染的内容中需要持久保留的状态应按唯一 value 存在外部。

:::

<Demo name="select/virtual" />

## 行为 {#behavior}

- 浮层贴着触发器展开，宽度与触发器相同，列表超出高度时在浮层内滚动。
- 打开期间页面锁定滚动，点击外部或者按 Esc 关闭。
- 支持方向键、Home、End 以及输入首字母快速定位。
- 选中后浮层关闭，焦点回到触发器。
- 选项只在列表打开时渲染。设置 `name` 后，隐藏的原生 `select` 在关闭时也带有 `options` 中的全部选项；开启 `virtualize` 时只带已选项。

## 无障碍 {#a11y}

- 触发器为 `role="combobox"`，列表为 `role="listbox"`，选项为 `role="option"` 并带 `aria-selected`。
- 应当配合 `label` 元素或者 `aria-label` 提供名称。`invalid` 同时设置 `aria-invalid`。

## API {#api}

### Props {#props}

`T extends SelectOption` 从 `options` 推断，默认是 `SelectOption`。

| 属性           | 类型                       | 默认值      | 说明                                 |
| -------------- | -------------------------- | ----------- | ------------------------------------ |
| `modelValue`   | `string \| number \| null` | —           | 选中的值                             |
| `options`      | `SelectItems<T>`           | —           | 选项，见下方类型                     |
| `virtualize`   | `VirtualizeOptions`        | `false`     | 虚拟滚动；预估行高按内容，overscan 6 |
| `clearable`    | `boolean`                  | `false`     | 是否显示清除按钮                     |
| `placeholder`  | `string`                   | 语言包      | 无值时显示的文字                     |
| `open`         | `boolean`                  | `false`     | 浮层是否打开，支持 `v-model:open`    |
| `variant`      | `'primary' \| 'secondary'` | `'primary'` | 形态                                 |
| `size`         | `'sm' \| 'md' \| 'lg'`     | `'md'`      | 尺寸                                 |
| `invalid`      | `boolean`                  | `false`     | 是否校验未通过                       |
| `name`         | `string`                   | —           | 原生表单字段名                       |
| `required`     | `boolean`                  | `false`     | 设置 `name` 后启用原生必填校验       |
| `autocomplete` | `string`                   | —           | 原生表单自动填充提示                 |
| `disabled`     | `boolean`                  | `false`     | 是否禁用                             |
| `class`        | `string`                   | —           | 追加至根元素的类名                   |

### 插槽 {#slots}

| 插槽     | 参数            | 说明               |
| -------- | --------------- | ------------------ |
| `value`  | `{ option: T }` | 触发器里显示的内容 |
| `option` | `{ option: T }` | 列表中每一项的内容 |

### 事件 {#events}

| 事件                | 参数                              | 说明         |
| ------------------- | --------------------------------- | ------------ |
| `update:modelValue` | `value: string \| number \| null` | 选中值变化   |
| `update:open`       | `open: boolean`                   | 浮层开合变化 |
| `clear`             | —                                 | 清除选中值   |

### 类型 {#types}

```ts
type SelectOption<T extends object = object> = {
  value: string | number
  label: string
  description?: string
  disabled?: boolean
} & T

interface SelectOptionGroup<T extends SelectOption = SelectOption> {
  label: string
  options: T[]
}

type SelectItems<T extends SelectOption = SelectOption> = Array<T | SelectOptionGroup<T>>
```

```ts
type VirtualizeOptions = boolean | { estimateSize?: number; overscan?: number }
```
