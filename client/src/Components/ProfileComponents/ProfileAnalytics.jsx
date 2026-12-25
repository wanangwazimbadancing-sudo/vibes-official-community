import { lazy, Suspense } from "react"
import PageLoader from "../Loaders/PageLoader"

const UserAnalytics = lazy(() => import("../../pages/AuthenticatedUser/UserAnalytics"))

const ProfileAnalytics = () => (
  <Suspense fallback={<PageLoader />}>
    <UserAnalytics />
  </Suspense>
)

export default ProfileAnalytics
