import { cn } from '../../lib/cn'
import { Primitive, type PrimitiveElementProps } from '../../lib/primitive'

export interface ProseProps extends PrimitiveElementProps {
  html?: string
}

export function Prose({ as = 'div', asChild, html, className, children, ...attrs }: ProseProps) {
  return (
    <Primitive
      as={as}
      asChild={asChild}
      {...attrs}
      {...(html != null ? { dangerouslySetInnerHTML: { __html: html } } : { children })}
      className={cn('hn-prose', className)}
    />
  )
}
