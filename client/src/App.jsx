import {  Route, Routes } from "react-router-dom"
import { useEffect, useState } from "react"
import ProtectedRoute from "./lib/ProtectedRoute";

import SignUp from "./Components/AuthComponents/SignUp"
import Login from "./Components/AuthComponents/Login"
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
import Create from "./pages/AuthenticatedUser/Create"
import UpdatePassword from "./Components/AuthComponents/UpdatePassword";
import Confirmed from "./Components/AuthComponents/Confirmed";
import Onboarding from "./Components/AuthComponents/Onboarding";
import UploadVideo from "./pages/AuthenticatedUser/UploadVideo";
import PostView from "./Components/LiveTradeComponents/PostView";
import StoreGate from "./pages/AuthenticatedUser/StoreGate";
import Cart from "./pages/AuthenticatedUser/Cart";

const App = () => {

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

    <div className="App">

      <Routes>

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
    <Route path="new" element={<Create />} />
    <Route path="upload" element={<UploadVideo />} />
    <Route path="profile/*" element={<Profile />} />
    <Route path="admin" element={<AdminPage />} />
  </Route>
</Route>
<Route path="/welcome" element={<Onboarding />} />

        {/*------------ Auth Routes ----------------*/}

      <Route path="/join" element={<SignUp />} />
      <Route path="/login" element={<Login />} />
      <Route path="/resetpassword" element={<PasswordReset />} />
      <Route path="/verify" element={<Verification />} />
      <Route path="/passwordupdate" element={<UpdatePassword />} />
      <Route path="/confirmed" element={<Confirmed />} />

   {/*------------------ error handlers ----------------- */}
      <Route path='*'  element={<PagenotFound/>}/>
    </Routes>

{/*----------- offline alert ----------- */}

{!isOnline && (<NetworkError />)}


    </div>




  )
}

export default App
