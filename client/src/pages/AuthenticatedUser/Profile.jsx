import { lazy, Suspense, useState } from "react"
import {ChartNoAxesCombined,ChevronRight,CreditCard,Link2,MessageCircle,Palette,Plus,ShieldCheck,Users,} from "lucide-react"
import { useAuth } from "../../lib/AuthContext"
import logo from "../../../public/logo.svg"
const UserAnalytics = lazy(() => import("./UserAnalytics"))

const Profile = () => {
  const { user } = useAuth()
  const [activePanel, setActivePanel] = useState(null)
  const email = user?.email || "user@vibes.app"
  const accountItems = [
    { id: "subscription", label: "Subscription", icon: CreditCard },
    { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
    { id: "messages", label: "Messages", icon: MessageCircle },
    { id: "privacy", label: "Privacy", icon: ShieldCheck },
  ]
  const preferenceItems = [
    { id: "themes", label: "Themes", icon: Palette },
    { id: "connections", label: "Connections", icon: Link2 },
    { id: "affiliates", label: "Affiliates", icon: Users },
  ]

  return (
    <main className="mx-auto min-h-[calc(100vh-82px)] w-full max-w-5xl bg-white px-0 pb-8 md:min-h-screen md:px-6 md:pb-10">
      <header className="flex h-[72px] items-center justify-between px-4 md:h-20">
        <h1 className="text-[22px] font-semibold tracking-tight text-black">Profile</h1>
        <button
          type="button"
          onClick={() => setActivePanel("edit")}
          className="text-[16px] font-semibold text-black active:opacity-60 md:hidden"
        >
          Edit
        </button>
      </header>

      {activePanel === "analytics" ? (
        <section className="px-4">
          <button
            type="button"
            onClick={() => setActivePanel(null)}
            className="mb-4 text-sm font-semibold text-zinc-600"
          >
            Back to profile
          </button>
          <Suspense fallback={<p className="py-8 text-sm text-zinc-400">Loading analytics...</p>}>
            <UserAnalytics />
          </Suspense>
        </section>
      ) : activePanel ? (
        <section className="mx-4 rounded-2xl border border-zinc-200 px-5 py-8 text-center">
          <button
            type="button"
            onClick={() => setActivePanel(null)}
            className="mb-5 text-sm font-semibold text-zinc-600"
          >
            Back
          </button>
          <h2 className="text-lg font-semibold capitalize text-black">{activePanel}</h2>
          <p className="mt-2 text-sm text-zinc-500">This section will be available soon.</p>
        </section>
      ) : (
        <>
          <section
            aria-label="Profile summary"
            className="grid grid-cols-[76px_minmax(0,1fr)] items-start gap-x-4 px-4 pb-7 pt-1 sm:grid-cols-[100px_minmax(0,1fr)] sm:gap-x-6 md:grid-cols-[200px_minmax(0,1fr)] md:gap-x-10 md:px-8"
          >
            <div className="flex justify-center">
              <div
                className="relative grid size-[68px] place-items-center rounded-full border-[4px] border-white text-[28px] font-semibold text-[#8a94a1] shadow-[0_0_0_1px_#edf0f3] sm:size-[84px] md:size-[192px] md:border-[6px]"
                style={{
                  background:
                    "linear-gradient(90deg, rgb(0, 255, 195) 0%, rgb(0, 255, 106) 50%, rgb(255, 230, 0) 100%)",
                }}
              >
              <img src={logo} alt="Profile" />
             <span className="absolute bottom-0 right-0 grid size-9 place-items-center rounded-xl border-[3px] border-white bg-black text-[12px] font-bold text-white">
                  <Plus size={24} strokeWidth={3} aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="min-w-0 pt-1 md:pt-0">
              <h2 className="truncate text-[18px] font-semibold text-black md:text-[28px]">{email}</h2>
              <p className="mt-1 truncate text-[14px] text-zinc-500 md:mt-2 md:text-[17px]">Vibes member</p>
            </div>

            <div className="col-span-2 mt-5 grid grid-cols-3 gap-2 sm:gap-3 md:col-span-1 md:col-start-2 md:mt-6 md:gap-4">
              <ProfileStat value="0" label="Followers" />
              <ProfileStat value="$0.00" label="Balance" />
              <ProfileStat value="0" label="Subscribers" />
            </div>

            <div className="col-span-2 mt-4 hidden grid-cols-1 gap-3 md:grid">
              <button
                type="button"
                onClick={() => setActivePanel("edit")}
                className="h-[54px] rounded-xl bg-black text-[16px] font-semibold text-white transition-colors"
              >
                Edit profile
              </button>
            </div>
          </section>

          <SettingsSection title="Account" items={accountItems} onSelect={setActivePanel} />
          <SettingsSection title="Preferences" items={preferenceItems} onSelect={setActivePanel} />
        </>
      )}
    </main>
  )
}

const ProfileStat = ({ value, label }) => (
  <div className="flex min-h-[66px] flex-col items-center justify-center rounded-xl border border-zinc-100 bg-[#f7f7f6] px-1 text-center sm:min-h-[72px] md:min-h-[78px]">
    <p className="text-[17px] font-semibold leading-tight text-black sm:text-[19px] md:text-[21px]">{value}</p>
    <p className="mt-1 text-[11px] leading-tight text-zinc-500 sm:text-[13px] md:text-[14px]">{label}</p>
  </div>
)

const SettingsSection = ({ title, items, onSelect }) => (
  <section className="mx-3 mb-4 rounded-2xl border border-zinc-200 bg-white  md:mx-8">
    <h2 className="px-6 pb-3 pt-5 text-[17px] font-semibold text-black">{title}</h2>
    <div className="pb-3">
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className="flex h-[58px] w-full items-center px-6 text-left text-[16px] font-semibold text-zinc-700 active:bg-zinc-50"
        >
          <span className="mr-5 grid size-8 place-items-center text-zinc-500">
            <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="flex-1">{label}</span>
          <ChevronRight size={22} strokeWidth={2} className="text-zinc-500" aria-hidden="true" />
        </button>
      ))}
    </div>
  </section>
)

export default Profile
