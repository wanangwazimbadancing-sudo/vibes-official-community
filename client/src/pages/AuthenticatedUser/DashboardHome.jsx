import AuthNavTop from "../../Components/NavBars/AuthNavTop"
import Following from "../../Components/Pagecomponents/Following"
import LiveTrade from "../../Components/Pagecomponents/LiveTrade"
import Stores from "../../Components/Pagecomponents/Stores"

const DashboardHome = () => (
  <div className="my-5">
  
    <AuthNavTop />
    <Following />
    <Stores />
    <LiveTrade />
  </div>
)

export default DashboardHome
