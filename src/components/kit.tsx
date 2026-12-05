/**
 * Span's shared building blocks, following DESIGN.md.
 * Screens should be built from these so every page looks and behaves the same.
 * Styles live in styles.css under "Shared components" and use only the design tokens.
 */
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Sprout, Star } from 'lucide-react'
import { go } from '../lib/router'

/* ---------- PageHeader ---------- */

type PageHeaderProps = {
  title: ReactNode
  /** One short line of grey text under the title. */
  subtitle?: ReactNode
  /** Show the Back button. Off on the four main tabs. */
  back?: boolean
  /** Where Back goes when there is no history to return to. */
  backTo?: string
  /** Icon buttons on the right of the top bar. */
  actions?: ReactNode
}

export function PageHeader({ title, subtitle, back = true, backTo = '/', actions }: PageHeaderProps) {
  return (
    <header className="page-header">
      {(back || actions) && (
        <div className="page-header-bar">
          {back ? (
            <button type="button" className="page-header-back" onClick={() => (history.length > 1 ? history.back() : go(backTo))}>
              <ChevronLeft size={24} aria-hidden="true" /> Back
            </button>
          ) : (
            <span />
          )}
          {actions && <div className="page-header-actions">{actions}</div>}
        </div>
      )}
      <h1 tabIndex={-1}>{title}</h1>
      {subtitle && <p className="page-header-sub">{subtitle}</p>}
    </header>
  )
}

/* ---------- Section ---------- */

type SectionProps = {
  title?: ReactNode
  /** A text link on the right of the heading, such as "Show all". */
  action?: ReactNode
  id?: string
  children: ReactNode
}

export function Section({ title, action, id, children }: SectionProps) {
  const headingId = id ? `${id}-h` : undefined
  return (
    <section className="k-section" aria-labelledby={title ? headingId : undefined} id={id}>
      {(title || action) && (
        <div className="k-section-head">
          {title && <h2 id={headingId}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

/* ---------- Card ---------- */

/** A soft white card. Never put a Card inside a Card. */
export function Card({ children, as: Tag = 'div', className = '' }: { children: ReactNode; as?: 'div' | 'section' | 'article' | 'li'; className?: string }) {
  return <Tag className={`k-card ${className}`.trim()}>{children}</Tag>
}

/* ---------- ListRow ---------- */

type ListRowProps = {
  title: ReactNode
  /** Small grey line under the title. */
  meta?: ReactNode
  /** An icon or avatar on the left, in the text colour, with nothing behind it. */
  lead?: ReactNode
  /** Something on the right, such as a tag or a time. A chevron is added for links. */
  trail?: ReactNode
  href?: string
  onClick?: () => void
  pressed?: boolean
}

/** One row in a list. Put rows inside <List>; dividers are drawn between them. */
export function ListRow({ title, meta, lead, trail, href, onClick, pressed }: ListRowProps) {
  const inner = (
    <>
      {lead && <span className="list-row-lead">{lead}</span>}
      <span className="list-row-text">
        <span className="list-row-title">{title}</span>
        {meta && <span className="list-row-meta">{meta}</span>}
      </span>
      {trail && <span className="list-row-trail">{trail}</span>}
      {(href || onClick) && <ChevronRight size={20} aria-hidden="true" className="list-row-chevron" />}
    </>
  )
  return (
    <li>
      {href ? (
        <a className="list-row" href={href}>
          {inner}
        </a>
      ) : onClick ? (
        <button type="button" className="list-row" onClick={onClick} aria-pressed={pressed}>
          {inner}
        </button>
      ) : (
        <div className="list-row">{inner}</div>
      )}
    </li>
  )
}

/** A list of ListRows with thin dividers. `inCard` gives it the card surface. */
export function List({ children, inCard, label }: { children: ReactNode; inCard?: boolean; label?: string }) {
  return (
    <ul className={`list${inCard ? ' k-card list-card' : ''}`} aria-label={label}>
      {children}
    </ul>
  )
}

/* ---------- Button ---------- */

type Variant = 'main' | 'secondary' | 'link'
type Common = { variant?: Variant; block?: boolean; icon?: ReactNode; children: ReactNode }
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

/**
 * main: dark fill, the one action a screen is for (at most one per screen).
 * secondary: light grey fill, every other button, including Cancel.
 * link: blue text, for navigation.
 */
export function Button(props: AsButton | AsLink) {
  const { variant = 'secondary', block, icon, children, className = '', ...rest } = props
  const cls = `button button-${variant}${block ? ' button-block' : ''} ${className}`.trim()
  const body = (
    <>
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </>
  )
  if ('href' in rest && rest.href !== undefined) {
    return (
      <a className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {body}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {body}
    </button>
  )
}

/* ---------- Tag ---------- */

type TagKind = 'newcomer' | 'special' | 'now' | 'neutral'

const TAG_TEXT: Partial<Record<TagKind, string>> = {
  newcomer: 'For newcomers',
  special: 'Special event',
  now: 'Now',
}

/**
 * newcomer: green, "For newcomers". special: gold, "Special event". now: blue tint.
 * neutral: grey, for anything else. Every tag has words, never colour alone.
 */
export function Tag({ kind = 'neutral', icon, children }: { kind?: TagKind; icon?: ReactNode; children?: ReactNode }) {
  const defaultIcon = kind === 'newcomer' ? <Sprout size={16} /> : kind === 'special' ? <Star size={16} /> : null
  const shown = icon ?? defaultIcon
  return (
    <span className={`k-tag k-tag-${kind}`}>
      {shown && <span aria-hidden="true">{shown}</span>}
      {children ?? TAG_TEXT[kind]}
    </span>
  )
}
