import LiveTrade from "../../Components/Pagecomponents/LiveTrade"
import Recommended from "../../Components/Pagecomponents/Recommended"
import Stores from "../../Components/Pagecomponents/Stores"

const DashboardHome = () => (
  <div className="mb-5">
     <Recommended />
     <LiveTrade />
    <Stores />
  </div>
)

export default DashboardHome
