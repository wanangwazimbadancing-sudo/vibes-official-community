import LiveTrade from "../../Components/Pagecomponents/LiveTrade"
import Recommended from "../../Components/Pagecomponents/Recommended"
import PostCategories from "../../Components/Pagecomponents/TrendingVideos"

const DashboardHome = () => (
  <div className="mb-5">
     <Recommended />
     <LiveTrade />
     <PostCategories />
  </div>
)

export default DashboardHome
