import { useState } from "react"
import { BriefcaseBusiness, Check, MapPin, MoreHorizontal, Plus, Star } from "lucide-react"
import MyStore from "./MyStore"

const Profile = () => {
  const [activeTab, setActiveTab] = useState("my-store")
  const tabs = [
    { id: "my-store", label: "My Store" },
    { id: "analytics", label: "Analytics" },
    { id: "my-partners", label: "My Partners" },
  ]

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">


      <section
        aria-label="Provider profile"
        className="mb-8 flex flex-col gap-6 rounded-[28px] bg-[#f5f5f5] p-5 sm:p-7 lg:flex-row lg:items-center lg:gap-8 dark:bg-[#18181b]"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex shrink-0 items-center gap-5">
            <div className="relative grid size-28 shrink-0 place-items-center rounded-full bg-[#dce9cf] text-3xl font-semibold text-[#34513f] sm:size-32">
              AH
              <span className="absolute bottom-0 right-0 grid size-7 place-items-center rounded-full bg-[#000] text-[#fff] dark:bg-[#fff] dark:text-[#000] ring-4 ring-[#f5f5f5] dark:ring-[#18181b]">
                <Plus size={17} strokeWidth={3} aria-hidden="true" />
              </span>
            </div>

            <div className="min-w-0 sm:min-w-[180px]">
              <h2 className="text-xl font-semibold text-[#18181b] dark:text-[#f4f4f5]">
                Wanangwa Zimba
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-[#52525b] dark:text-[#a1a1aa]">
                <MapPin size={15} aria-hidden="true" />
                Mzuzu, Malawi
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5 sm:gap-8">
            <div>
              <p className="text-sm text-[#71717a] dark:text-[#a1a1aa]">Rating</p>
              <div className="mt-2 flex items-center gap-2">
                <Star size={18} fill="currentColor" className="text-[#18181b] dark:text-[#f4f4f5]" aria-hidden="true" />
                <span className="text-sm font-medium text-[#18181b] underline underline-offset-2 dark:text-[#f4f4f5]">
                  4,893 reviews
                </span>
              </div>
            </div>

            <div>
              <p className="text-sm text-[#71717a] dark:text-[#a1a1aa]">Category</p>
              <div className="mt-2 flex items-center gap-2">
                <BriefcaseBusiness size={16} className="text-[#18181b] dark:text-[#f4f4f5]" aria-hidden="true" />
                <span className="text-sm font-medium text-[#18181b] dark:text-[#f4f4f5]">
                  Cleaning Services
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 lg:ml-auto">
          <button
            type="button"
            aria-label="More provider options"
            className="grid size-10 place-items-center rounded-xl border border-[#e4e4e7] bg-white text-[#18181b] transition hover:bg-[#f4f4f5] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#f4f4f5] dark:hover:bg-[#3f3f46]"
          >
            <MoreHorizontal size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
          >
            Follow
          </button>
        </div>
      </section>

      <div className="sticky top-0 z-50 border-b border-[#e5e7eb] bg-white/95 backdrop-blur-md dark:border-[#27272a] dark:bg-[#09090b]/95">
        <div className="flex py-4 gap-6 overflow-x-auto" role="tablist" aria-label="Profile sections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              id={`${tab.id}-tab`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls="profile-tab-panel"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 border-b-2 px-1 pb-3 text-sm transition-colors ${
                activeTab === tab.id
                  ? "border-[#18181b] font-semibold text-[#18181b] dark:border-[#f4f4f5] dark:text-[#f4f4f5]"
                  : "border-transparent text-[#71717a] hover:text-[#18181b] dark:text-[#a1a1aa] dark:hover:text-[#f4f4f5]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        id="profile-tab-panel"
        role="tabpanel"
        aria-labelledby={`${activeTab}-tab`}
        className="pt-4"
      >
        {activeTab === "my-store" ? (
          <MyStore showNavigation={false} />
        ) : (
          <div className="rounded-2xl border border-[#e5e7eb] bg-[#f9fafb] px-6 py-12 text-center dark:border-[#27272a] dark:bg-[#18181b]">
            <h2 className="text-lg font-semibold text-[#18181b] dark:text-[#f4f4f5]">
              {activeTab === "analytics" ? "Analytics" : "My Partners"}
            </h2>
            <p className="mt-2 text-sm text-[#71717a] dark:text-[#a1a1aa]">
              {activeTab === "analytics"
                ? "Your profile analytics will appear here."
                : "Your partners will appear here."}
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

export default Profile
