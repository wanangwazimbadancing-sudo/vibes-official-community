import { Radio, UserCircle, Home, Search, GalleryVerticalEndIcon, MessageCircle, Plus } from "lucide-react"



export const navigationItems = [
  { label: "new", icon: Plus, to: "/new" },
  { label: "Search", icon: Search, },
  { label: "Store", icon: GalleryVerticalEndIcon, to: "/store" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Search", icon: Search, },
  { label: "New", icon: Plus, to: "/new" },
  { label: "Store", icon: MessageCircle, to: "/store" },
  { label: "Profile", icon: UserCircle, to: "/profile" },
]


