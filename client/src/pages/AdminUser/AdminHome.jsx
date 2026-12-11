import { useState } from "react"
import {
  BadgeCheck,
  DollarSign,
  Flag,
  ShoppingBag,
  Users,
  UsersRound,
} from "lucide-react"

const metrics = [
  {
    label: "Total users",
    value: "2,486",
    detail: "Registered accounts",
    icon: Users,
    tone: "text-[#82aaff] bg-[#82aaff]/10",
  },
  {
    label: "Reported users",
    value: "18",
    detail: "Reports to review",
    icon: Flag,
    tone: "text-[#ff8c8c] bg-[#ff8c8c]/10",
  },
  {
    label: "Verification pending",
    value: "42",
    detail: "Awaiting verification",
    icon: BadgeCheck,
    tone: "text-[#e5d64d] bg-[#e5d64d]/10",
  },
  {
    label: "Total revenue",
    value: "$86,420.75",
    detail: "All-time platform revenue",
    icon: DollarSign,
    tone: "text-[#65d6a1] bg-[#65d6a1]/10",
  },
]

const topSalesUsers = [
  { name: "Amara Banda", handle: "@amarabanda", sales: 428 },
  { name: "Tapiwa Phiri", handle: "@tapiwaphiri", sales: 391 },
  { name: "Lydia Kamanga", handle: "@lydiakamanga", sales: 356 },
  { name: "Chisomo Nkhoma", handle: "@chisomon", sales: 329 },
  { name: "Madalitso Tembo", handle: "@madalitsot", sales: 302 },
  { name: "Thoko Mbewe", handle: "@thokombewe", sales: 281 },
  { name: "Peter Gondwe", handle: "@petergondwe", sales: 263 },
  { name: "Grace Zulu", handle: "@gracezulu", sales: 247 },
  { name: "Blessings Chirwa", handle: "@blessingsc", sales: 226 },
  { name: "Memory Jere", handle: "@memoryjere", sales: 204 },
]

const topMembersUsers = [
  { name: "Tapiwa Phiri", handle: "@tapiwaphiri", members: 12480 },
  { name: "Amara Banda", handle: "@amarabanda", members: 10920 },
  { name: "Peter Gondwe", handle: "@petergondwe", members: 9860 },
  { name: "Grace Zulu", handle: "@gracezulu", members: 8740 },
  { name: "Chisomo Nkhoma", handle: "@chisomon", members: 7630 },
  { name: "Madalitso Tembo", handle: "@madalitsot", members: 6810 },
  { name: "Memory Jere", handle: "@memoryjere", members: 5920 },
  { name: "Lydia Kamanga", handle: "@lydiakamanga", members: 5170 },
  { name: "Blessings Chirwa", handle: "@blessingsc", members: 4630 },
  { name: "Thoko Mbewe", handle: "@thokombewe", members: 3980 },
]

const userDirectory = topSalesUsers.map((user) => ({
  ...user,
  members: topMembersUsers.find((member) => member.handle === user.handle)?.members ?? 0,
}))

const reportedUsers = [
  { name: "Daniel Moyo", handle: "@danielmoyo", reason: "Spam", reports: 12 },
  { name: "Ruth Chirwa", handle: "@ruthchirwa", reason: "Impersonation", reports: 9 },
  { name: "Kelvin Zulu", handle: "@kelvinzulu", reason: "Harassment", reports: 7 },
  { name: "Esther Phiri", handle: "@estherphiri", reason: "Fraudulent content", reports: 5 },
  { name: "Joseph Banda", handle: "@josephbanda", reason: "Spam", reports: 4 },
]

const pendingVerifications = [
  { name: "Martha Ngoma", handle: "@marthangoma", submitted: "Today" },
  { name: "Patrick Chirwa", handle: "@patrickchirwa", submitted: "Today" },
  { name: "Loveness Zimba", handle: "@lovenessz", submitted: "Yesterday" },
  { name: "Austin Mbewe", handle: "@austinmbewe", submitted: "Yesterday" },
  { name: "Rachael Jere", handle: "@rachaeljere", submitted: "2 days ago" },
]

const tabs = [
  { id: "users", label: "Users", icon: Users, count: "2,486" },
  { id: "top-users", label: "Top users", icon: UsersRound },
  { id: "reported-users", label: "Reported users", icon: Flag, count: "18" },
  { id: "pending-verification", label: "Pending verification", icon: BadgeCheck, count: "42" },
]

