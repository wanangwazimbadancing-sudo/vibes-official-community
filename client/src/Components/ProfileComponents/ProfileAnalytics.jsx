import { useState } from "react"
import {Check,ChevronDown,ShoppingBag,UserRound,UsersRound,WalletCards,} from "lucide-react"
import {CartesianGrid,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis,} from "recharts"

const metrics = [
  {
    label: "Net Followers",
    value: "1,284",
    decimal: "",
    change: "+7.4%",
    detail: "vs last month",
    icon: UserRound,
    tone: "bg-[#edf4ff] text-[#5c91df]",
  },
  {
    label: "Subscribers",
    value: "326",
    decimal: "",
    change: "+4.3%",
    detail: "vs last month",
    icon: UsersRound,
    tone: "bg-[#fff0e7] text-[#e58b50]",
  },
  {
    label: "Sales",
    value: "1,092",
    decimal: "",
    change: "+9.7%",
    detail: "vs last month",
    icon: ShoppingBag,
    tone: "bg-[#fff9cf] text-[#efb93e]",
  },
  {
    label: "Money in Vibes Vault",
    value: "$4,286",
    decimal: ".75",
    change: "+8.2%",
    detail: "vs last month",
    icon: WalletCards,
    tone: "bg-[#ecf5ff] text-[#668bd6]",
  },
]

const chartData = [
  { month: "Jan", netFollowers: 220, subscribers: 35, sales: 180, vault: 2.9 },
  { month: "Feb", netFollowers: 245, subscribers: 42, sales: 205, vault: 3.1 },
  { month: "Mar", netFollowers: 230, subscribers: 38, sales: 190, vault: 3.0 },
  { month: "Apr", netFollowers: 360, subscribers: 55, sales: 310, vault: 3.4 },
  { month: "May", netFollowers: 330, subscribers: 62, sales: 280, vault: 3.6 },
  { month: "Jun", netFollowers: 470, subscribers: 74, sales: 390, vault: 3.8 },
  { month: "Jul", netFollowers: 520, subscribers: 82, sales: 430, vault: 4.0 },
  { month: "Aug", netFollowers: 390, subscribers: 68, sales: 350, vault: 3.9 },
  { month: "Sep", netFollowers: 560, subscribers: 92, sales: 480, vault: 4.1 },
  { month: "Oct", netFollowers: 460, subscribers: 86, sales: 410, vault: 4.0 },
  { month: "Nov", netFollowers: 690, subscribers: 115, sales: 580, vault: 4.2 },
  { month: "Dec", netFollowers: 760, subscribers: 132, sales: 640, vault: 4.28675 },
]

const periods = ["Monthly", "Quarterly", "Yearly"]

const AnalyticsTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const values = Object.fromEntries(payload.map((item) => [item.dataKey, item.value]))
  return (
    <div className="min-w-[145px] rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-[11px] text-zinc-600 shadow-[0_5px_18px_rgba(24,24,27,0.12)]">
      <p className="mb-2 font-semibold text-zinc-700">{label === "Jun" ? "June 2026" : `${label} 2026`}</p>
      <p className="flex items-center gap-2 py-0.5"><span className="size-1.5 rounded-full bg-[#ef9a61]" />Net Followers: <strong className="ml-auto text-zinc-800">{values.netFollowers?.toLocaleString()}</strong></p>
      <p className="flex items-center gap-2 py-0.5"><span className="size-1.5 rounded-full bg-[#66b8dc]" />Subscribers: <strong className="ml-auto text-zinc-800">{values.subscribers?.toLocaleString()}</strong></p>
      <p className="flex items-center gap-2 py-0.5"><span className="size-1.5 rounded-full bg-[#b49af4]" />Sales: <strong className="ml-auto text-zinc-800">{values.sales?.toLocaleString()}</strong></p>
      <p className="flex items-center gap-2 py-0.5"><span className="size-1.5 rounded-full bg-[#73b89a]" />Money in Vibes Vault: <strong className="ml-auto text-zinc-800">${(values.vault * 1000).toLocaleString()}</strong></p>
    </div>
  )
}

const ProfileAnalytics = () => {
  const [period, setPeriod] = useState("Monthly")
  const [periodOpen, setPeriodOpen] = useState(false)

  return (
    <section className="space-y-5 pb-8 text-zinc-900" aria-label="Profile analytics">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 bg-zinc-50 p-3 rounded-xl">
        {metrics.map(({ label, value, decimal, change, detail, icon: Icon, tone }) => (
          <article
            key={label}
            className="min-h-[140px] min-w-0 rounded-xl border border-zinc-200 bg-white p-5"
          >
            <div className="flex items-center gap-3">
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}>
                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <p className="truncate text-[13px] font-semibold text-zinc-700">{label}</p>
            </div>
            <p className="mt-4 truncate text-[30px] font-semibold leading-none tracking-tight text-zinc-800">
              {value}<span className="text-zinc-400">{decimal}</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-1.5 text-[11px]">
              <span className="font-medium text-emerald-500">
                {change}
              </span>
              <span className="text-zinc-400">{detail}</span>
            </div>
          </article>
        ))}
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white px-5 pb-4 pt-5" aria-labelledby="creator-performance-heading">
        <div className="flex items-center justify-between gap-3">
          <h2 id="creator-performance-heading" className="text-[14px] font-semibold text-zinc-800">
            Audience &amp; Sales Growth
          </h2>
          <div className="relative">
            <button
              type="button"
              onClick={() => setPeriodOpen((open) => !open)}
              aria-haspopup="listbox"
              aria-expanded={periodOpen}
              className="flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-[11px] font-medium text-zinc-700"
            >
              {period}
              <ChevronDown size={13} aria-hidden="true" />
            </button>
            {periodOpen && (
              <div role="listbox" className="absolute right-0 z-20 mt-1 min-w-28 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
                {periods.map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={period === option}
                    onClick={() => {
                      setPeriod(option)
                      setPeriodOpen(false)
                    }}
                    className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs text-zinc-700 hover:bg-zinc-50"
                  >
                    {option}
                    {period === option && <Check size={12} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 h-[252px] w-full sm:h-[280px]" role="img" aria-label="Net followers, subscribers, sales, and Vibes Vault balance by month">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 4, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#ececec" strokeDasharray="0" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: "#71717a", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                yAxisId="counts"
                domain={[0, 800]}
                ticks={[0, 200, 400, 600, 800]}
                tick={{ fill: "#71717a", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => value.toLocaleString()}
                width={52}
              />
              <YAxis
                yAxisId="vault"
                orientation="right"
                domain={[0, 5]}
                ticks={[0, 1, 2, 3, 4, 5]}
                tick={{ fill: "#71717a", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}K`}
                width={48}
              />
              <Tooltip
                content={<AnalyticsTooltip />}
                cursor={{ stroke: "#d4d4d8", strokeDasharray: "3 3" }}
              />
              <Line
                dataKey="netFollowers"
                yAxisId="counts"
                type="monotone"
                stroke="#ef9a61"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#ef9a61", strokeWidth: 1.5 }}
              />
              <Line
                dataKey="subscribers"
                yAxisId="counts"
                type="monotone"
                stroke="#66b8dc"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#66b8dc", strokeWidth: 1.5 }}
              />
              <Line
                dataKey="sales"
                yAxisId="counts"
                type="monotone"
                stroke="#a99ae8"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#a99ae8", strokeWidth: 1.5 }}
              />
              <Line
                dataKey="vault"
                yAxisId="vault"
                type="monotone"
                stroke="#73b89a"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#73b89a", strokeWidth: 1.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </section>
  )
}

export default ProfileAnalytics
