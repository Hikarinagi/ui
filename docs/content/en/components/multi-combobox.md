---
title: MultiCombobox
description: Types to search and picks several items.
links:
  - label: Source
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/multi-combobox/MultiCombobox.vue
  - label: Combobox
    href: https://reka-ui.com/docs/components/combobox
---

<Demo name="multi-combobox/hero" />

## Usage {#usage}

```ts
import { MultiCombobox } from '@hina-ui/vue'
```

The multi combobox is the multi-value form of `Combobox`: type in the field to narrow the list, pick several items, and the chosen ones sit as chips before the text input, wrapping when they no longer fit. `v-model` binds an array of chosen values and `options` uses the types defined by [Select](/components/select#types). Attributes it does not declare land on the inner text input, so name it with `aria-label` or `aria-labelledby`.

<Demo name="multi-combobox/basic" />

It differs from `MultiSelect` in whether you type: a multi select picks from a fixed list and locks page scrolling while open; a multi combobox narrows the list by typing and never locks scrolling, so the field stays editable. It differs from `TagsInput` in where values come from: a tags input accepts any text, here every value must come from the options.

## Examples {#examples}

### Remote search {#remote}

::: vue

`ignoreFilter` disables local filtering, and `v-model:search` provides the input text. Pass remote search results directly to `options`. Supply selected item data separately through `selectedOptions`; each [Chip](/components/chip) resolves its name from the values in `v-model`. This data neither adds dropdown candidates nor selects additional values.

:::

::: react

`ignoreFilter` disables local filtering, and `search / onSearchChange` provides the input text. Pass remote search results directly to `options`. Supply selected item data separately through `selectedOptions`; each [Chip](/components/chip) resolves its name from the values in `value`. This data neither adds dropdown candidates nor selects additional values.

:::

Names are remembered when search results are replaced or cleared. Asynchronously supplied or updated names are reflected in the chips. When both sources contain the same value, `selectedOptions` takes precedence for the chip name. A selected value returned by the search still appears as a checked candidate.

The example prefills three tags before requesting search results. Debouncing and cancelling requests belong to the caller; `loading` replaces the toggle arrow with a loading indicator.

The example requests a static JSON file shipped with the docs and simulates filtering in the caller, without a server proxy. Replace the request URL and result mapping when connecting a search API.

<Demo name="multi-combobox/remote" />

### Custom content {#custom}

The `option` slot customises each row in the list, for example with a cover and an id.

The complete option type is inferred from `options`. Slot parameters preserve additional fields and their types; `v-model` still binds to an array of option values. See [Select](/components/select#types) for the type definitions.

<Demo name="multi-combobox/custom" />

### Clearable {#clearable}

`clearable` adds a button at the end that empties everything and returns focus to the input. Each chip has its own remove button, so it is off by default.

<Demo name="multi-combobox/clearable" />

### Sizes {#sizes}

`size` has three steps, `sm`, `md` and `lg`. With nothing chosen the height equals an input of the same step.

<Demo name="multi-combobox/sizes" />

### States {#states}

`invalid` gives the field a warning color and `disabled` disables the group. `variant="secondary"` is the flat form used inside a surface.

<Demo name="multi-combobox/states" />

### In a form {#form}

Inside a [FormField](/components/form-field) the label points at the input, and the description and error message are rendered by the field; validation rules and submission belong to the [Form](/components/form). The value is an array, so count limits go on the array.

<Demo name="multi-combobox/form" />

### Virtual scrolling {#virtual}

::: vue

`virtualize` renders rows near the viewport, sharing measurement and scrolling with [VirtualList](/components/virtual-list). It is off by default. Pass `{ estimateSize, overscan }` to configure estimated row height and the buffer on each side; actual heights are measured. Keyboard navigation covers the full collection and skips disabled items. Search still processes the full dataset. Rows unmount outside the rendered range; keep persistent slot state outside the row, keyed by its unique value.

:::

::: react

`virtualize` renders rows near the viewport, sharing measurement and scrolling with [VirtualList](/components/virtual-list). It is off by default. Pass `{ estimateSize, overscan }` to configure estimated row height and the buffer on each side; actual heights are measured. Keyboard navigation covers the full collection and skips disabled items. Search still processes the full dataset. Rows unmount outside the rendered range; keep persistent state of content rendered by `renderOption` outside the row, keyed by its unique value.

:::

<Demo name="multi-combobox/virtual" />

## Behavior {#behavior}

- Typing opens the list and filters it; the arrow keys move the highlight, Enter ticks or unticks the highlighted item, the list stays open and the typed text and its filtering stay put, so several items from one query can be ticked in a row; clearing the input brings the whole list back.
- Clicking the blank area of the field or the text of a chip focuses the input and opens the list, the same as clicking the input.
- With an empty input, Backspace removes the last chip.
- Esc or a click outside closes the list. Page scrolling is never locked.
- Chosen items stay ticked in the list; picking one again unticks it.

## Accessibility {#a11y}

- The text input is `role="combobox"`, the list is `role="listbox"` and each option is `role="option"` with `aria-selected`.
- Name the text input with `aria-label` or `aria-labelledby`; the remove, clear and toggle buttons carry names from the locale.
- `invalid` also sets `aria-invalid` on the text input.

## API {#api}

### Props {#props}

`T extends SelectOption` is inferred from `options` and `selectedOptions`, and defaults to `SelectOption`.

| Prop              | Type                       | Default     | Description                                                        |
| ----------------- | -------------------------- | ----------- | ------------------------------------------------------------------ |
| `modelValue`      | `Array<string \| number>`  | `[]`        | The chosen values                                                  |
| `options`         | `SelectItems<T>`           | —           | The items, see [Select](/components/select#types)                  |
| `virtualize`      | `VirtualizeOptions`        | `false`     | Virtual scrolling; content-based estimate, overscan 6              |
| `selectedOptions` | `T[]`                      | —           | Selected item data for chip labels only; not added to the dropdown |
| `placeholder`     | `string`                   | locale pack | Placeholder of the input while nothing is chosen                   |
| `search`          | `string`                   | `''`        | Text in the input; `v-model:search`                                |
| `ignoreFilter`    | `boolean`                  | `false`     | Whether to skip local filtering for remote search                  |
| `loading`         | `boolean`                  | `false`     | Whether the toggle arrow shows a spinner                           |
| `clearable`       | `boolean`                  | `false`     | Whether the clear-all button is shown                              |
| `name`            | `string`                   | —           | Form field name                                                    |
| `open`            | `boolean`                  | `false`     | Whether the list is open; `v-model:open`                           |
| `variant`         | `'primary' \| 'secondary'` | `'primary'` | Variant                                                            |
| `size`            | `'sm' \| 'md' \| 'lg'`     | `'md'`      | Size                                                               |
| `disabled`        | `boolean`                  | `false`     | Whether the group is disabled                                      |
| `invalid`         | `boolean`                  | `false`     | Whether the group failed validation                                |
| `class`           | `string`                   | —           | Classes appended to the root element                               |

### Slots {#slots}

| Slot     | Payload         | Description                        |
| -------- | --------------- | ---------------------------------- |
| `option` | `{ option: T }` | Content of each row in the list    |
| `empty`  | —               | Message shown when nothing matches |

### Events {#events}

| Event               | Payload                          | Description               |
| ------------------- | -------------------------------- | ------------------------- |
| `update:modelValue` | `value: Array<string \| number>` | The chosen values changed |
| `update:search`     | `value: string`                  | The typed text changed    |
| `update:open`       | `open: boolean`                  | The list opened or closed |
| `clear`             | —                                | Everything was cleared    |

```ts
type VirtualizeOptions = boolean | { estimateSize?: number; overscan?: number }
```
