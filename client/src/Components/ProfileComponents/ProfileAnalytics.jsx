import { useEffect, useState } from "react"
import { Check, ChevronDown, Heart, UsersRound, Video } from "lucide-react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useAuth } from "../../lib/AuthContext"
import { supabase } from "../../lib/supabase"

const periods = ["Monthly", "Quarterly", "Yearly"]
const PAGE_SIZE = 1000
const POST_ID_BATCH_SIZE = 200
const INTERACTION_TABLES = ["likes", "comments", "shares"]

const formatCount = (value) => Number(value || 0).toLocaleString()

const formatChange = (current, previous) => {
  if (previous === 0) return current > 0 ? "New" : "0.0%"
  const change = ((current - previous) / previous) * 100
  return `${change >= 0 ? "+" : "-"}${Math.abs(change).toFixed(1)}%`
}

const createBuckets = (period, now) => {
  const count = period === "Monthly" ? 6 : period === "Quarterly" ? 4 : 5
  const buckets = []

  for (let index = count - 1; index >= 0; index -= 1) {
    let start
    let nextStart
    let label

    if (period === "Monthly") {
      start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1))
      nextStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1))
      label = new Intl.DateTimeFormat(undefined, { month: "short", timeZone: "UTC" }).format(start)
    } else if (period === "Quarterly") {
      const currentQuarterMonth = Math.floor(now.getUTCMonth() / 3) * 3
      start = new Date(Date.UTC(now.getUTCFullYear(), currentQuarterMonth - index * 3, 1))
      nextStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 3, 1))
      label = `Q${Math.floor(start.getUTCMonth() / 3) + 1} ${start.getUTCFullYear()}`
    } else {
      start = new Date(Date.UTC(now.getUTCFullYear() - index, 0, 1))
      nextStart = new Date(Date.UTC(start.getUTCFullYear() + 1, 0, 1))
      label = String(start.getUTCFullYear())
    }

    buckets.push({
      key: start.toISOString(),
      label,
      start: start.toISOString(),
      end: nextStart.toISOString(),
      followers: 0,
      engagement: 0,
      posts: 0,
    })
  }

  return buckets
}

const findBucket = (timestamp, buckets) => {
  const time = new Date(timestamp).getTime()
  if (!Number.isFinite(time)) return null
  return buckets.find(
    (bucket) => time >= new Date(bucket.start).getTime() && time < new Date(bucket.end).getTime(),
  )
}

const fetchAllRows = async (createQuery) => {
  const rows = []
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await createQuery().range(offset, offset + PAGE_SIZE - 1)
    if (error) throw error
    const page = data || []
    rows.push(...page)
    if (page.length < PAGE_SIZE) return rows
  }
}

const AnalyticsTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const values = Object.fromEntries(payload.map((item) => [item.dataKey, item.value]))
  return (
    <div className="min-w-[155px] rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-[11px] text-zinc-600 shadow-[0_5px_18px_rgba(24,24,27,0.12)]">
      <p className="mb-2 font-semibold text-zinc-700">{label}</p>
      <p className="flex items-center gap-2 py-0.5">
        <span className="size-1.5 rounded-full bg-[#ef9a61]" />
        Followers gained: <strong className="ml-auto text-zinc-800">{formatCount(values.followers)}</strong>
      </p>
      <p className="flex items-center gap-2 py-0.5">
        <span className="size-1.5 rounded-full bg-[#66b8dc]" />
        Engagement: <strong className="ml-auto text-zinc-800">{formatCount(values.engagement)}</strong>
      </p>
      <p className="flex items-center gap-2 py-0.5">
        <span className="size-1.5 rounded-full bg-[#a99ae8]" />
        Videos: <strong className="ml-auto text-zinc-800">{formatCount(values.posts)}</strong>
      </p>
    </div>
  )
}

