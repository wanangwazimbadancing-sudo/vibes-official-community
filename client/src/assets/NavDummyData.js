import {UserCircle, Home, Search, MessageCircleTextIcon, PlusSquareIcon } from "lucide-react"



export const navigationItems = [
  { label: "new", icon: PlusSquareIcon, to: "/upload" },
  { label: "Search", icon: Search, },
  { label: "chat", icon: MessageCircleTextIcon, to: "/message" },
]



export const mobileNavigationItems = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Search", icon: Search, },
  { label: "New", icon: PlusSquareIcon, to: "/upload" },
  { label: "chat", icon: MessageCircleTextIcon, to: "/message" },
  { label: "Profile", icon: UserCircle, to: "/profile" },
]