const Leaderboard = ({ title, description, icon: Icon, users, metric, format }) => {
  const maximum = users[0][metric]

  return (
    <section
      className="min-w-0 rounded-2xl border border-zinc-800 bg-[#121214] p-4 sm:p-5"
      aria-label={title}
    >
      <header className="mb-5 flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-800 text-zinc-200">
          <Icon size={19} aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-semibold text-zinc-100">{title}</h2>
          <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
        </div>
      </header>

      <ol className="space-y-4">
        {users.map((user, index) => (
          <li key={user.handle} className="flex min-w-0 items-center gap-3">
            <span className="w-5 shrink-0 text-right text-xs tabular-nums text-zinc-500">
              {index + 1}
            </span>
            <span
              className="grid size-9 shrink-0 place-items-center rounded-full bg-zinc-800 text-xs font-medium text-zinc-300"
              aria-hidden="true"
            >
              {user.name
                .split(" ")
                .map((part) => part[0])
                .join("")}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-200">{user.name}</p>
                  <p className="truncate text-xs text-zinc-500">{user.handle}</p>
                </div>
                <span className="shrink-0 text-sm font-medium tabular-nums text-zinc-200">
                  {format(user[metric])}
                </span>
              </div>
              <div
                className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-800"
                role="img"
                aria-label={`${Math.round((user[metric] / maximum) * 100)}% of top-ranked user`}
              >
                <div
                  className="h-full rounded-full bg-[#82aaff]"
                  style={{ width: `${(user[metric] / maximum) * 100}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

const UserTable = ({ title, description, users, columns }) => (
  <section className="overflow-hidden rounded-2xl  bg-[#121214]">
    <header className="border-b border-zinc-800 px-4 py-4 sm:px-5">
      <h2 className="font-semibold text-zinc-100">{title}</h2>
      <p className="mt-1 text-xs text-zinc-500">{description}</p>
    </header>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-zinc-900/70 text-xs text-zinc-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium sm:px-5">User</th>
            {columns.map((column) => (
              <th key={column.label} scope="col" className="px-4 py-3 font-medium sm:px-5">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.handle} className="border-t border-zinc-800">
              <td className="px-4 py-3 sm:px-5">
                <p className="font-medium text-zinc-200">{user.name}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{user.handle}</p>
              </td>
              {columns.map((column) => (
                <td key={column.label} className="px-4 py-3 text-zinc-300 sm:px-5">
                  {column.render(user)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
)

const AdminHome = () => {
  const [activeTab, setActiveTab] = useState("users")

  return (
    <main className="min-h-screen px-4 py-6 text-zinc-100 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-zinc-400">Platform overview</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
              Admin dashboard
            </h1>
          </div>
          <span className="rounded-full  bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400 my-10">
            Sample data
          </span>
        </header>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Platform metrics">
          {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
            <article
              key={label}
              className="min-w-0 rounded-2xl border border-zinc-800 bg-[#121214] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="truncate text-sm text-zinc-400">{label}</p>
                <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${tone}`}>
                  <Icon size={18} aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 truncate text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
                {value}
              </p>
              <p className="mt-2 text-xs text-zinc-500">{detail}</p>
            </article>
          ))}
        </section>

        <section aria-label="Admin sections">
          <div
            className="sticky top-0 flex gap-1 overflow-x-auto border-b border-zinc-800 my-10 bg-[#121214]"
            role="tablist"
            aria-label="Admin dashboard sections"
          >
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                id={`${id}-tab`}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                aria-controls="admin-tab-panel"
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3  text-sm transition-colors ${
                  activeTab === id
                    ? "border-[#82aaff] text-zinc-100"
                    : "border-transparent text-zinc-500 hover:text-zinc-200"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
                {count && (
                  <span className="rounded-full bg-zinc-800 px-1.5 py-0.5 text-[10px] tabular-nums text-zinc-400">
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div
            id="admin-tab-panel"
            role="tabpanel"
            aria-labelledby={`${activeTab}-tab`}
            className="pt-4"
          >
            {activeTab === "users" && (
              <UserTable
                title="User directory"
                description="Showing 10 sample accounts"
                users={userDirectory}
                columns={[
                  { label: "Completed sales", render: (user) => user.sales.toLocaleString() },
                  { label: "Members", render: (user) => user.members.toLocaleString() },
                ]}
              />
            )}

            {activeTab === "top-users" && (
              <section className="grid items-start gap-4 xl:grid-cols-2" aria-label="User leaderboards">
                <Leaderboard
                  title="Top users by sales"
                  description="Ranked by completed sales"
                  icon={ShoppingBag}
                  users={topSalesUsers}
                  metric="sales"
                  format={(value) => `${value.toLocaleString()} sales`}
                />
                <Leaderboard
                  title="Top users by members"
                  description="Ranked by community membership"
                  icon={UsersRound}
                  users={topMembersUsers}
                  metric="members"
                  format={(value) => value.toLocaleString()}
                />
              </section>
            )}

            {activeTab === "reported-users" && (
              <UserTable
                title="Reported users"
                description="Showing 5 sample users from 18 reported accounts"
                users={reportedUsers}
                columns={[
                  { label: "Report reason", render: (user) => user.reason },
                  { label: "Reports", render: (user) => user.reports.toLocaleString() },
                ]}
              />
            )}

            {activeTab === "pending-verification" && (
              <UserTable
                title="Pending verification"
                description="Showing 5 sample requests from 42 pending verifications"
                users={pendingVerifications}
                columns={[
                  { label: "Submitted", render: (user) => user.submitted },
                ]}
              />
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

export default AdminHome
