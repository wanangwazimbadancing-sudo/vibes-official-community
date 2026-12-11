import img1 from "./Photos/Home.jpg";
import img2 from "./Photos/Desktop.jpg";
import img3 from "./Photos/Winner.jpg"
import img4 from "./Photos/iPhone.jpg"
import img5 from "./Photos/iPhones.jpg"

export const storeData = [
  {
    id: 1,
    name: "Store 1",
    img:img1,
    description: "Description for Store 1",
    location: "Location 1"
  },
  {
    id: 2,
    name: "Store 2",
    img:img2,
    description: "Description for Store 2",
    location: "Location 2"
  },
  {
    id: 3,
    name: "Store 3",
    img:img3,
    description: "Description for Store 3",
    location: "Location 3"
  },
    {

    id: 4,
    name: "Store 4",
    img:img4,
    description: "Description for Store 4",
    location: "Location 4"
  },
  {
    id: 5,
    name: "Store 5",
    img:img5,
    description: "Description for Store 5",
    location: "Location 5"
  }
];

export const maximumCatalogPrice = 500

export const priceRanges = [
  { value: "all", label: "Any price", min: 0, max: maximumCatalogPrice },
  { value: "under-50", label: "Under $50", min: 0, max: 49 },
  { value: "50-99", label: "$50 - $99", min: 50, max: 99 },
  { value: "100-249", label: "$100 - $249", min: 100, max: 249 },
  { value: "250-plus", label: "$250+", min: 250, max: maximumCatalogPrice },
  { value: "custom", label: "Custom range", min: 0, max: maximumCatalogPrice },
]