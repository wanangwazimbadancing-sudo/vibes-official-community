import { createPortal } from "react-dom"
import { useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import {AlignRight,ArrowLeft,ChartNoAxesCombined,Gift,KeyRound,MessageCircle,Megaphone,ShoppingCart,UserRound,Wallet,} from "lucide-react"
import EditProfile from "../../Components/ProfileComponents/EditProfile"
import ProfileAds from "../../Components/ProfileComponents/ProfileAds"
import ProfileAnalytics from "../../Components/ProfileComponents/ProfileAnalytics"
import ProfileBilling from "../../Components/ProfileComponents/ProfileBilling"
import ProfileCart from "../../Components/ProfileComponents/ProfileCart"
import ProfileGifts from "../../Components/ProfileComponents/ProfileGifts"
import ProfileMessages from "../../Components/ProfileComponents/ProfileMessages"
import ProfilePassword from "../../Components/ProfileComponents/ProfilePassword"

const tabRoutes = {
  profile: "/profile/edit",
  password: "/profile/account/password",
  analytics: "/profile/account/analytics",
  messages: "/profile/account/messages",
  gifts: "/profile/preference/gifts",
  ads: "/profile/preference/ads",
  billing: "/profile/preference/billing",
  cart: "/profile/preference/cart",
}

const tabs = [
  [
    { id: "profile", label: "Edit Profile", icon: UserRound },
    { id: "password", label: "Password", icon: KeyRound },
  ],
  [
    { id: "analytics", label: "Analytics", icon: ChartNoAxesCombined },
    { id: "messages", label: "Messages", icon: MessageCircle },
  ],
  [
    { id: "gifts", label: "Gifts", icon: Gift },
    { id: "ads", label: "Ads", icon: Megaphone },
    { id: "billing", label: "Billing", icon: Wallet },
    { id: "cart", label: "Cart", icon: ShoppingCart },
  ],
]

const tabContent = {
  profile: EditProfile,
  password: ProfilePassword,
  analytics: ProfileAnalytics,
  messages: ProfileMessages,
  gifts: ProfileGifts,
  ads: ProfileAds,
  billing: ProfileBilling,
  cart: ProfileCart,
}

const tabHeadings = {
  profile: ["Profile basics", "Update how people see you on Vibes."],
  password: ["Password", "Choose a new password for your account."],
  analytics: ["Analytics", "Review your account analytics."],
  messages: ["Messages", "Manage your messages."],
  gifts: ["Gifts", "Manage your gifts."],
  ads: ["Ads", "Manage your advertising preferences."],
  billing: ["Billing", "Manage your billing settings."],
  cart: ["Cart", "View your cart."],
}

const ViewProfile = ({ profile, onSaved, onCancel }) => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const normalizedPath = pathname.replace(/\/+$/, "")
  const activeTab = normalizedPath === "/profile/edit" ? "profile" : normalizedPath.split("/").pop()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const ActiveTab = tabContent[activeTab] || ProfileMessages
  const [heading, description] = tabHeadings[activeTab] || ["Settings", "Manage your account settings."]

  const navigateToTab = (tabId) => {
    navigate(tabRoutes[tabId])
    setMobileMenuOpen(false)
  }

  return (
    <main className="mx-auto min-h-[calc(100vh-72px)] w-full max-w-6xl bg-white px-4 pb-8 pt-3 text-zinc-900 md:min-h-screen md:px-8 md:pb-12 md:pt-8">
      <div className="mb-6 flex items-center justify-between gap-3 md:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back to profile"
            className="grid size-10 place-items-center rounded-full hover:bg-zinc-100"
          >
            <ArrowLeft size={21} aria-hidden="true" />
          </button>
          <h1 className="text-lg font-semibold">Edit Profile</h1>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open settings menu"
          aria-expanded={mobileMenuOpen}
          className="grid size-10 place-items-center rounded-full hover:bg-zinc-100"
        >
          <AlignRight size={23} aria-hidden="true" />
        </button>
      </div>

      {mobileMenuOpen && createPortal(
        <div className="fixed inset-0 z-[100] md:hidden">
          <button
            type="button"
            aria-label="Close settings menu"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Settings menu"
            className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col bg-white shadow-xl"
          >
            <div className="flex-1 overflow-y-auto px-3 py-3">
              {tabs.map((group, groupIndex) => (
                <nav
                  key={groupIndex}
                  aria-label={`Settings menu section ${groupIndex + 1}`}
                  className={`space-y-1 ${groupIndex > 0 ? "mt-3  pt-3" : ""}`}
                >
                  {group.map(({ id, label, icon: Icon }) => (
                    <MenuTab
                      key={id}
                      label={label}
                      Icon={Icon}
                      active={activeTab === id}
                      onClick={() => navigateToTab(id)}
                    />
                  ))}
                </nav>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false)
                onCancel()
              }}
              className="flex min-h-12 items-center gap-3 px-5 text-sm font-medium text-zinc-600"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              Back to profile
            </button>
          </aside>
        </div>,
        document.body,
      )}

      <div className="grid gap-8 md:grid-cols-[266px_minmax(0,1fr)] md:gap-10">
        <aside className="fixed left-[76px] top-0 z-30 hidden h-screen w-[250px] bg-white pr-8 md:block">
          <button
            type="button"
            onClick={onCancel}
            className="my-4 mt-6 flex items-center text-sm font-black"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to profile
          </button>
          <nav aria-label="Profile settings" className="space-y-1">
            {tabs.map((group, groupIndex) => (
              <div
                key={groupIndex}
                className={groupIndex > 0 ? "mt-3  pt-3" : ""}
              >
                {group.map(({ id, label }) => (
                  <SettingsTab
                    key={id}
                    active={activeTab === id}
                    onClick={() => navigateToTab(id)}
                  >
                    {label}
                  </SettingsTab>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <div aria-hidden="true" className="hidden md:block" />

        <section className="min-w-0 md:max-w-4xl">
          <div className="mb-7 border-b border-zinc-200 pb-4">
            <h2 className="text-lg font-bold uppercase tracking-wide">{heading}</h2>
            <p className="mt-1 text-sm text-zinc-500">{description}</p>
          </div>
          <ActiveTab profile={profile} onSaved={onSaved} onCancel={onCancel} />
        </section>
      </div>
    </main>
  )
}

const MenuTab = ({ label, Icon, active, onClick }) => (
  <button
    type="button"
    aria-current={active ? "page" : undefined}
    onClick={onClick}
    className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm ${
      active ? "bg-zinc-100 font-semibold text-zinc-700" : "text-zinc-700 hover:bg-zinc-100"
    }`}
  >
    <Icon size={19} className="shrink-0 text-zinc-400" aria-hidden="true" />
    <span>{label}</span>
  </button>
)

const SettingsTab = ({ active, onClick, children }) => (
  <button
    type="button"
    aria-current={active ? "page" : undefined}
    onClick={onClick}
    className={`w-full rounded-lg px-4 py-3 text-left text-sm transition-colors ${
      active ? "font-black text-black text-[15px] text-blue-700" : "text-zinc-200 hover:text-zinc-900"
    }`}
  >
    {children}
  </button>
)

export default ViewProfile
