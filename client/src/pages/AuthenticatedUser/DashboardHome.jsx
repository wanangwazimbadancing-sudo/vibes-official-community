import Following from "../../Components/Pagecomponents/Following"
import LiveTrade from "../../Components/Pagecomponents/LiveTrade"
import Stores from "../../Components/Pagecomponents/Stores"

const DashboardHome = () => (
  <div className="mb-5">
    <Following />
    <Stores />
    <LiveTrade />
  </div>
)

export default DashboardHome
