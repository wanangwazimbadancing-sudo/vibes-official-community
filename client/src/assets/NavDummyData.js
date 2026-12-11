import { Radio, UserCircle, Home, ShoppingBag, Search } from "lucide-react"



export const navigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: ShoppingBag, to: "/auth/store" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: ShoppingBag, to: "/auth/store" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Profile", icon: UserCircle, to: "/auth/profile" },
]


