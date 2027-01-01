import {  Route, Routes, useLocation, useNavigate } from "react-router-dom"
import { useCallback, useEffect, useState } from "react"
import ProtectedRoute from "./lib/ProtectedRoute";

import AuthModalHost from "./Components/AuthComponents/AuthModalHost"
import { AuthModalContext } from "./lib/AuthModalContext"
import Verification from "./Components/AuthComponents/Verification"
import PasswordReset from "./Components/AuthComponents/PasswordReset"

import PagenotFound from "./Components/AlertComponents/PagenotFound"


import LandingPage from "./pages/LandingPage"

import AuthenticatedUser from "./pages/AuthenticatedUser/AuthenticatedUser"
import NetworkError from "./Components/AlertComponents/NetworkError"

import Profile from "./pages/AuthenticatedUser/Profile"
import PublicProfile from "./pages/AuthenticatedUser/PublicProfile"
import DashboardHome from "./pages/AuthenticatedUser/DashboardHome"
import AdminPage from "./pages/AdminUser/AdminHome"
import LiveTradeView from "./Components/LiveTradeComponents/LiveTradeView"
import MyStore from "./pages/AuthenticatedUser/MyStore"
import ProductView from "./Components/ProductComponents/ProductView"
import UpdatePassword from "./Components/AuthComponents/UpdatePassword";
import Confirmed from "./Components/AuthComponents/Confirmed";
import Onboarding from "./Components/AuthComponents/Onboarding";
import UploadVideo from "./pages/AuthenticatedUser/UploadVideo";
import PostView from "./Components/LiveTradeComponents/PostView";
import StoreGate from "./pages/AuthenticatedUser/StoreGate";
import Cart from "./pages/AuthenticatedUser/Cart";
import Messages from "./pages/AuthenticatedUser/Messages"
import Security from "./pages/AuthenticatedUser/Security"

const App = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const backgroundLocation = location.state?.backgroundLocation
  const [authModalMode, setAuthModalMode] = useState("login")
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const openAuthModal = useCallback((mode = "login") => {
    setAuthModalMode(mode)
    setIsAuthModalOpen(true)
  }, [])
  const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), [])
  const authModalValue = {
    mode: authModalMode,
    isOpen: isAuthModalOpen,
    openAuthModal,
    closeAuthModal,
  }

//------------- internet connection

  const[isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOnline, setShowOnline] = useState(navigator.onLine);
 const handleOnlineStatus = () => {
    setIsOnline(navigator.onLine);
  }

  useEffect(() => {
    if (!isOnline) {
      setShowOnline(false);
      return;
    }

    setShowOnline(true);
    const timeoutId = window.setTimeout(() => setShowOnline(false), 5000);

    return () => window.clearTimeout(timeoutId);
  }, [isOnline]);

  useEffect(() => {
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);











  return (

    <AuthModalContext.Provider value={authModalValue}>
    <div className="App">

      <Routes location={backgroundLocation || location}>

{/*----------------------  pages --------------------- */}



      <Route path="/docs" element={<LandingPage /> }/>

<Route path="/" element={<AuthenticatedUser />}>
  {/* guests can see this */}
  <Route element={<ProtectedRoute guestsAllowed />}>
    <Route index element={<DashboardHome />} />
    <Route path="post/:postId" element={<PostView />} />
    <Route path="live/:liveId" element={<LiveTradeView />} />
    <Route path="profile/user/:profileId" element={<PublicProfile />} />
  </Route>

  {/* login required */}
  <Route element={<ProtectedRoute />}>
    <Route path="store" element={<StoreGate><MyStore /></StoreGate>} />
    <Route path="store/:productId" element={<ProductView />} />
    <Route path="cart" element={<Cart />} />
    <Route path="message" element={<Messages />} />
    <Route path="upload" element={<UploadVideo />} />
    <Route path="profile/*" element={<Profile />} />
    <Route path="security" element={<Security />} />
    <Route path="admin" element={<AdminPage />} />
  </Route>
</Route>
<Route path="/welcome" element={<Onboarding isModal />} />

        {/*------------ Auth Routes ----------------*/}

      <Route path="/resetpassword" element={<PasswordReset />} />
      <Route path="/verify" element={<Verification />} />
      <Route path="/passwordupdate" element={<UpdatePassword />} />
      <Route path="/confirmed" element={<Confirmed />} />

   {/*------------------ error handlers ----------------- */}
      <Route path='*'  element={<PagenotFound/>}/>
    </Routes>
    {backgroundLocation && (
      <Routes>
        <Route
          path="/profile/user/:profileId"
          element={<PublicProfile isModal onClose={() => navigate(-1)} />}
        />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/upload"
            element={<UploadVideo isModal onClose={() => navigate(-1)} />}
          />
        </Route>
      </Routes>
    )}
    <AuthModalHost />

{/*----------- offline alert ----------- */}

{!isOnline && (<NetworkError />)}


    </div>
    </AuthModalContext.Provider>




  )
}

export default App
