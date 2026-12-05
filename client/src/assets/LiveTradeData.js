import { productItems } from './ProductDummyData'
import { storeData } from './StoreDummyData'

const productIdsByLive = [
  [1, 2],
  [3, 4],
  [2, 6],
  [1, 5],
  [3, 6],
  [4, 5],
  [1, 4],
  [2, 3],
]

const liveTradeHosts = [
  { host: 'Alex Morgan', viewers: 248 },
  { host: 'Jamie Lee', viewers: 132 },
  { host: 'Taylor Kim', viewers: 876 },
  { host: 'Jordan Blake', viewers: 94 },
  { host: 'Morgan Reed', viewers: 521 },
  { host: 'Casey Rivera', viewers: 307 },
  { host: 'Riley Chen', viewers: 116 },
  { host: 'Avery Brooks', viewers: 403 },
]

export const liveTrades = liveTradeHosts.map((trade, index) => {
  const productIds = productIdsByLive[index]
  const products = productItems.filter((product) => productIds.includes(product.id))

  return {
    id: index + 1,
    ...trade,
    image: storeData[index % storeData.length].img,
    productIds,
    featuredProductId: products[0]?.id,
  }
})
