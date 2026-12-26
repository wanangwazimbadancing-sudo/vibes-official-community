import { ChartLineIcon, Gift, Megaphone, MessageSquareMoreIcon, ShieldKeyhole, ShoppingCart, User, Wallet } from "lucide-react"
import EditProfile from "../../../Components/ProfileComponents/EditProfile"
import ProfileAds from "../../../Components/ProfileComponents/ProfileAds"
import ProfileAnalytics from "../../../Components/ProfileComponents/ProfileAnalytics"
import ProfileBilling from "../../../Components/ProfileComponents/ProfileBilling"
import ProfileCart from "../../../Components/ProfileComponents/ProfileCart"
import ProfileGifts from "../../../Components/ProfileComponents/ProfileGifts"
import ProfileMessages from "../../../Components/ProfileComponents/ProfileMessages"
import ProfilePassword from "../../../Components/ProfileComponents/ProfilePassword"

export const tabRoutes = {
  profile: "/profile/edit",
  password: "/profile/account/password",
  analytics: "/profile/account/analytics",
  messages: "/profile/account/messages",
  gifts: "/profile/preference/gifts",
  ads: "/profile/preference/ads",
  billing: "/profile/preference/billing",
  cart: "/profile/preference/cart",
}

export const tabs = [
  [
    { id: "profile", label: "Edit Profile", icon: User },
    { id: "password", label: "Password", icon: ShieldKeyhole },
  ],
  [
    { id: "analytics", label: "Analytics", icon: ChartLineIcon },
    { id: "messages", label: "Messages", icon: MessageSquareMoreIcon },
  ],
  [
    { id: "gifts", label: "Gifts", icon: Gift },
    { id: "ads", label: "Ads", icon: Megaphone },
    { id: "billing", label: "Billing", icon: Wallet },
    { id: "cart", label: "Cart", icon: ShoppingCart },
  ],
]

export const tabContent = {
  profile: EditProfile,
  password: ProfilePassword,
  analytics: ProfileAnalytics,
  messages: ProfileMessages,
  gifts: ProfileGifts,
  ads: ProfileAds,
  billing: ProfileBilling,
  cart: ProfileCart,
}

export const tabHeadings = {
  profile: ["Edit your Profile",],
  password: ["Password", "Choose a new password for your account."],
  analytics: ["Analytics", "Review your account analytics."],
  messages: ["Messages", "Manage your messages."],
  gifts: ["Gifts", "Manage your gifts."],
  ads: ["Ads", "Manage your advertising preferences."],
  billing: ["Billing", "Manage your billing settings."],
  cart: ["Cart", "View your cart."],
}