---
title: Button
description: Triggers a single action. Variant sets the visual style, tone sets the meaning.
links:
  - label: Source
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/button/Button.vue
---

<Demo name="button/hero" />

## Usage {#usage}

```ts
import { Button } from '@hina-ui/vue'
```

Give one screen a single primary action, put the rest in lighter variants, and use the neutral tone for cancelling.

<Demo name="button/basic" />

## Examples {#examples}

### Variants {#variants}

Five visual styles, growing lighter from solid to plain text. `link` keeps only the text and an underline, with no background and no press effect.

<Playground
  name="Button"
  label="Button"
  :controls="[
    { prop: 'variant', options: ['solid', 'soft', 'outline', 'ghost', 'link'] },
    { prop: 'tone', options: ['accent', 'neutral', 'danger'] },
  ]"
/>

### Tones {#tones}

Use `accent` for the primary action, `neutral` for secondary actions and cancelling, and `danger` for anything that cannot be undone. Tone and variant are independent.

<Playground
  name="Button"
  label="Confirm"
  :controls="[
    { prop: 'tone', options: ['accent', 'neutral', 'danger'] },
    { prop: 'variant', options: ['solid', 'soft', 'outline', 'ghost'] },
  ]"
/>

### Sizes {#sizes}

Four sizes, whose height and padding scale with density.

<Playground
  name="Button"
  label="Button"
  :controls="[
    { prop: 'size', options: ['xs', 'sm', 'md', 'lg'], default: 'md' },
    { prop: 'variant', options: ['solid', 'soft', 'outline'] },
  ]"
/>

### Density {#density}

Density is declared on a container and applies to every control inside it. The top row is the default density, the bottom row the compact one.

<Demo name="button/density" />

### Icons {#icons}

`#icon` holds a leading icon and `#trailing` a trailing one.

<Demo name="button/icons" />

### Icon only {#icon-only}

Use `IconButton` when a button holds only an icon. That component requires `label`, which serves as both the accessible name and the tooltip text.

<Demo name="button/icon-only" />

### Button groups {#group}

`ButtonGroup` joins several buttons into one unit, merging the corners and borders where they meet. `divider` adds a rule between adjacent buttons.

<Demo name="button/group" />

### States {#states}

With `loading` the button shows a spinner and refuses clicks, keyboard activation and form submission while keeping focus and its place in the tab order; with `disabled` it is unavailable.

<Playground
  name="Button"
  label="Save"
  :controls="[
    { prop: 'loading' },
    { prop: 'disabled' },
    { prop: 'variant', options: ['solid', 'soft', 'outline', 'ghost'] },
  ]"
/>

The spinner replaces the leading icon first; with no leading icon it replaces the trailing one; with neither it is centred over the label. The label then turns transparent but stays in place, so the width of the button does not change.

<Demo name="button/loading" />

### Submitting {#pending}

A click moves the button into the loading state, during which further clicks are ignored and the label changes with it.

<Demo name="button/loading-state" />

### Signing in with a provider {#sign-in}

::: vue

`block` makes the button fill the width of its container, with the brand icon in the leading slot.

:::

::: react

`block` makes the button fill the width of its container, with the brand icon passed through `icon`.

:::

<Demo name="button/sign-in" />

### Shape and width {#shape}

`pill` gives the button rounded ends and `block` makes it fill the width of its container.

<Playground
  name="Button"
  label="Continue"
  :controls="[{ prop: 'pill' }, { prop: 'block' }, { prop: 'size', options: ['xs', 'sm', 'md', 'lg'], default: 'md' }]"
/>

When the button's width is limited (for example with `max-w-full`), a `<Text truncate>` in the default slot is cut off with an ellipsis inside the button.

### Edge alignment {#edge}

`edge="start"` or `edge="end"` adds a negative margin on that side equal to the button's inline padding and border, so the label lines up with the content edge while the hover layer keeps its full size. On an icon-only button the margin equals the space between the box and the icon. It applies to every size and has no effect on the `link` variant.

<Demo name="button/edge" />

### As a link {#link}

::: vue

`as` renders the button as an `a` element or as `NuxtLink`, with the same appearance and interaction.

:::

::: react

`as` renders the button as an `a` element or as `Link` from `next/link`, with the same appearance and interaction.

:::

<Demo name="button/link" />

Where only the appearance of a link is wanted, without the semantics of a button, use the `Link` component rather than `variant="link"`.

::: vue

If the target component renders its own root element, use `asChild` instead: the button renders nothing itself and merges its classes and behaviour into the single child.

:::

::: react

If the target component renders its own root element, use `asChild` instead: the button renders nothing itself and merges its classes and behaviour into the single child. A Server Component cannot pass a component such as `Link` through `as`, so use `asChild` there as well.

:::

In this mode the child owns its content, including icons, ripples and loading indicators. `loading` still sets the busy state and blocks clicks.

::: vue

```vue
<template>
  <Button as-child>
    <NuxtLink to="/guide/installation">Get started</NuxtLink>
  </Button>
</template>
```

