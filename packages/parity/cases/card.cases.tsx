import { h } from 'vue'
import VCard from '@hina-ui/vue/components/card/Card.vue'
import VCardLink from '@hina-ui/vue/components/card/CardLink.vue'
import { Card } from '@hina-ui/react/components/card/Card'
import { CardLink } from '@hina-ui/react/components/card/CardLink'
import { defineCases } from '../src/cases'

export default defineCases('Card', [
  {
    name: 'default',
    vue: () => h(VCard, null, () => '内容'),
    react: () => <Card>内容</Card>,
  },
  {
    name: 'unpadded',
    vue: () => h(VCard, { padded: false, as: 'article' }, () => '内容'),
    react: () => (
      <Card padded={false} as="article">
        内容
      </Card>
    ),
  },
  {
    name: 'with a card link and a button',
    vue: () =>
      h(VCard, null, () => [
        h('h3', [h(VCardLink, { href: '/reports/q3' }, () => '季度报告')]),
        h('button', { type: 'button' }, '下载'),
      ]),
    react: () => (
      <Card>
        <h3>
          <CardLink href="/reports/q3">季度报告</CardLink>
        </h3>
        <button type="button">下载</button>
      </Card>
    ),
  },
  {
    name: 'card link as a button with merged class',
    vue: () =>
      h(VCard, null, () =>
        h(VCardLink, { as: 'button', type: 'button', class: 'font-medium' }, () => '打开'),
      ),
    react: () => (
      <Card>
        <CardLink as="button" type="button" className="font-medium">
          打开
        </CardLink>
      </Card>
    ),
  },
  {
    name: 'card link as child',
    vue: () =>
      h(VCard, null, () =>
        h(VCardLink, { asChild: true }, () => h('a', { href: '/reports/q3' }, '季度报告')),
      ),
    react: () => (
      <Card>
        <CardLink asChild>
          <a href="/reports/q3">季度报告</a>
        </CardLink>
      </Card>
    ),
  },
])
