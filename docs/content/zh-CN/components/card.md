---
title: Card
description: 承载一组内容的容器，比页面底色高出一层。
links:
  - label: 源码
    href: https://github.com/Hikarinagi/ui/blob/main/packages/vue/src/components/card/Card.vue
---

<Demo name="card/hero" />

## 用法 {#usage}

```ts
import { Card } from '@hina-ui/vue'
```

卡片由三部分构成视觉：自身的背景色、一条细边框，以及一层静止状态的阴影，三者共同使它比页面底色高出一层。内容置于默认插槽中。

<Demo name="card/basic" />

卡片只负责这一层容器，不决定其中内容如何排布。内容的方向与间距应交由 `Stack`、`Inline` 等布局组件处理。

## 示例 {#examples}

### 内边距 {#padded}

卡片默认带有内边距，取值随密度变化。图片、表格等需要贴合卡片边缘的内容，应将 `padded` 设为 `false`，再由内部容器提供内边距。此时卡片会裁去溢出的部分，贴边内容的直角不会盖住卡片的圆角。

<Demo name="card/padded" />

若内容需要随圆角一同裁切，为卡片添加 `overflow-hidden`。

### 语义标签 {#as}

`as` 用于指定渲染的标签，默认为 `div`，仅在需要更准确的语义时替换：独立成篇的内容使用 `article`，页面中的一个区块使用 `section`；一组卡片构成列表时，容器使用 `ul`，每张卡片使用 `li`。

<Demo name="card/as" />

### 可点击的卡片 {#interactive}

卡片自身不带任何可点击的样式，既不会在悬停时改变颜色，也不会提升阴影层级。需要整张卡片可点击时，由调用方组合实现：`as="button"` 替换标签，`hn-interactive` 提供指针样式与焦点环，`hn-state-layer` 提供悬停时的状态层，`hn-press-lg` 将按压时的缩放幅度调整为适合大面积元素的档位，另置入一个 `Ripple`。

<Demo name="card/interactive" />

若卡片中仅有局部可点击，则不应如此处理：应在该处放置 `Button` 或 `Link`，卡片本身保持静态。

### 整卡链接 {#link}

卡片内还有自己的按钮或链接时，改用 `CardLink` 包裹标题。它渲染为 `a`，并在最近的 `Card` 上铺一层点击层：点击卡片任意位置都会跟随该链接，悬停时浮现状态层，键盘聚焦时焦点环画在整张卡片外。卡片内的链接、按钮、表单控件、`label` 以及带 `tabindex` 的元素位于点击层之上，各自响应。

<Demo name="card/link" />

`as="button"` 改为渲染按钮，`asChild` 把点击层合并到路由链接上。在 `Card` 以外的容器中使用时，为该容器加上 `hn-link-box` 类。点击层下方的文字无法用指针选中。

### 密度 {#density}

内边距取自密度 token，因此在任意祖先元素上设置 `data-density="compact"`，其范围内的卡片都会随之收紧，无需向卡片传入参数。

<Demo name="card/density" />

## 无障碍 {#a11y}

- 卡片默认渲染为 `div`，不带角色，屏幕阅读器按普通内容朗读。
- 整张卡片可点击时必须替换为 `button` 或链接。不应为 `div` 绑定点击事件，那样键盘无法触达，屏幕阅读器也无法识别其为控件。
- 使用 `CardLink` 时，链接的可访问名是它自身的文字，通常即标题。卡片内的其他控件仍各自是独立的 Tab 停靠点。
- 卡片内的标题使用 `Heading`，并选择恰当的 `level`，使其衔接页面已有的标题层级。

## API {#api}

### Props {#props}

| 属性       | 类型      | 默认值  | 说明                                         |
| ---------- | --------- | ------- | -------------------------------------------- |
| `padded`   | `boolean` | `true`  | 是否带内边距，取值随密度变化；关闭时裁去溢出 |
| `as`       | `string`  | `'div'` | 渲染的标签                                   |
| `as-child` | `boolean` | `false` | 不渲染自身标签，把样式合并到唯一的子元素     |
| `class`    | `string`  | —       | 追加至根元素的类名                           |

### Slots {#slots}

| 插槽      | 说明       |
| --------- | ---------- |
| `default` | 卡片的内容 |

### CardLink {#card-link}

| 属性       | 类型                  | 默认值  | 说明                           |
| ---------- | --------------------- | ------- | ------------------------------ |
| `as`       | `string \| Component` | `'a'`   | 渲染的元素或组件               |
| `as-child` | `boolean`             | `false` | 不渲染自身，合并至唯一的子元素 |
| `class`    | `string`              | —       | 追加至根元素的类名             |

| 插槽      | 说明                     |
| --------- | ------------------------ |
| `default` | 链接文字，通常为卡片标题 |
