---
title: Select
description: Picks one item from a list.
links:
  - label: Source
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/select/Select.vue
  - label: Select
    href: https://reka-ui.com/docs/components/select
---

<Demo name="select/hero" />

## Usage {#usage}

```ts
import { Select } from '@hina-ui/vue'
```

The select pairs a trigger with a floating list. `options` supplies the items and `v-model` binds the chosen value. Each option is `{ value, label }`, optionally with `description` and `disabled`; an item with `options` and no `value` is a group. The trigger shares the input's field surface.

<Demo name="select/basic" />

## Examples {#examples}

### Clear {#clearable}

::: vue

`clearable` shows a clear button when a value is set and the field is enabled. Activating it sets `v-model` to `null` and emits `clear`. Focus returns to the trigger and the list stays closed.

:::

::: react

`clearable` shows a clear button when a value is set and the field is enabled. Activating it calls `onValueChange` with `null`, then `onClear`. Focus returns to the trigger and the list stays closed.

:::

<Demo name="select/clearable" />

### Groups {#groups}

A group carries a `label` and its `options`, and can be mixed with plain options.

<Demo name="select/groups" />

### Custom content {#custom}

The `option` slot customises each row in the list and the `value` slot customises what the trigger shows; both receive the current option.

::: vue

The complete option type is inferred from `options`. Slot parameters preserve additional fields and their types; `v-model` still binds to `value`. Use `SelectOption<{ icon: Component }>` to declare extra fields; the example reads the icon directly from `option.icon`.

:::

::: react

The complete option type is inferred from `options`. Render function parameters preserve additional fields and their types; `value / onValueChange` still binds to `value`. Use `SelectOption<{ icon: LucideIcon }>` to declare extra fields; the example reads the icon directly from `option.icon`.

:::

<Demo name="select/custom" />

### Sizes {#sizes}

Three sizes, matching the input.

<Demo name="select/sizes" />

### Variants {#variants}

`primary` sits directly on the page background with a border and shadow; `secondary` sits inside a surface such as a card, with only a tinted fill.

<Demo name="select/variants" />

### States {#states}

`invalid` marks a failed validation, `disabled` disables the whole select, and `disabled` on an option disables that option only. An empty list shows a hint.

<Demo name="select/states" />

### In a form {#form}

Inside a [FormField](/components/form-field) the label points at the trigger, and the description and error message are rendered by the field and linked to it; validation rules, timing and submission belong to the [Form](/components/form).

<Demo name="select/form" />

### Virtual scrolling {#virtual}

::: vue

`virtualize` renders rows near the viewport, sharing measurement and scrolling with [VirtualList](/components/virtual-list). It is off by default. Pass `{ estimateSize, overscan }` to configure estimated row height and the buffer on each side; actual heights are measured. Keyboard navigation covers the full collection and skips disabled items. Rows unmount outside the rendered range; keep persistent slot state outside the row, keyed by its unique value.

:::

::: react

`virtualize` renders rows near the viewport, sharing measurement and scrolling with [VirtualList](/components/virtual-list). It is off by default. Pass `{ estimateSize, overscan }` to configure estimated row height and the buffer on each side; actual heights are measured. Keyboard navigation covers the full collection and skips disabled items. Rows unmount outside the rendered range; keep persistent state of content rendered by `renderOption` outside the row, keyed by its unique value.

:::

<Demo name="select/virtual" />

## Behaviour {#behavior}

- The list opens against the trigger at the same width, and scrolls inside the panel when it is taller than the space available.
- Page scrolling is locked while open; clicking outside or pressing Esc closes it.
- Arrow keys, Home, End and typing the first letters move the highlight.
- Choosing an option closes the list and returns focus to the trigger.
- Options render only while the list is open. With `name`, the hidden native `select` carries every option from `options` while closed, or only the chosen one with `virtualize`.

## Accessibility {#a11y}

- The trigger is `role="combobox"`, the list is `role="listbox"` and each option is `role="option"` with `aria-selected`.
- Pair it with a `label` element or an `aria-label` for its name. `invalid` also sets `aria-invalid`.

## API {#api}

### Props {#props}

`T extends SelectOption` is inferred from `options` and defaults to `SelectOption`.

| Prop           | Type                       | Default     | Description                                           |
| -------------- | -------------------------- | ----------- | ----------------------------------------------------- |
| `modelValue`   | `string \| number \| null` | —           | The chosen value                                      |
| `options`      | `SelectItems<T>`           | —           | The items, see the types below                        |
| `virtualize`   | `VirtualizeOptions`        | `false`     | Virtual scrolling; content-based estimate, overscan 6 |
| `clearable`    | `boolean`                  | `false`     | Whether the clear button is shown                     |
| `placeholder`  | `string`                   | locale pack | Text shown when nothing is chosen                     |
| `open`         | `boolean`                  | `false`     | Whether the list is open; `v-model:open`              |
| `variant`      | `'primary' \| 'secondary'` | `'primary'` | Variant                                               |
| `size`         | `'sm' \| 'md' \| 'lg'`     | `'md'`      | Size                                                  |
| `invalid`      | `boolean`                  | `false`     | Whether validation failed                             |
| `name`         | `string`                   | —           | Native form field name                                |
| `required`     | `boolean`                  | `false`     | Require a selection when `name` is set                |
| `autocomplete` | `string`                   | —           | Native form autofill hint                             |
| `disabled`     | `boolean`                  | `false`     | Whether the select is disabled                        |
| `class`        | `string`                   | —           | Classes appended to the root element                  |

### Slots {#slots}

| Slot     | Payload         | Description                     |
| -------- | --------------- | ------------------------------- |
| `value`  | `{ option: T }` | Content shown in the trigger    |
| `option` | `{ option: T }` | Content of each row in the list |

### Events {#events}

| Event               | Payload                           | Description               |
| ------------------- | --------------------------------- | ------------------------- |
| `update:modelValue` | `value: string \| number \| null` | The chosen value changed  |
| `update:open`       | `open: boolean`                   | The list opened or closed |
| `clear`             | —                                 | The selection was cleared |

### Types {#types}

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
