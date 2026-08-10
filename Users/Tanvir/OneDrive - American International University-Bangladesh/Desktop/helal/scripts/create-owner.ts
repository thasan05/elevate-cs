/**
 * Creates the first Owner account.
 *
 * ══════════════════════════════════════════════════════════════════════════
 * WHY THIS IS A SCRIPT, NOT A SEED AND NOT A SETUP PAGE
 *
 * It is not in the seed because seeds run on every reset, in CI, and against
 * throwaway branches. A credential that gets recreated automatically is a
 * credential with a known password, and the one account that can publish
 * anything on this site must not have one.
 *
 * It is not a first-run setup page because such a page has to be publicly
 * reachable in order to be used — so for the window between deployment and
 * completion, ANYONE who loads the URL becomes the Owner. That window is
 * however long it takes somebody to finish a coffee, and the internet finds
 * new hosts in minutes.
 *
 * Running this requires shell access to an environment holding DATABASE_URL.
 * That is the authorisation, and it is a stronger one than any form.
 * ══════════════════════════════════════════════════════════════════════════
 *
 * The rules live in src/server/services/owner.service.ts and are covered by
 * tests/integration/owner.test.ts. This file holds only the part that needs a
 * human: reading a password without echoing it.
 *
 * Usage:
 *   pnpm create-owner
 *
 * Documented in docs/deployment.md.
 */
import { stdin, stdout } from 'node:process'
import { createInterface } from 'node:readline/promises'

import { PrismaClient } from '@prisma/client'

import { createOwnerAccount } from '../src/server/services/owner.service'

const db = new PrismaClient()

async function main(): Promise<void> {
  /*
   * ── REFUSES A PIPE, LOUDLY ─────────────────────────────────────────────
   * Two independent reasons, and either alone would be enough:
   *
   *   1. A piped password comes from a file, a variable or shell history.
   *      None of those are places this credential should ever have been.
   *
   *   2. Node's readline resolves only the FIRST `question()` when stdin is a
   *      pipe; later ones never settle, the event loop empties, and the
   *      process exits 0 having done nothing. An automated caller would read
   *      that as success and carry on — the account silently absent until
   *      somebody tries to sign in. Discovered by piping input to exactly
   *      this script.
   */
  if (!stdin.isTTY) {
    console.error('This must be run from a terminal.')
    console.error('')
    console.error('It asks for a password interactively and will not read one from a')
    console.error('pipe, a file or an environment variable — those all leave the')
    console.error('credential somewhere it can be recovered later.')
    process.exitCode = 1
    return
  }

  /*
   * Refused BEFORE anything is typed.
   *
   * The service checks this too, and has to — it is the rule, and the database
   * index behind it is the guarantee. Checking here as well is about the
   * person at the keyboard: without it they answered four questions, including
   * choosing and confirming a password, and were told only then that the
   * account could not be created. A refusal that arrives after the work is a
   * refusal that wasted it.
   */
  const existingOwner = await db.user.findFirst({
    where: { role: 'OWNER', deletedAt: null },
    select: { email: true, createdAt: true },
  })

  if (existingOwner !== null) {
    console.error(`An Owner already exists: ${existingOwner.email}`)
    console.error(`Created ${existingOwner.createdAt.toISOString().slice(0, 10)}.`)
    console.error('')
    console.error('This system permits one. If it is locked out, reset its password;')
    console.error('if it must be replaced, deactivate it first.')
    process.exitCode = 1
    return
  }

  console.log('Creating the Owner account.\n')

  const rl = createInterface({ input: stdin, output: stdout })

  let name: string
  let email: string

  try {
    name = (await rl.question('Full name: ')).trim()
    email = (await rl.question('Email: ')).trim()
  } finally {
    /*
     * ── CLOSED BEFORE THE PASSWORD IS TYPED. THIS IS THE ECHO FIX. ────────
     * A readline interface attached to a TTY echoes every keystroke itself.
     * Leaving it open across `readSecret` meant TWO readers on one stream:
     * the raw-mode reader below suppressed nothing, because readline was
     * printing each character as it arrived.
     *
     * The result was a password typed in full, in clear text, into the
     * terminal and its scrollback — the exact outcome the raw-mode reader
     * exists to prevent, and it took using the script to notice. One reader
     * at a time, always.
     */
    rl.close()
  }

  console.log('')
  console.log('Password: at least 12 characters. Length beats complexity —')
  console.log('four unrelated words are stronger than P@ssw0rd! and easier to type.')
  console.log('Nothing appears as you type, not even dots — dots leak the length')
  console.log('to anyone looking at your screen.')
  console.log('')

  const password = await readSecret('Password: ')
  const confirmation = await readSecret('Repeat password: ')

  if (password !== confirmation) {
    console.error('\nThose did not match. Nothing was created.')
    process.exitCode = 1
    return
  }

  console.log('\nChecking the password against known breach corpora…')
  console.log('Hashing (argon2id, 64 MiB — this takes a moment by design)…')

  const result = await createOwnerAccount(db, { name, email, password })

  if (!result.ok) {
    console.error(`\n${result.reason}`)
    process.exitCode = 1
    return
  }

  console.log('\n─────────────────────────────────────────────')
  console.log(`Owner created: ${result.email}`)
  console.log('─────────────────────────────────────────────\n')
  console.log('Next:')
  console.log('  1. Sign in at /admin/sign-in')
  console.log('  2. You will be sent straight to two-factor enrolment. It is')
  console.log('     mandatory for this role and cannot be skipped.')
  console.log('  3. Store the ten recovery codes somewhere that is not this')
  console.log('     computer. They are shown once, and are the only way back')
  console.log('     in if the authenticator device is lost.\n')
}

