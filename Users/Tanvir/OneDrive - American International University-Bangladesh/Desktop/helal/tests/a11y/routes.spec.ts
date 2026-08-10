import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * Accessibility sweep.
 *
 * Automated tooling catches roughly a third of real accessibility defects.
 * This suite is therefore a floor, not a certificate — the manual NVDA and
 * VoiceOver passes on the five core routes remain mandatory before release
 * (04-TECHNICAL-ARCHITECTURE.md §11.3).
 *
 * What it does catch reliably: missing labels, contrast failures, broken
 * heading order, unlabelled landmarks, and duplicate ids. Those are also the
 * defects most likely to be introduced by a routine change, which is why this
 * runs on every pull request.
 */

/** Public routes. Admin routes need a session and are covered separately. */
const PUBLIC_ROUTES = [
  { path: '/', name: 'Landing' },
  { path: '/work', name: 'Work index' },
  { path: '/career', name: 'Career' },
  { path: '/expertise', name: 'Expertise' },
  { path: '/leadership', name: 'Leadership' },
  { path: '/about', name: 'About' },
  { path: '/credentials', name: 'Credentials' },
  { path: '/contact', name: 'Contact' },
  { path: '/sitemap', name: 'Sitemap' },
  { path: '/privacy', name: 'Privacy' },
  { path: '/terms', name: 'Terms' },
  { path: '/admin/sign-in', name: 'Sign in' },
  { path: '/this-route-does-not-exist', name: '404' },
]

/**
 * Three breakpoints, matching the design canvases. Contrast and target size
 * are the same everywhere, but reflowed layouts routinely break heading order
 * and reading order — the tablet breakpoint in particular, where the whole
 * right-margin system moves inline.
 */
const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
]

async function scan(page: Page, colorScheme: 'light' | 'dark') {
  await page.emulateMedia({ colorScheme })

  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
}

for (const route of PUBLIC_ROUTES) {
  for (const viewport of VIEWPORTS) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${route.name} — ${viewport.name} — ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })
        await page.goto(route.path)

        const results = await scan(page, colorScheme)

        // Violations are printed in full. A bare count tells whoever reads the
        // failure nothing about what to fix.
        expect(
          results.violations,
          results.violations
            .map(
              (violation) =>
                `${violation.id}: ${violation.help}\n  ${violation.nodes.map((node) => node.target.join(' ')).join('\n  ')}`,
            )
            .join('\n\n'),
        ).toEqual([])
      })
    }
  }
}

test.describe('keyboard operability', () => {
  test('skip link is the first tab stop and moves focus to the content', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')

    const skipLink = page.locator(':focus')
    await expect(skipLink).toHaveText(/skip to content/i)

    await page.keyboard.press('Enter')
    await expect(page.locator('#main-content, main')).toBeFocused()
  })

  test('every interactive element on the landing page is reachable by keyboard', async ({ page }) => {
    await page.goto('/')

    const interactive = await page.locator('a[href], button, input, select, textarea').count()

    let reached = 0
    for (let index = 0; index < interactive + 10; index += 1) {
      await page.keyboard.press('Tab')
      const isInteractive = await page.evaluate(() => {
        const element = document.activeElement
        if (element === null) return false
        return ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName)
      })
      if (isInteractive) reached += 1
    }

    // A keyboard trap or an `outline: none` with no replacement shows up here
    // as a count that never climbs.
    expect(reached).toBeGreaterThanOrEqual(interactive)
  })

  test('focus is always visible', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    const hasIndicator = await page.evaluate(() => {
      const element = document.activeElement
      if (element === null) return false
      const style = window.getComputedStyle(element)
      return (style.outlineStyle !== 'none' && style.outlineWidth !== '0px') || style.boxShadow !== 'none'
    })

    expect(hasIndicator).toBe(true)
  })
})

test.describe('zoom and reflow', () => {
  test('remains usable at 320px with no horizontal scroll', async ({ page }) => {
    // WCAG 1.4.10. Horizontal scrolling at this width is the most common
    // reflow failure, and it makes a page genuinely unusable on a small phone.
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/')

    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    )

    expect(overflows).toBe(false)
  })

  test('pinch zoom is not disabled', async ({ page }) => {
    // A `maximum-scale` or `user-scalable=no` in the viewport meta fails WCAG
    // 1.4.4 and is a real barrier for an audience skewing 45+.
    await page.goto('/')
    const viewport = await page.locator('meta[name="viewport"]').getAttribute('content')

    expect(viewport).not.toMatch(/maximum-scale/i)
    expect(viewport).not.toMatch(/user-scalable\s*=\s*no/i)
  })
})
