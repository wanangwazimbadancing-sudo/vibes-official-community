import { ShoppingBag, Radio,  UserCircle,Home } from "lucide-react"



export const navigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Stores", icon: ShoppingBag, to: "/auth/store" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Store", icon: ShoppingBag, to: "/auth/store" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Profile", icon: UserCircle, to: "/auth/profile" },
]


