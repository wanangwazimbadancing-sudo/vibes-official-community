import { useState } from "react"
import { updatePassword } from "../../lib/auth"
import ButtonSpinnerLoader from "../Loaders/ButtonSpinnerLoader"
import SuccessAlert from "../AlertComponents/SuccessAlert"
import FailureAlert from "../AlertComponents/FailureAlert"

const ProfilePassword = ({ onCancel }) => {
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [status, setStatus] = useState("")
  const [saving, setSaving] = useState(false)
  const inputClass =
    "mt-2 h-[52px] w-full rounded-xl border border-zinc-200 bg-white px-4 text-base text-zinc-900 outline-none transition focus:border-zinc-500 focus:ring-2 focus:ring-zinc-100"

  const handleSubmit = async (event) => {
    event.preventDefault()
    setStatus("")

    if (newPassword !== confirmPassword) {
      setStatus("Your passwords do not match.")
      return
    }

    setSaving(true)
    try {
      await updatePassword(newPassword)
      setNewPassword("")
      setConfirmPassword("")
      setStatus("Password updated.")
    } catch (error) {
      setStatus(error.message || "Unable to update your password.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
      <label className="block text-base font-medium">
        New password
        <input
          required
          minLength={6}
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          className={inputClass}
        />
      </label>
      <label className="block text-base font-medium">
        Confirm new password
        <input
          required
          minLength={6}
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className={inputClass}
        />
      </label>
      {status === "Password updated." && (
        <SuccessAlert message={status} />
      )}
      {status && status !== "Password updated." && (
        <FailureAlert message={status} />
      )}
      <div className="flex flex-col-reverse gap-3 border-t border-zinc-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 rounded-xl border border-zinc-300 px-6 text-sm font-semibold hover:bg-zinc-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="h-12 rounded-xl bg-black px-7 text-sm font-semibold text-white transition  disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (<ButtonSpinnerLoader />) : "Update password"}
        </button>
      </div>
    </form>
  )
}

export default ProfilePassword
