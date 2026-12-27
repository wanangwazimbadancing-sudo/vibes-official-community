import LiveTrade from "../../Components/Pagecomponents/LiveTrade"
import Recommended from "../../Components/Pagecomponents/Recommended"
import TrendingVideos from "../../Components/Pagecomponents/TrendingVideos"
import FeaturedProducts from "../../Components/Pagecomponents/FeaturedProducts"

const DashboardHome = () => (
  <div className="mb-5">
     <Recommended />
     <LiveTrade />
     <TrendingVideos />
     <FeaturedProducts />
  </div>
)

export default DashboardHome