:::

::: react

```tsx
import Link from 'next/link'
import { Button } from '@hina-ui/react'

export function GetStarted() {
  return (
    <Button asChild>
      <Link href="/guide/installation">Get started</Link>
    </Button>
  )
}
```

:::

## Custom styles {#styling}

### Tailwind classes {#class}

Whatever is passed as `class` goes through tailwind-merge, where the later declaration of the same property wins, so `!important` is unnecessary.

<Demo name="button/custom" />

### Global overrides {#global}

The colours, corner radius and focus ring of a button all come from semantic variables. Redeclaring those variables in any scope changes the appearance of the buttons inside it.

```css
.brand-purple {
  --hn-accent: oklch(0.55 0.22 300);
  --hn-accent-on: #ffffff;
  --hn-focus-ring: oklch(0.5 0.22 300);
}
```

## Style reference {#style-reference}

### Size variables {#size-tokens}

| Variable             | Default    | Compact    |
| -------------------- | ---------- | ---------- |
| `--hn-control-h-xs`  | `1.5rem`   | `1.25rem`  |
| `--hn-control-h-sm`  | `1.75rem`  | `1.5rem`   |
| `--hn-control-h-md`  | `2.25rem`  | `1.875rem` |
| `--hn-control-h-lg`  | `2.75rem`  | `2.25rem`  |
| `--hn-control-px-xs` | `0.5rem`   | `0.25rem`  |
| `--hn-control-px-sm` | `0.625rem` | `0.375rem` |
| `--hn-control-px-md` | `1rem`     | `0.5rem`   |
| `--hn-control-px-lg` | `1.25rem`  | `0.75rem`  |
| `--hn-control-gap`   | `0.375rem` | `0.25rem`  |

The compact density suits dense interfaces such as admin tables. Density does not follow the device type, so if a touch screen needs larger hit targets, use the default density explicitly.

### State attributes {#state-attrs}

`disabled` on a native `button` uses the native `disabled`. Loading buttons and other elements carry the state in the following attributes.

| Attribute       | Meaning                                                     |
| --------------- | ----------------------------------------------------------- |
| `data-loading`  | Loading                                                     |
| `aria-busy`     | Loading, announced by screen readers                        |
| `data-disabled` | Loading or unavailable                                      |
| `aria-disabled` | Loading or unavailable, announced by screen readers         |
| `tabindex="-1"` | Unavailable non-`button` element, skipped by keyboard focus |

A loading button is never natively disabled: it keeps focus and stays in the tab order.

### Hover and press {#interaction}

- The focus ring appears on keyboard focus only; a mouse click leaves no outline.
- Hover and press add a translucent layer rather than replacing the background, and touch devices leave no lingering hover state.
- The ripple spreads from the point of contact, and the press layer no longer stacks on top of it. The `link` variant has no ripple.

## Accessibility {#a11y}

- An icon-only button must have an accessible name; without one, a warning is printed in development. Prefer `IconButton` directly.
- A loading button carries `aria-busy` and `aria-disabled`, which screen readers announce as busy and unavailable. Focus stays on it while it loads.

## API {#api}

### Props {#props}

| Prop       | Type                                                  | Default    | Description                                   |
| ---------- | ----------------------------------------------------- | ---------- | --------------------------------------------- |
| `as`       | `string \| Component`                                 | `'button'` | Element or component to render                |
| `asChild`  | `boolean`                                             | `false`    | Render nothing, merging into the single child |
| `variant`  | `'solid' \| 'soft' \| 'outline' \| 'ghost' \| 'link'` | `'solid'`  | Visual style                                  |
| `tone`     | `'accent' \| 'neutral' \| 'danger'`                   | `'accent'` | Semantic tone                                 |
| `size`     | `'xs' \| 'sm' \| 'md' \| 'lg'`                        | `'md'`     | Size                                          |
| `type`     | `'button' \| 'submit' \| 'reset'`                     | `'button'` | Native button type                            |
| `iconOnly` | `boolean`                                             | `false`    | Square button holding only an icon            |
| `block`    | `boolean`                                             | `false`    | Fill the width of the container               |
| `pill`     | `boolean`                                             | `false`    | Render with rounded ends                      |
| `edge`     | `'start' \| 'end'`                                    | —          | Cancel the inline padding on that side        |
| `loading`  | `boolean`                                             | `false`    | Whether it is loading                         |
| `disabled` | `boolean`                                             | `false`    | Whether it is disabled                        |
| `ripple`   | `boolean`                                             | `true`     | Enable the press ripple; no effect on `link`  |
| `class`    | `string`                                              | —          | Classes appended to the root                  |

### Slots {#slots}

| Slot       | Description                                               |
| ---------- | --------------------------------------------------------- |
| `default`  | The button content; multiple children are spaced apart    |
| `icon`     | Leading icon, replaced by the spinner while loading       |
| `trailing` | Trailing icon, replaced only when there is no leading one |
