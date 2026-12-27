import aboutImage from "./About.jpg"
import desktopImage from "./Photos/Desktop.jpg"
import homeImage from "./Photos/Home.jpg"
import iPhoneImage from "./Photos/iPhone.jpg"
import iPhonesImage from "./Photos/iPhones.jpg"
import winnerImage from "./Photos/Winner.jpg"

export const productItems = [
  {
    id: 1,
    title: "Nocturna Dollar",
    image: homeImage,
    price: 549.99,
    currency: "TL",
    category: "Hoodie",
    format: "Physical product",
    seller: "Nocturna Studio",
    description: "Nocturna Basic hoodie combines comfort with a clean, simple, and stylish design.",
    sizes: ["S", "M", "L", "XL"],
    measurements: [
      { size: "XL", chest: 64, length: 76 },
      { size: "L", chest: 62, length: 74 },
      { size: "M", chest: 60, length: 72 },
      { size: "S", chest: 58, length: 70 },
    ],
  },
  {
    id: 2,
    title: "Workspace setup",
    image: desktopImage,
    price: 450,
    category: "Technology",
    format: "Digital download",
    seller: "Vibes Creator",
    description: "A detailed look at a thoughtfully arranged workspace for your setup and productivity inspiration.",
  },
  {
    id: 3,
    title: "Motivation",
    image: winnerImage,
    price: 25,
    category: "Lifestyle",
    format: "Digital download",
    seller: "Vibes Creator",
    description: "An uplifting visual made to add an encouraging touch to your collection.",
  },
  {
    id: 4,
    title: "Anime artwork",
    image: iPhoneImage,
    price: 35,
    category: "Art and design",
    format: "Digital download",
    seller: "Vibes Creator",
    description: "A distinctive piece of visual art for fans and collectors.",
  },
  {
    id: 5,
    title: "Tech collection",
    image: iPhonesImage,
    price: 120,
    category: "Technology",
    format: "Digital download",
    seller: "Vibes Creator",
    description: "A polished collection of technology imagery for your personal library.",
  },
  {
    id: 6,
    title: "City view",
    image: aboutImage,
    price: 75,
    category: "Photography",
    format: "Digital download",
    seller: "Vibes Creator",
    description: "A cityscape image capturing the atmosphere and detail of urban life.",
  },
]

export const formatProductPrice = (item) => (
  item.currency === "TL"
    ? `${item.price.toFixed(2)} TL`
    : `$${item.price.toFixed(2)}`
)
