import { ShoppingBag, Radio,  UserCircle,ScissorsLineDashedIcon,Home, Store } from "lucide-react"



export const navigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "videoclip", icon: ScissorsLineDashedIcon, to: "/auth/clipping" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Stores", icon: Store, to: "/auth/store" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Store", icon: Store, to: "/auth/store" },
  { label: "videoclip", icon: ScissorsLineDashedIcon, to: "/auth/clipping" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Profile", icon: UserCircle, to: "/auth/profile" },
]


