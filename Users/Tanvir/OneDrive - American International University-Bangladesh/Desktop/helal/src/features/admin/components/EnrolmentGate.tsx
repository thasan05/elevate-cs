import { TwoFactorEnrolment } from './TwoFactorEnrolment'

/**
 * The wall a privileged account meets before it has a second factor.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THIS IS RENDERED IN PLACE AND NOT REDIRECTED TO
 *
 * The gate used to be a redirect from the admin layout to
 * `/admin/security/two-factor`, with the layout exempting that one path so it
 * would not redirect to the page it was rendering.
 *
 * The exemption could not work. It compared against `x-pathname`, a header
 * middleware sets from the INCOMING url — and when a Server Component calls
 * `redirect()`, Next renders the new route inside the SAME request. Middleware
 * does not run again, so `headers()` still reports the original path. Arriving
 * at `/admin/enquiries`, the layout redirected to the enrolment page, then
 * re-rendered still believing it was on `/admin/enquiries`, and redirected
 * again. For ever.
 *
 * The tell was the payload: `sign-in?callbackUrl=%2Fadmin%2Fenquiries` served
 * for the url `/admin/security/two-factor`. A stale pathname, in a header
 * whose whole purpose is to report the current one.
 *
 * Rendering the gate where the user already is removes the redirect entirely,
 * and with it the entire class of bug — this was the third lockout of that
 * shape. There is no path to compare, no order of guards to get right, and no
 * way to loop. The requested url stays in the address bar, so finishing
 * enrolment lands on the page they were going to.
 * ══════════════════════════════════════════════════════════════════════════
 */
export function EnrolmentGate({
  enrolled,
  codesOutstanding,
}: {
  /** A working authenticator is registered; only the codes are outstanding. */
  enrolled: boolean
  codesOutstanding: boolean
}) {
  return (
    <>
      <header className="page-header">
        <h1>Two-factor authentication</h1>
        <p className="page-intro">
          {codesOutstanding
            ? 'One step left: your recovery codes.'
            : 'Required for your account before you can continue.'}
        </p>
      </header>

      {enrolled ? null : (
        <section className="panel">
          <h2>Why this is required</h2>
          <p>
            This system controls what appears publicly under your name, and it holds records about defence
            and government projects. If someone learned your password, a second step is what stops them
            publishing as you.
          </p>
          <p>
            You will need an authenticator app on your phone — Google Authenticator, Microsoft
            Authenticator, 1Password and Authy all work. Setup takes about a minute.
          </p>
        </section>
      )}

      <TwoFactorEnrolment alreadyEnrolled={false} codesOutstanding={codesOutstanding} />
    </>
  )
}
