import { useState } from "react"
import { supabase } from "./supabase"

export default function MfaChallenge() {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const verify = async (event) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const { data, error: listError } = await supabase.auth.mfa.listFactors()
      if (listError) throw listError
      const factor = data?.totp?.[0]
      if (!factor) throw new Error("No authenticator factor is available for this account.")

      const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({
        factorId: factor.id,
        code,
      })
      if (verifyError) throw verifyError
    } catch (verificationError) {
      setError(verificationError.message || "Unable to verify your code.")
    } finally {
      setLoading(false)
    }
  }

  const logOut = async () => {
    try {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) setError(signOutError.message)
    } catch (signOutError) {
      setError(signOutError.message || "Unable to log out.")
    }
  }

  return (
    <form onSubmit={verify} className="mx-auto max-w-xs space-y-3 p-6 pt-24 text-center">
      <h1 className="text-xl font-bold">Enter your 2FA code</h1>
      <input
        autoFocus
        required
        inputMode="numeric"
        maxLength={6}
        value={code}
        onChange={(event) => setCode(event.target.value)}
        className="w-full rounded-xl border px-4 py-2 text-center"
      />
      {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
      <button
        disabled={loading}
        className="w-full rounded-full bg-black py-2 font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Verifying..." : "Verify"}
      </button>
      <button type="button" onClick={logOut} className="text-sm text-zinc-500">
        Log out
      </button>
    </form>
  )
}
