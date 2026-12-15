import { storeData } from '../../assets/StoreDummyData'

const Stores = () => {
  return (
    <section id="Store" className="mx-auto my-6 w-full max-w-[1600px] px-4 sm:px-6">
      <h2 className="mb-5 text-xl font-semibold text-zinc-100">Stores</h2>
      <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        {storeData.map((store) => (
          <article key={store.id} className="min-w-0 overflow-hidden rounded-lg">
            <div className="aspect-video overflow-hidden rounded-lg bg-zinc-900">
              <img
                src={store.img}
                alt={store.name}
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
              />
            </div>
            <div className="mt-3">
              <h3 className="truncate font-semibold text-zinc-100">{store.name}</h3>
              <p className="mt-1 text-sm text-zinc-400">{store.location}</p>
              <p className="mt-2 line-clamp-2 text-sm text-zinc-300">{store.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Stores
