import Link from 'next/link'
import type { ReactNode } from 'react'

import type { UserRole } from '@prisma/client'

/**
 * Admin shell.
 *
 * The admin surface is internal, not brand-critical — Phase 4 ADR-013 trades
 * pixel authorship for velocity here. What is NOT traded is accessibility:
 * this is the only interface the client uses regularly, the audience skews
 * 45+, and a keyboard trap or an unlabelled control is as much a defect here
 * as on the public site.
 *
 * Server Component. No client JavaScript — navigation is links, and the
 * current section is resolved server-side.
 */

interface NavItem {
  label: string
  href: string
  /** Omitted means visible to every role. */
  roles?: readonly UserRole[]
}

const NAV_SECTIONS: { heading: string; items: NavItem[] }[] = [
  {
    heading: 'Content',
    items: [
      { label: 'Dashboard', href: '/admin' },
      { label: 'Projects', href: '/admin/projects' },
      { label: 'Career', href: '/admin/career' },
      { label: 'Expertise', href: '/admin/expertise' },
      { label: 'Pages', href: '/admin/pages' },
      { label: 'Credentials', href: '/admin/credentials' },
    ],
  },
  {
    heading: 'Assets',
    items: [
      { label: 'Media', href: '/admin/media' },
      { label: 'Documents', href: '/admin/documents' },
    ],
  },
  {
    heading: 'Enquiries',
    items: [{ label: 'Enquiries', href: '/admin/enquiries' }],
  },
  {
    heading: 'Administration',
    items: [
      { label: 'Trash', href: '/admin/trash' },
      // Organisations, sectors and districts. Written a handful of times a
      // year, so it sits under Administration rather than competing with the
      // content sections for attention — but it MUST be reachable, because
      // both the project and career forms are dead ends without it.
      { label: 'Reference data', href: '/admin/reference' },
      // Permission and consent fields are Owner-only, so the screens that
      // manage them are too. Hiding a link is presentation, not security —
      // every route re-checks via `requireRole`.
      { label: 'People', href: '/admin/people', roles: ['OWNER'] },
      { label: 'Audit log', href: '/admin/audit', roles: ['OWNER'] },
      { label: 'Settings', href: '/admin/settings', roles: ['OWNER'] },
    ],
  },
]

export interface AdminShellProps {
  children: ReactNode
  user: { name: string; email: string; role: UserRole }
  /** Current pathname, for `aria-current`. */
  pathname: string
  attentionCount: number
  /**
   * Set while a privileged account still has to enrol a second factor.
   *
   * The guard already refuses every other route in that state. Rendering the
   * links anyway would mean every click bounces back to enrolment with no
   * explanation, which reads as a broken CMS rather than as a gate. The nav is
   * replaced by a sentence saying why.
   *
   * Presentation only — hiding a link has never been access control, and each
   * route re-checks for itself.
   */
  navigationLocked?: boolean
}

export function AdminShell({
  children,
  user,
  pathname,
  attentionCount,
  navigationLocked = false,
}: AdminShellProps) {
  return (
    <div className="admin-layout">
      {/* First tab stop. Keyboard users must not traverse ~15 nav links to
          reach the content on every single page. */}
      <a href="#admin-content" className="skip-link">
        Skip to content
      </a>

      <header className="admin-header">
        {/* Not a link while enrolment is pending: it points at the dashboard,
            which the guard bounces straight back. A control that visibly does
            nothing is worse than no control. */}
        {navigationLocked ? (
          <span className="admin-brand" aria-hidden="true">
            AHRR
          </span>
        ) : (
          <Link href="/admin" className="admin-brand">
            <span aria-hidden="true">AHRR</span>
            <span className="visually-hidden">Admin home</span>
          </Link>
        )}

        <div className="admin-header-meta">
          <span className="admin-user">
            {user.name}
            {/* Role is text, not a colour-coded chip. Colour alone conveys
                nothing to a colour-blind or screen-reader user. */}
            <span className="admin-role"> · {roleLabel(user.role)}</span>
          </span>
          <Link href="/" className="admin-link">
            View site
          </Link>
          <form action="/admin/sign-out" method="post">
            {/* A real POST form. Sign-out via GET is CSRF-able — an <img> tag
                on any page could sign the user out. */}
            <button type="submit" className="admin-link">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="admin-body">
        <nav className="admin-nav" aria-label="Admin sections">
          {navigationLocked ? (
            <p className="admin-nav-locked">
              The rest of the CMS opens once you have set up two-factor authentication.
            </p>
          ) : null}

          {navigationLocked ? null : NAV_SECTIONS.map((section) => {
            const visible = section.items.filter(
              (item) => item.roles === undefined || item.roles.includes(user.role),
            )
            if (visible.length === 0) return null

            const headingId = `nav-${section.heading.toLowerCase()}`

            return (
              <div key={section.heading} className="admin-nav-section">
                {/* Each group is labelled, so a screen reader announces
                    "Content, list, 6 items" rather than one flat list of 15. */}
                <h2 id={headingId} className="admin-nav-heading">
                  {section.heading}
                </h2>
                <ul aria-labelledby={headingId}>
                  {visible.map((item) => {
                    const isCurrent =
                      item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={isCurrent ? 'page' : undefined}
                          className="admin-nav-link"
                        >
                          {item.label}
                          {item.href === '/admin' && attentionCount > 0 && (
                            <span className="admin-badge">
                              {/* The count is inside the accessible name, not
                                  conveyed by a coloured dot alone. */}
                              <span aria-hidden="true">{attentionCount}</span>
                              <span className="visually-hidden">
                                {attentionCount} item{attentionCount === 1 ? '' : 's'} need attention
                              </span>
                            </span>
                          )}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>

        {/* `tabIndex={-1}` makes the skip link's target focusable, so focus
            actually lands here rather than merely scrolling. */}
        <main id="admin-content" className="admin-content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  )
}

function roleLabel(role: UserRole): string {
  switch (role) {
    case 'OWNER':
      return 'Owner'
    case 'EDITOR':
      return 'Editor'
    case 'CONTRIBUTOR':
      return 'Contributor'
    case 'VIEWER':
      return 'Viewer'
  }
}
