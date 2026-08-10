import { describe, expect, it } from 'vitest'

import {
  PUBLIC_SCOPE,
  assertMayWriteFields,
  canPublish,
  canRenderImagery,
  canRenderLogo,
  deletedOnlyWhere,
  visibleProjectWhere,
  visibleWhere,
  type ViewerScope,
} from './scope'

const owner: ViewerScope = { kind: 'admin', userId: 'u1', role: 'OWNER' }
const editor: ViewerScope = { kind: 'admin', userId: 'u2', role: 'EDITOR' }
const contributor: ViewerScope = { kind: 'admin', userId: 'u3', role: 'CONTRIBUTOR' }
const viewer: ViewerScope = { kind: 'admin', userId: 'u4', role: 'VIEWER' }

describe('visibility scoping', () => {
  it('restricts public callers to published, non-deleted rows', () => {
    const where = visibleWhere(PUBLIC_SCOPE)
    expect(where.deletedAt).toBeNull()
    expect(where.status).toBe('PUBLISHED')
    expect(where.publishedAt?.lte).toBeInstanceOf(Date)
  })

  it('shows admin callers every non-deleted row regardless of status', () => {
    const where = visibleWhere(editor)
    expect(where.deletedAt).toBeNull()
    expect(where.status).toBeUndefined()
  })

  it('excludes soft-deleted rows from admin reads too', () => {
    // Seeing deleted content is always a deliberate act via the Trash view.
    expect(visibleWhere(owner).deletedAt).toBeNull()
  })

  it('re-checks text permission on the read path, not only on write', () => {
    // The CHECK constraint only fires on write. Permission can be WITHDRAWN
    // after publication; without this clause the project would stay live until
    // somebody remembered to unpublish it.
    expect(visibleProjectWhere(PUBLIC_SCOPE)).toMatchObject({ textPermission: 'GRANTED' })
  })

  it('refuses the trash view to public callers', () => {
    expect(() => deletedOnlyWhere(PUBLIC_SCOPE)).toThrow(/not available to public/i)
    expect(deletedOnlyWhere(owner)).toEqual({ deletedAt: { not: null } })
  })
})

describe('imagery permission', () => {
  it('renders imagery for a commercial client once granted', () => {
    expect(
      canRenderImagery({
        imageryPermission: 'GRANTED',
        clientOrg: { isDefence: false, isGovernment: false },
        clearanceMediaId: null,
      }),
    ).toBe(true)
  })

  it('requires a clearance document for a defence or government client', () => {
    // GRANTED alone is a checkbox, and a checkbox is not evidence.
    const base = { imageryPermission: 'GRANTED', clearanceMediaId: null }

    expect(canRenderImagery({ ...base, clientOrg: { isDefence: true, isGovernment: false } })).toBe(false)
    expect(canRenderImagery({ ...base, clientOrg: { isDefence: false, isGovernment: true } })).toBe(false)

    expect(
      canRenderImagery({
        imageryPermission: 'GRANTED',
        clientOrg: { isDefence: true, isGovernment: true },
        clearanceMediaId: 'media-1',
      }),
    ).toBe(true)
  })

  it.each(['PENDING', 'RESTRICTED'])('withholds imagery while permission is %s', (status) => {
    expect(
      canRenderImagery({
        imageryPermission: status,
        clientOrg: { isDefence: false, isGovernment: false },
        clearanceMediaId: 'media-1',
      }),
    ).toBe(false)
  })

  it('fails closed when the client relation was not joined', () => {
    // A forgotten `include` must never be the difference between withholding
    // and publishing imagery of a defence installation.
    expect(
      canRenderImagery({ imageryPermission: 'GRANTED', clientOrg: undefined, clearanceMediaId: null }),
    ).toBe(false)
    expect(
      canRenderImagery({ imageryPermission: 'GRANTED', clientOrg: null, clearanceMediaId: 'media-1' }),
    ).toBe(false)
  })
})

describe('logo rights', () => {
  it('displays a mark only when rights are granted', () => {
    expect(canRenderLogo({ logoMediaId: 'm1', logoUsageRights: 'GRANTED' })).toBe(true)
    expect(canRenderLogo({ logoMediaId: 'm1', logoUsageRights: 'NOT_SOUGHT' })).toBe(false)
    expect(canRenderLogo({ logoMediaId: 'm1', logoUsageRights: 'DENIED' })).toBe(false)
    expect(canRenderLogo({ logoMediaId: null, logoUsageRights: 'GRANTED' })).toBe(false)
  })
})

describe('field-level authorisation', () => {
  it('permits the owner to change permission and consent fields', () => {
    expect(() => {
      assertMayWriteFields(owner, ['imageryPermission', 'consentStatus', 'name'])
    }).not.toThrow()
  })

  it.each([
    ['editor', editor],
    ['contributor', contributor],
    ['viewer', viewer],
  ])('denies %s any permission or consent field', (_label, scope) => {
    // An editor helping with content entry must not be able to assert that a
    // defence client cleared their imagery. That is a real-world decision.
    expect(() => {
      assertMayWriteFields(scope, ['imageryPermission'])
    }).toThrow(/permission or consent/i)

    expect(() => {
      assertMayWriteFields(scope, ['clearanceMediaId'])
    }).toThrow()
    expect(() => {
      assertMayWriteFields(scope, ['consentDocumentId'])
    }).toThrow()
    expect(() => {
      assertMayWriteFields(scope, ['logoUsageRights'])
    }).toThrow()
  })

  it('allows ordinary content fields for an editor', () => {
    expect(() => {
      assertMayWriteFields(editor, ['name', 'scopeSummary', 'briefBody'])
    }).not.toThrow()
  })

  it('rejects any write attempted with a public scope', () => {
    expect(() => {
      assertMayWriteFields(PUBLIC_SCOPE, ['name'])
    }).toThrow(/public scope/i)
  })

  it('names every restricted field in the error, so the UI can explain itself', () => {
    expect(() => {
      assertMayWriteFields(editor, ['imageryPermission', 'textPermission', 'name'])
    }).toThrow(/imageryPermission, textPermission/)
  })
})

describe('publication rights', () => {
  it.each([
    ['owner', owner, true],
    ['editor', editor, true],
    ['contributor', contributor, false],
    ['viewer', viewer, false],
    ['public', PUBLIC_SCOPE, false],
  ])('%s publish permission', (_label, scope, expected) => {
    expect(canPublish(scope)).toBe(expected)
  })
})
