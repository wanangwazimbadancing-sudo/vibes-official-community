import { useState } from "react"
import {
  ArrowLeft,
  Megaphone,
  Package,
  Radio,
} from "lucide-react"
import { useNavigate } from "react-router-dom"

const creationTypes = [
  {
    id: "product",
    title: "Product",
    description: "Add a product to your store",
    Icon: Package,
  },
  {
    id: "live-stream",
    title: "Live stream",
    description: "Go live and connect with your audience",
    Icon: Radio,
  },
  {
    id: "advertise",
    title: "Advertise",
    description: "Promote your products to more people",
    Icon: Megaphone,
  },
]

const Create = () => {
  const [selectedType, setSelectedType] = useState("product")
  const navigate = useNavigate()

  return (
    <section className="relative flex min-h-[calc(100svh-82px)] items-center justify-center bg-white px-5 py-14 font-sans text-[#171717] md:min-h-screen">
      <button
        type="button"
        onClick={() => navigate(-1)}
        aria-label="Go back"
        className="absolute left-4 top-3 grid size-8 place-items-center text-[#a3a3a3] transition hover:text-[#404040] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2871f5]"
      >
        <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
      </button>

      <div className="w-full max-w-[714px] text-center">
        <header>
          <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.045em] text-[#171717] sm:text-[24px]">
            What would you like to create?
          </h1>
          <p className="mt-2 text-[14px] leading-5 text-[#777f8d] sm:text-[15px]">
            Choose what you’d like to create today
          </p>
        </header>

        <fieldset className="mt-8">
          <legend className="sr-only">Choose what to create</legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {creationTypes.map(({ id, title, description, Icon }) => {
              const isSelected = selectedType === id

              return (
                <label
                  key={id}
                  className={`flex min-h-[210px] cursor-pointer flex-col items-center rounded-[17px] border bg-white px-4 pb-5 pt-7 transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#2871f5] ${
                    isSelected
                      ? "border-[#f4f8fb] shadow-[0_0_0_1px_rgba(91,155,232,0.12)]"
                      : "border-[#e8e8e8] hover:border-[#b8d2f3]"
                  }`}
                >
                  <input
                    type="radio"
                    name="contractType"
                    value={id}
                    checked={isSelected}
                    onChange={() => setSelectedType(id)}
                    className="peer sr-only"
                  />
                  <span className="relative mb-5 grid h-10 w-12 place-items-center text-[#333]">
                    <Icon size={34} strokeWidth={1.25} aria-hidden="true" />
                  </span>
                  <span className="text-[14px] font-semibold leading-5 text-[#171717]">
                    {title}
                  </span>
                  <span className="mt-1.5 min-h-10 text-center text-[13px] leading-[19px] text-[#777f8d]">
                    {description}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-2.5 grid size-[17px] shrink-0 place-items-center rounded-full border ${
                      isSelected
                        ? "border-[#2871f5] bg-[#000]"
                        : "border-[#aeb3b9] bg-white"
                    }`}
                  >
                    {isSelected && (
                      <span className="size-[7px] rounded-full bg-white" />
                    )}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <button
          type="button"
          className="mt-8 h-[42px] w-full max-w-[292px] rounded-full bg-[#000] px-8 text-[13px] font-medium text-white transition hover:bg-[#1f63df] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2871f5]"
        >
          Continue
        </button>
      </div>
    </section>
  )
}

export default Create
