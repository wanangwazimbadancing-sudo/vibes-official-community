import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { RectangleGoggles, X } from "lucide-react"
import gogglesGifts from "../../data/gogglesGifts"

const colors = {
  pink: { card: "bg-[#f8b8db]", price: "bg-[#fbd2e7] text-[#b83275]" },
  mint: { card: "bg-[#adebd7]", price: "bg-[#c8f5e7] text-[#147962]" },
  gold: { card: "bg-[#f4d393]", price: "bg-[#ffe8b5] text-[#66502c]" },
  slate: { card: "bg-[#b8bac4]", price: "bg-[#d0d1d8] text-[#434a5d]" },
}

const VibesGogglesModal = ({ onClose }) => {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = "hidden"
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", handleKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[12000] flex items-center justify-center bg-black/5 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="vibes-goggles-title"
        className="max-h-[92vh] w-full max-w-[700px] overflow-y-auto rounded-2xl bg-white px-2 pb-8 pt-5 shadow-2xl sm:px-8"
      >
        <div className="mx-auto flex max-w-[820px] items-center justify-between">
          <h2 id="vibes-goggles-title" className="text-md font-semibold text-black sm:text-lg">
            Buy Vibes Goggles
          </h2>
          <div className="flex items-center gap-3 text-black">
            <RectangleGoggles size={28} strokeWidth={2.2} aria-hidden="true" />
            <span className="text-xl font-semibold" aria-label="0 Vibes Goggles">
              0
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close Vibes Goggles"
              className="ml-2 grid size-9 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-500"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mx-auto mt-5 grid max-w-[820px] grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {gogglesGifts.map((goggles) => {
            const theme = colors[goggles.color]
            return (
              <article
                key={goggles.name}
                className={`relative flex aspect-square w-[60%] justify-self-center flex-col items-center rounded-[26px] px-4 pb-5 pt-4 ${theme.card}`}
              >
                <span className={`self-start rounded-full p-1 text-[14px] font-bold leading-none  ${theme.price}`}>
                  K {goggles.price}
                </span>
                <span className="absolute -right-10 top-3 bg-rose-500 grid place-items-center px-2 py-1 w-[fit-content] h-[30px] text-[12px] font-semibold text-white">
                  save {goggles.saving}%
                </span>
                <img
                  src={goggles.image}
                  alt={`${goggles.color} Vibes Goggles`}
                  className="absolute left-1/2 top-1/2 h-[90px] w-[90px] -translate-x-1/2 -translate-y-1/2 object-contain"
                />
                <p className="absolute bottom-5 left-0 right-0 z-10 text-center text-lg font-bold text-black text-[14px]">
                  {goggles.quantity} goggles
                </p>
              </article>
            )
          })}
        </div>
      </section>
    </div>,
    document.body,
  )
}

export default VibesGogglesModal
