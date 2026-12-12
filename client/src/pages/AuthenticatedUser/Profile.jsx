import { lazy, Suspense, useState } from "react"
import {  MapPin,  Plus, Star, Users } from "lucide-react"
import MyStore from "./MyStore"

const UserAnalytics = lazy(() => import("./UserAnalytics"))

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
        className="mb-8 flex flex-col gap-6  sm:p-7 lg:flex-row lg:items-center lg:gap-8 dark:bg-[#18181b]"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-6 sm:flex-row sm:items-center px-3 rounded-lg">
          <div className="flex shrink-0 items-center gap-5">
            <div className="relative grid size-28 shrink-0 place-items-center rounded-full bg-[#dce9cf] text-3xl font-semibold text-[#34513f] sm:size-32">
              wz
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
              <p className="text-sm text-[#71717a] dark:text-[#a1a1aa]">Followers</p>
              <div className="mt-2 flex items-center gap-2">
                <Users size={16} className="text-[#18181b] dark:text-[#f4f4f5]" aria-hidden="true" />
                <span className="text-sm font-medium text-[#18181b] dark:text-[#f4f4f5]">
                  200k followers
                </span>
              </div>
            </div>
          </div>
        </div>

      </section>

      <div className="sticky top-0 z-50  bg-[#fff]  dark:bg-[#09090b]">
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
        ) : activeTab === "analytics" ? (
          <Suspense fallback={<p className="py-8 text-sm text-zinc-400">Loading analytics...</p>}>
            <UserAnalytics />
          </Suspense>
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