const ProfileAnalytics = () => {
  const { user } = useAuth()
  const [period, setPeriod] = useState("Monthly")
  const [periodOpen, setPeriodOpen] = useState(false)
  const [analytics, setAnalytics] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState("")

  useEffect(() => {
    let isActive = true

    const loadAnalytics = async () => {
      if (!user?.id) {
        setAnalytics(null)
        setErrorMessage("Sign in to view your analytics.")
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setErrorMessage("")

      try {
        const now = new Date()
        const buckets = createBuckets(period, now)
        const rangeStart = buckets[0].start
        const rangeEnd = now.toISOString()

        const [followersResult, postsResult, followRows] = await Promise.all([
          supabase
            .from("follows")
            .select("follower_id", { count: "exact", head: true })
            .eq("following_id", user.id)
            .neq("follower_id", user.id),
          supabase
            .from("videos")
            .select("id", { count: "exact", head: true })
            .eq("owner_id", user.id),
          fetchAllRows(() =>
            supabase
              .from("follows")
              .select("created_at")
              .eq("following_id", user.id)
              .neq("follower_id", user.id)
              .gte("created_at", rangeStart)
              .lte("created_at", rangeEnd)
              .order("created_at", { ascending: true }),
          ),
        ])

        if (followersResult.error) throw followersResult.error
        if (postsResult.error) throw postsResult.error

        followRows.forEach((follow) => {
          const bucket = findBucket(follow.created_at, buckets)
          if (bucket) bucket.followers += 1
        })

        const posts = await fetchAllRows(() =>
          supabase
            .from("videos")
            .select("id, created_at")
            .eq("owner_id", user.id)
            .order("created_at", { ascending: true }),
        )
        posts.forEach((post) => {
          const bucket = findBucket(post.created_at, buckets)
          if (bucket) bucket.posts += 1
        })

        const postIds = posts.map((post) => post.id)
        for (let offset = 0; offset < postIds.length; offset += POST_ID_BATCH_SIZE) {
          const batch = postIds.slice(offset, offset + POST_ID_BATCH_SIZE)
          const interactionRows = await Promise.all(
            INTERACTION_TABLES.map((table) =>
              fetchAllRows(() =>
                supabase
                  .from(table)
                  .select("created_at")
                  .in("post_id", batch)
                  .gte("created_at", rangeStart)
                  .lte("created_at", rangeEnd)
                  .order("created_at", { ascending: true }),
              ),
            ),
          )
          interactionRows.flat().forEach((interaction) => {
            const bucket = findBucket(interaction.created_at, buckets)
            if (bucket) bucket.engagement += 1
          })
        }

        if (isActive) {
          setAnalytics({
            followers: followersResult.count || 0,
            totalPosts: postsResult.count || 0,
            buckets,
          })
        }
      } catch (error) {
        console.error("Failed to load profile analytics:", error)
        if (isActive) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load profile analytics.",
          )
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadAnalytics()
    return () => {
      isActive = false
    }
  }, [period, user?.id])

  if (isLoading) {
    return (
      <section className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500" aria-label="Profile analytics">
        Loading analytics...
      </section>
    )
  }

  if (errorMessage) {
    return (
      <section className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-red-600" aria-label="Profile analytics">
        {errorMessage}
      </section>
    )
  }

  const buckets = analytics?.buckets || []
  const currentBucket = buckets[buckets.length - 1] || { followers: 0, engagement: 0, posts: 0 }
  const previousBucket = buckets[buckets.length - 2] || { followers: 0, engagement: 0, posts: 0 }
  const periodLabel = period.toLowerCase().replace("ly", "")
  const periodName = period === "Monthly" ? "month" : period === "Quarterly" ? "quarter" : "year"
  const metrics = [
    {
      label: "Followers",
      value: analytics?.followers || 0,
      change: `+${formatCount(currentBucket.followers)}`,
      detail: `new this ${periodName}`,
      icon: UsersRound,
      tone: "bg-[#edf4ff] text-[#5c91df]",
      hasChange: false,
    },
    {
      label: "Engagement",
      value: currentBucket.engagement,
      change: formatChange(currentBucket.engagement, previousBucket.engagement),
      detail: `vs previous ${periodName}`,
      icon: Heart,
      tone: "bg-[#fff0e7] text-[#e58b50]",
      hasChange: currentBucket.engagement >= previousBucket.engagement,
    },
    {
      label: "Videos posted",
      value: analytics?.totalPosts || 0,
      change: `+${formatCount(currentBucket.posts)}`,
      detail: `this ${periodName}`,
      icon: Video,
      tone: "bg-[#fff9cf] text-[#efb93e]",
      hasChange: true,
    },
  ]

  return (
    <section className="space-y-5 pb-8 text-zinc-900" aria-label="Profile analytics">
      <div className="grid grid-cols-1 gap-3 rounded-xl bg-zinc-50 p-3 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(({ label, value, change, detail, icon: Icon, tone, hasChange }) => (
          <article key={label} className="min-h-[140px] min-w-0 rounded-xl border border-zinc-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tone}`}>
                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <p className="truncate text-[13px] font-semibold text-zinc-700">{label}</p>
            </div>
            <p className="mt-4 truncate text-[30px] font-semibold leading-none tracking-tight text-zinc-800">
              {formatCount(value)}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-1.5 text-[11px]">
              <span className={`font-medium ${hasChange ? "text-emerald-500" : "text-zinc-500"}`}>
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
            Audience &amp; Engagement Growth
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

        <div className="mt-3 h-[252px] w-full sm:h-[280px]" role="img" aria-label={`Followers, engagement, and videos by ${periodLabel}`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={buckets} margin={{ top: 10, right: 4, left: -12, bottom: 0 }}>
              <CartesianGrid stroke="#ececec" strokeDasharray="0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#71717a", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "#71717a", fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCount}
                width={52}
              />
              <Tooltip content={<AnalyticsTooltip />} cursor={{ stroke: "#d4d4d8", strokeDasharray: "3 3" }} />
              <Line
                dataKey="followers"
                name="Followers gained"
                type="monotone"
                stroke="#ef9a61"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#ef9a61", strokeWidth: 1.5 }}
              />
              <Line
                dataKey="engagement"
                name="Engagement"
                type="monotone"
                stroke="#66b8dc"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#66b8dc", strokeWidth: 1.5 }}
              />
              <Line
                dataKey="posts"
                name="Videos"
                type="monotone"
                stroke="#a99ae8"
                strokeWidth={1.8}
                dot={false}
                activeDot={{ r: 4, fill: "#fff", stroke: "#a99ae8", strokeWidth: 1.5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </section>
  )
}

export default ProfileAnalytics
