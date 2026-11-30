import { ShoppingBag, Radio,  UserCircle,ScissorsLineDashedIcon,Home } from "lucide-react"



export const navigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "videoclip", icon: ScissorsLineDashedIcon, to: "/auth/clipping" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Store", icon: ShoppingBag, to: "/auth/store" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Store", icon: ShoppingBag, to: "/auth/store" },
  { label: "videoclip", icon: ScissorsLineDashedIcon, to: "/auth/clipping" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Profile", icon: UserCircle, to: "/auth/profile" },
]