const ENTER_CR = 0x0d
const ENTER_LF = 0x0a
const CTRL_C = 0x03
const CTRL_D = 0x04
const BACKSPACE = 0x08
/** DEL. What most terminals actually send when Backspace is pressed. */
const DEL = 0x7f

/**
 * Reads a line from the terminal without echoing it.
 *
 * Raw mode with manual character handling rather than overriding readline's
 * private `_writeToOutput`. The private-API trick is shorter and is what most
 * examples show; it also breaks silently on a Node upgrade, and the failure
 * mode there is a password printed in clear text to a terminal — exactly what
 * the function exists to prevent. A loud bug is acceptable here; a silent one
 * is not.
 *
 * No masking characters are echoed either. Their only function is to leak the
 * length of the password to anyone looking at the screen.
 *
 * Reads stdin directly rather than through the readline interface, which is
 * paused for the duration — two readers on one stream race for bytes.
 */
async function readSecret(prompt: string): Promise<string> {
  stdout.write(prompt)

  const wasRaw = stdin.isRaw
  stdin.setRawMode(true)
  stdin.resume()
  stdin.setEncoding('utf8')

  return new Promise<string>((resolve, reject) => {
    let buffer = ''

    const restore = (): void => {
      stdin.removeListener('data', onData)
      stdin.setRawMode(wasRaw)
      stdin.pause()
    }

    const onData = (chunk: string): void => {
      for (const char of chunk) {
        // Compared by CODE POINT, not by character literal.
        //
        // A raw 0x03 or 0x7f in source is invisible in review, does not
        // survive a copy-paste, and is rewritten by some editors — and the
        // failure mode is Ctrl-C silently no longer cancelling a password
        // prompt. Numbers are legible and cannot be mangled.
        const code = char.charCodeAt(0)

        if (code === ENTER_CR || code === ENTER_LF || code === CTRL_D) {
          stdout.write('\n')
          restore()
          resolve(buffer)
          return
        }

        if (code === CTRL_C) {
          stdout.write('\n')
          restore()
          reject(new Error('Cancelled.'))
          return
        }

        if (code === DEL || code === BACKSPACE) {
          buffer = buffer.slice(0, -1)
          continue
        }

        // Any other control character is dropped rather than embedded in the
        // password, where it would be impossible to reproduce at the sign-in
        // form.
        if (code >= 0x20) buffer += char
      }
    }

    stdin.on('data', onData)
  })
}

main()
  .catch((error: unknown) => {
    console.error('\nCould not create the Owner:', error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => {
    void db.$disconnect()
  })
