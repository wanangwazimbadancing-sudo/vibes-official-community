import { createPortal } from "react-dom"
import { Navigate, useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import {AlignRight,ArrowLeft} from "lucide-react"
import { deleteAccount } from "../../lib/auth"
import { tabContent, tabHeadings, tabs, tabRoutes } from "./ViewProfileDummydata/ViewProfileDummydata"





const ViewProfile = ({ profile, onSaved, onCancel }) => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const normalizedPath = pathname.replace(/\/+$/, "")
  const activeTab = normalizedPath === "/profile/edit" ? "profile" : normalizedPath.split("/").pop()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)
  const [deleteError, setDeleteError] = useState("")
  const ActiveTab = tabContent[activeTab]
  const [heading, description] = tabHeadings[activeTab] || ["Settings", "Manage your account settings."]

  const handleDeleteAccount = async () => {
    setDeletingAccount(true)
    setDeleteError("")
    try {
      await deleteAccount()
    } catch (err) {
      setDeleteError(err.message)
      setDeletingAccount(false)
      return
    }
    setDeletingAccount(false)
  }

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
                      onClick={() =>{ navigateToTab(id);scrollTo(0, 0)}}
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
        <aside className="fixed left-[76px] top-0 z-30 hidden h-screen w-[250px]  bg-white pr-8 mt-8 md:block">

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
          <div className="mb-7 flex items-start justify-between gap-4 border-b border-zinc-200 pb-4">
            <div>
              <h2 className="text-lg font-bold uppercase tracking-wide">{heading}</h2>
              <p className="mt-1 text-sm text-zinc-500">{description}</p>
            </div>
            {activeTab === "profile" && (
              <button
                type="button"
                onClick={() => {
                  setDeleteError("")
                  setDeleteDialogOpen(true)
                }}
                className="shrink-0 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600"
              >
                Delete account
              </button>
            )}
          </div>
          {ActiveTab ? (
            <ActiveTab profile={profile} onSaved={onSaved} onCancel={onCancel} />
          ) : (
            <Navigate to="/profile/edit" replace />
          )}
        </section>
      </div>

      {deleteDialogOpen && createPortal(
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deletingAccount) {
              setDeleteDialogOpen(false)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            aria-describedby="delete-account-description"
            className="flex w-[370px] max-w-full flex-col items-center rounded-xl border border-gray-200 bg-white px-5 py-6 shadow-md md:w-[460px]"
          >
            <div className="flex items-center justify-center rounded-full bg-red-100 p-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M2.875 5.75h1.917m0 0h15.333m-15.333 0v13.417a1.917 1.917 0 0 0 1.916 1.916h9.584a1.917 1.917 0 0 0 1.916-1.916V5.75m-10.541 0V3.833a1.917 1.917 0 0 1 1.916-1.916h3.834a1.917 1.917 0 0 1 1.916 1.916V5.75m-5.75 4.792v5.75m3.834-5.75v5.75"
                  stroke="#DC2626"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2 id="delete-account-title" className="mt-4 text-xl font-semibold text-gray-900">
              Are you sure?
            </h2>
            <p id="delete-account-description" className="mt-2 text-center text-sm text-gray-600">
              Do you really want to delete your account? This action cannot be undone.
            </p>
            {deleteError && (
              <p role="alert" className="mt-3 text-center text-sm text-red-600">
                {deleteError}
              </p>
            )}
            <div className="mt-5 flex w-full items-center justify-center gap-4">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteDialogOpen(false)}
                className="h-10 w-full rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-600 transition hover:bg-gray-100 active:scale-95 disabled:opacity-60 md:w-36"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={handleDeleteAccount}
                className="h-10 w-full rounded-md bg-red-600 text-sm font-medium text-white transition hover:bg-red-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 md:w-36"
              >
                {deletingAccount ? "Deleting..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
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
      active ? "font-black text-black text-[15px] text-black" : "text-[#757575] hover:text-zinc-500"
    }`}
  >
    {children}
  </button>
)

export default ViewProfile
