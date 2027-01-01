import { useCallback, useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"

const button = "rounded-full bg-black px-4 py-2 text-sm font-semibold text-white"

export default function Security() {
  const [factors, setFactors] = useState([])
  const [passkeys, setPasskeys] = useState([])
  const [setup, setSetup] = useState(null)
  const [code, setCode] = useState("")
  const [message, setMessage] = useState("")

  const load = useCallback(async () => {
    try {
      const { data, error: factorsError } = await supabase.auth.mfa.listFactors()
      if (factorsError) throw factorsError
      const { data: keys, error: passkeysError } = await supabase.auth.passkey.list()
      if (passkeysError) throw passkeysError
      setFactors(data?.totp ?? [])
      setPasskeys(keys ?? [])
    } catch (error) {
      console.error("Failed to load account security settings", error)
      setMessage(error.message || "Unable to load account security settings.")
    }
  }, [])

  useEffect(() => {
    Promise.resolve().then(load)
  }, [load])

  const start = async () => {
    setMessage("")
    try {
      const { data: list, error: listError } = await supabase.auth.mfa.listFactors()
      if (listError) throw listError
      for (const factor of list?.all?.filter((item) => item.status === "unverified") ?? []) {
        const { error } = await supabase.auth.mfa.unenroll({ factorId: factor.id })
        if (error) throw error
      }

      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp" })
      if (error) throw error
      setSetup(data)
    } catch (error) {
      setMessage(error.message || "Unable to start two-factor setup.")
    }
  }

  const confirm = async (event) => {
    event.preventDefault()
    setMessage("")
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: setup.id,
        code,
      })
      if (error) throw error
      setSetup(null)
      setCode("")
      setMessage("2FA is on.")
      await load()
    } catch (error) {
      setMessage(error.message || "Unable to verify the authenticator code.")
    }
  }

  const run = async (action) => {
    setMessage("")
    try {
      const { error } = await action()
      if (error) throw error
      await load()
    } catch (error) {
      setMessage(error.message || "Unable to update account security settings.")
    }
  }

  return (
    <main className="mx-auto w-full max-w-md space-y-8 p-6">
      <h1 className="text-2xl font-bold">Security</h1>
      {message && <p role="status" className="text-sm text-zinc-600">{message}</p>}

      <section className="space-y-3">
        <h2 className="font-semibold">Two-factor authentication</h2>
        {factors.length > 0 ? (
          <button
            className={button}
            onClick={() => window.confirm("Turn off 2FA?") &&
              run(() => supabase.auth.mfa.unenroll({ factorId: factors[0].id }))}
          >
            Turn off 2FA
          </button>
        ) : setup ? (
          <form onSubmit={confirm} className="space-y-3">
            <p className="text-sm">Scan this with an authenticator app, such as Google Authenticator.</p>
            <img src={setup.totp.qr_code} alt="2FA QR code" className="size-48" />
            <p className="break-all text-xs text-zinc-500">Or enter this key: {setup.totp.secret}</p>
            <input
              required
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className="w-full rounded-xl border px-4 py-2"
            />
            <button className={button}>Confirm</button>
          </form>
        ) : (
          <button className={button} onClick={start}>Set up 2FA</button>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Passkeys</h2>
        {passkeys.map((key) => (
          <div key={key.id} className="flex justify-between text-sm">
            <span>{key.friendly_name || "Passkey"}</span>
            <button
              className="text-red-600"
              onClick={() => window.confirm("Remove this passkey?") &&
                run(() => supabase.auth.passkey.delete({ passkeyId: key.id }))}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          className={button}
          onClick={() => run(() => supabase.auth.registerPasskey())}
        >
          Add a passkey
        </button>
      </section>
    </main>
  )
}
