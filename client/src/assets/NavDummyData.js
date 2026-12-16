import { Radio, UserCircle, Home, Search, GalleryVerticalEndIcon } from "lucide-react"



export const navigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: GalleryVerticalEndIcon, to: "/auth/store" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/auth" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: GalleryVerticalEndIcon, to: "/auth/store" },
  { label: "Stream", icon: Radio, to: "/auth/stream" },
  { label: "Profile", icon: UserCircle, to: "/auth/profile" },
]


