import { useEffect } from "react"
import { X } from "lucide-react"
import { useAuthModal } from "../../lib/AuthModalContext"

const AuthModal = ({ title, children }) => {
  const { mode, openAuthModal, closeAuthModal } = useAuthModal()

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeAuthModal()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [closeAuthModal])

  return (
    <div
      className="fixed inset-0 z-[13000] flex items-center justify-center overflow-y-auto bg-black/30 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeAuthModal()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-[440px] overflow-y-auto rounded-2xl bg-white px-5 py-8 shadow-xl sm:px-8"
      >
        <div className="mb-6 flex items-center justify-between gap-3 pr-8">
          <h1 id="auth-modal-title" className="text-xl font-medium text-zinc-900 sm:text-2xl">{title}</h1>
          <div role="group" aria-label="Choose login or signup" className="flex shrink-0 rounded-md bg-zinc-100 p-1">
            <button
              type="button"
              aria-pressed={mode === "login"}
              onClick={() => openAuthModal("login")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                mode === "login" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              aria-pressed={mode === "signup"}
              onClick={() => openAuthModal("signup")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                mode === "signup" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Sign up
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
        >
          <X size={20} aria-hidden="true" />
        </button>
        {children}
      </section>
    </div>
  )
}

export default AuthModal
