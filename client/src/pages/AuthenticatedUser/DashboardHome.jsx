import AuthNavTop from "../../Components/NavBars/AuthNavTop"
import Following from "../../Components/Pagecomponents/Following"
import Footer from "../../Components/Pagecomponents/Footer"
import LiveTrade from "../../Components/Pagecomponents/LiveTrade"
import Stores from "../../Components/Pagecomponents/Stores"

const DashboardHome = () => (
  <>
  
    <AuthNavTop />
    <Following />
    <Stores />
    <LiveTrade />
    <Footer />
  </>
)

export default DashboardHome
