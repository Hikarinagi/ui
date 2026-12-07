import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'
import { Primitive, type PrimitiveElementProps } from '../../lib/primitive'

export interface CardLinkProps
  extends PrimitiveElementProps, Pick<ButtonHTMLAttributes<HTMLElement>, 'type'> {}

export function CardLink({ as = 'a', className, ...props }: CardLinkProps) {
  return (
    <Primitive as={as} data-hn-card-link="" {...props} className={cn('hn-card-link', className)} />
  )
}
