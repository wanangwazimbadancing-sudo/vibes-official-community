import { useState } from "react"
import { MoreHorizontal, Pin,} from "lucide-react"
import aboutImage from "../../assets/About.jpg"
import desktopImage from "../../assets/Photos/Desktop.jpg"
import homeImage from "../../assets/Photos/Home.jpg"
import iPhoneImage from "../../assets/Photos/iPhone.jpg"
import iPhonesImage from "../../assets/Photos/iPhones.jpg"
import winnerImage from "../../assets/Photos/Winner.jpg"

const mediaItems = [
  { id: 1, title: "Modern home", image: homeImage },
  { id: 2, title: "Workspace setup", image: desktopImage },
  { id: 3, title: "Motivation", image: winnerImage },
  { id: 4, title: "Anime artwork", image: iPhoneImage },
  { id: 5, title: "Tech collection", image: iPhonesImage },
  { id: 6, title: "City view", image: aboutImage },
]

const MyStore = () => {
  const [selectedItems, setSelectedItems] = useState(() => new Set())

  const toggleSelection = (id) => {
    setSelectedItems((currentItems) => {
      const nextItems = new Set(currentItems)
      if (nextItems.has(id)) {
        nextItems.delete(id)
      } else {
        nextItems.add(id)
      }
      return nextItems
    })
  }

  return (
    <section className="min-h-screen  px-4 pb-24 pt-7 text-[#8f8f8f] sm:px-8">
      <div className="mx-auto max-w-[750px]">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {mediaItems.map((item) => {

              return (
                <article
                  key={item.id}
                  className="relative overflow-hidden rounded-xl bg-zinc-100"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="block aspect-[3/4] w-full object-cover"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-3 grid size-8 place-items-center  text-white "
                  >
                   <MoreHorizontal size={18}  /> 
                  </button>
                </article>
              )
            })}
        </div>
      </div>


    </section>
  )
}

export default MyStore
