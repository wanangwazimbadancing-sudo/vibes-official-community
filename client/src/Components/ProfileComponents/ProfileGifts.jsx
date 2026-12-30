import gogglesGifts from "../../data/gogglesGifts"

const ProfileGifts = () => (
  <section className="rounded-xl border border-zinc-200 p-5">
    <h2 className="text-sm font-semibold text-zinc-900">Vibes Goggles</h2>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {gogglesGifts.map((gift) => (
        <article
          key={gift.name}
          className="relative flex flex-col items-center rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-4"
        >
          <div className="flex w-full items-center justify-between gap-1">
            <span className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-zinc-900">
              K {gift.price}
            </span>
            <span className="rounded-full bg-rose-500 px-2 py-1 text-[10px] font-semibold text-white">
              Save {gift.saving}%
            </span>
          </div>
          <img src={gift.image} alt={`${gift.name} Vibes Goggles`} className="size-16 object-contain" />
          <h3 className="mt-2 text-sm font-medium text-zinc-900">{gift.name}</h3>
          <p className="mt-1 text-xs text-zinc-500">{gift.quantity} available</p>
        </article>
      ))}
    </div>
  </section>
)

export default ProfileGifts
