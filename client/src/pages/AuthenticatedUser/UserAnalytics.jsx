import { useState } from "react"
import {
  ArrowUpRight,
  Eye,
  Landmark,
  ShoppingBag,
  WalletCards,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const analytics = {
  sales: {
    label: "Items sold",
    color: "#e5d64d",
    current: [17, 20, 16, 9, 22, 25, 18, 12, 26, 29, 21, 32],
    previous: [14, 18, 15, 7, 19, 22, 16, 10, 22, 25, 19, 27],
    format: (value) => Math.round(value).toLocaleString(),
  },
  viewers: {
    label: "Total viewers",
    color: "#65d6a1",
    current: [410, 450, 390, 250, 520, 560, 430, 310, 580, 640, 490, 720],
    previous: [360, 405, 350, 220, 465, 500, 390, 275, 520, 565, 440, 640],
    format: (value) => Math.round(value).toLocaleString(),
  },
  vault: {
    label: "Money in Ontrib Vault",
    color: "#82aaff",
    current: [320, 380, 340, 210, 420, 490, 375, 260, 520, 590, 440, 680],
    previous: [280, 330, 300, 180, 370, 430, 330, 225, 455, 510, 390, 590],
    format: (value) => `$${Math.round(value).toLocaleString()}`,
  },
}

const metrics = [
  {
    label: "Items sold",
    value: "246",
    change: "+12.4%",
    detail: "vs previous 30 days",
    icon: ShoppingBag,
    tone: "text-[#e5d64d] bg-[#e5d64d]/10",
  },
  {
    label: "Account balance",
    value: "$1,482.50",
    change: "+$246.50",
    detail: "available to you",
    icon: WalletCards,
    tone: "text-[#82aaff] bg-[#82aaff]/10",
  },
  {
    label: "Total viewers",
    value: "12,840",
    change: "+18.6%",
    detail: "vs previous 30 days",
    icon: Eye,
    tone: "text-[#c49bff] bg-[#c49bff]/10",
  },
  {
    label: "Money in Ontrib Vault",
    value: "$4,286.75",
    change: "+8.2%",
    detail: "vs previous 30 days",
    icon: Landmark,
    tone: "text-[#65d6a1] bg-[#65d6a1]/10",
  },
]

const dateLabels = [
  "Nov 11",
  "Nov 14",
  "Nov 17",
  "Nov 20",
  "Nov 23",
  "Nov 26",
  "Nov 29",
  "Dec 2",
  "Dec 4",
  "Dec 6",
  "Dec 8",
  "Dec 10",
]

const UserAnalytics = () => {
  const [activeMetric, setActiveMetric] = useState("sales")
  const series = analytics[activeMetric]
  const chartData = series.current.map((current, index) => ({
    date: dateLabels[index],
    current,
    previous: series.previous[index],
  }))

  return (
    <section className="space-y-5 pb-8 text-zinc-100" aria-labelledby="analytics-heading">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-400">Your performance</p>
          <h1 id="analytics-heading" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Analytics
          </h1>
        </div>
        <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-400">
          Sample data · Last 30 days
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, change, detail, icon: Icon, tone }) => (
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
            <div className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-0.5 font-medium text-emerald-400">
                <ArrowUpRight size={14} aria-hidden="true" />
                {change}
              </span>
              <span className="text-zinc-500">{detail}</span>
            </div>
          </article>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#121214] p-4 sm:p-6" aria-labelledby="trend-heading">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-400">Performance trend</p>
            <h2 id="trend-heading" className="mt-1 text-lg font-semibold text-zinc-100">
              {series.label}
            </h2>
          </div>
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-zinc-800 bg-[#0b0b0d] p-1" role="group" aria-label="Choose analytics chart">
            {Object.entries(analytics).map(([key, item]) => (
              <button
                key={key}
                type="button"
                aria-pressed={activeMetric === key}
                onClick={() => setActiveMetric(key)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs transition-colors ${
                  activeMetric === key
                    ? "bg-zinc-800 text-zinc-100"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {item.label === "Money in Ontrib Vault" ? "Money in" : item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <span className="size-2 rounded-full" style={{ backgroundColor: series.color }} />
            {series.label}
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-px w-4 border-t border-dashed border-zinc-500" />
            Previous period
          </span>
        </div>

        <div
          className="mt-4 h-[280px] w-full"
          role="img"
          aria-label={`${series.label} over the last 30 days compared with the previous period`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="analytics-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={series.color} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={series.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#27272a" strokeDasharray="3 6" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: "#71717a", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={18}
              />
              <YAxis
                tick={{ fill: "#71717a", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={series.format}
                tickCount={5}
                width={52}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  border: "1px solid #3f3f46",
                  borderRadius: "10px",
                  color: "#f4f4f5",
                }}
                labelStyle={{ color: "#a1a1aa" }}
                formatter={(value) => [series.format(value), series.label]}
              />
              <Area
                dataKey="current"
                type="monotone"
                stroke={series.color}
                strokeWidth={2.5}
                fill="url(#analytics-area)"
                dot={false}
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
              <Line
                dataKey="previous"
                type="monotone"
                stroke="#71717a"
                strokeDasharray="5 6"
                strokeWidth={2}
                dot={false}
                activeDot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </section>
  )
}

export default UserAnalytics
