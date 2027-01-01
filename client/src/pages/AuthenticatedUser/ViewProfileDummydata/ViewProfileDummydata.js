import { ChartLineIcon, Gift, Megaphone, ShieldCheck, ShieldKeyhole, ShoppingCart, User, Wallet } from "lucide-react"
import EditProfile from "../../../Components/ProfileComponents/EditProfile"
import ProfileAds from "../../../Components/ProfileComponents/ProfileAds"
import ProfileAnalytics from "../../../Components/ProfileComponents/ProfileAnalytics"
import ProfileBilling from "../../../Components/ProfileComponents/ProfileBilling"
import ProfileCart from "../../../Components/ProfileComponents/ProfileCart"
import ProfileGifts from "../../../Components/ProfileComponents/ProfileGifts"
import ProfilePassword from "../../../Components/ProfileComponents/ProfilePassword"
import Security from "../Security"

export const tabRoutes = {
  profile: "/profile/edit",
  password: "/profile/account/password",
  security: "/profile/account/security",
  analytics: "/profile/account/analytics",
  gifts: "/profile/preference/gifts",
  ads: "/profile/preference/ads",
  billing: "/profile/preference/billing",
  cart: "/profile/preference/cart",
}

export const tabs = [
  [
    { id: "profile", label: "Edit Profile", icon: User },
    { id: "password", label: "Password", icon: ShieldKeyhole },
    { id: "security", label: "Security", icon: ShieldCheck },
  ],
  [
    { id: "analytics", label: "Analytics", icon: ChartLineIcon },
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
  security: Security,
  analytics: ProfileAnalytics,
  gifts: ProfileGifts,
  ads: ProfileAds,
  billing: ProfileBilling,
  cart: ProfileCart,
}

export const tabHeadings = {
  profile: ["Edit your Profile",],
  password: ["Password", "Choose a new password for your account."],
  security: ["Security", "Manage two-factor authentication and passkeys."],
  analytics: ["Analytics", "Review your account analytics."],
  gifts: ["Gifts", "Manage your gifts."],
  ads: ["Ads", "Manage your advertising preferences."],
  billing: ["Billing", "Manage your billing settings."],
  cart: ["Cart", "View your cart."],
}