/**
 * Site settings — the handful of values that change without a deploy.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * A CLOSED LIST, NOT A KEY-VALUE STORE
 *
 * `settings` is a `key`/`value` table, and the obvious admin for it is a
 * screen that lets somebody add any key with any value. That would be a
 * strictly worse product: nothing reads a key the code does not already know
 * about, so every row typed in by hand would do nothing at all, silently, and
 * the client would reasonably conclude the setting "did not work".
 *
 * So the settings are declared here, with a label, a help line and a fallback,
 * and the admin renders exactly these. Adding one is a code change — which is
 * correct, because something has to read it.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * The fallbacks are the values currently hard-coded into the pages. A missing
 * row must never blank a contact address; showing a stale one is recoverable,
 * showing none is a lost enquiry.
 */

export interface SiteSetting {
  key: string
  label: string
  help: string
  fallback: string
  type: 'text' | 'email' | 'tel'
  /** Flagged in the admin as still needing a real value. */
  placeholder?: boolean
}

export const SITE_SETTINGS: SiteSetting[] = [
  {
    key: 'contact.email',
    label: 'Enquiry email address',
    help: 'Shown on the contact page and used as the reply-to on acknowledgements. A custom-domain address, not a personal one — a Ministry writing to a gmail address reads it as a hobby.',
    fallback: 'enquiries@example.com',
    type: 'email',
    placeholder: true,
  },
  {
    key: 'contact.phone',
    label: 'Telephone',
    help: 'Optional. Left blank, the field disappears rather than showing an empty row. Some visitors will never fill in a form.',
    fallback: '',
    type: 'tel',
  },
  {
    key: 'contact.hours',
    label: 'Office hours',
    help: 'Sets the expectation for when a reply is likely. Include the timezone — this site is read from outside Bangladesh.',
    fallback: 'Sun–Thu, 10:00–18:00 (GMT+6)',
    type: 'text',
  },
  {
    key: 'contact.responsePromise',
    label: 'Response promise',
    help: 'Shown above the enquiry form. Only promise what can actually be kept — an unmet promise here costs more than never making one.',
    fallback: 'You will have a reply within two working days.',
    type: 'text',
  },
]

export function findSiteSetting(key: string): SiteSetting | undefined {
  return SITE_SETTINGS.find((setting) => setting.key === key)
}
