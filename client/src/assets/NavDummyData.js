import { Radio, UserCircle, Home, Search, GalleryVerticalEndIcon } from "lucide-react"



export const navigationItems = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: GalleryVerticalEndIcon, to: "/store" },
  { label: "Stream", icon: Radio, to: "/stream" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: GalleryVerticalEndIcon, to: "/store" },
  { label: "Stream", icon: Radio, to: "/stream" },
  { label: "Profile", icon: UserCircle, to: "/profile" },
]


