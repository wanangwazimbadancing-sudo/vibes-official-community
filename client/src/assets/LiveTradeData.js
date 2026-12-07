import { productItems } from './ProductDummyData'
import clothesVideo from './Lives/Clothes.mp4'
import gameVideo from './Lives/Game.mp4'
import studioVideo from './Lives/Studio.mp4'

const liveVideos = [clothesVideo, gameVideo, studioVideo]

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
    video: liveVideos[index % liveVideos.length],
    productIds,
    featuredProductId: products[0]?.id,
  }
})

export const initialMessages = [
  { id: 1, author: 'lexfinds', text: 'Love this! 😍', color: 'bg-violet-800' },
  { id: 2, author: 'mikecollects', text: 'Is it oversized?', color: 'bg-rose-500' },
  { id: 3, author: 'sarahh.lee', text: 'Those details are beautiful!', color: 'bg-amber-500' },
]