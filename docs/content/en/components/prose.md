---
title: Prose
description: A rich text container that styles the native tags inside it.
links:
  - label: Source
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/prose/Prose.vue
---

<Demo name="prose/hero" />

## Usage {#usage}

```ts
import { Prose } from '@hina-ui/vue'
```

Native tags inside the container pick up the typography styles. Use it for rendered Markdown, rich text from an API, or content produced by an editor.

Pass an HTML string through `html`. The string is rendered during server-side rendering as well, and it takes precedence over the default slot. Content from untrusted sources must be sanitised before it is passed in.

<Demo name="prose/basic" />

## Examples {#examples}

### Tags it covers {#elements}

Headings, paragraphs, lists, description lists, quotations, code, tables, rules, marks and keys are all covered, and they match their component counterparts.

<Demo name="prose/elements" />

### Container tag {#as}

`as` chooses the tag to render, defaulting to `div`. A whole article can use `article`.

<Demo name="prose/as" />

### Outer margins {#spacing}

Elements are spaced vertically, but the top margin of the first child and the bottom margin of the last are removed, so the container leaves no extra gap inside a card.

<Demo name="prose/spacing" />

## Behaviour {#behavior}

- The line height is 1.7, and long words or URLs wrap instead of overflowing.
- Styling applies only to native tags inside the container; nothing outside is affected.

## API {#api}

### Props {#props}

| Prop      | Type                  | Default | Description                                                    |
| --------- | --------------------- | ------- | -------------------------------------------------------------- |
| `html`    | `string`              | —       | HTML string rendered as the content; replaces the default slot |
| `as`      | `string \| Component` | `'div'` | Element or component to render                                 |
| `asChild` | `boolean`             | `false` | Render nothing, merging into the single child                  |
| `class`   | `string`              | —       | Classes appended to the root                                   |

### Slots {#slots}

| Slot      | Description           |
| --------- | --------------------- |
| `default` | The rich text content |
