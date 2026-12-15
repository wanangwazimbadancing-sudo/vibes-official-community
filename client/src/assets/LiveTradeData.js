import clothesVideo from './Lives/Clothes.mp4'
import gameVideo from './Lives/Game.mp4'
import studioVideo from './Lives/Studio.mp4'
import { productItems } from './ProductDummyData'

const liveVideos = [clothesVideo, gameVideo, studioVideo]

const liveTradeHosts = [
  { host: 'Wanangwa zimba', viewers: 248, language: 'English' },
  { host: 'Wanangwa omega zimba', viewers: 132, language: 'English' },
  { host: 'Happy zimba', viewers: 876, language: 'English' },
  { host: 'J cole', viewers: 94, language: 'English' },
  { host: 'Morgan Reed', viewers: 521, language: 'English' },
  { host: 'Casey Rivera', viewers: 307, language: 'English' },
  { host: 'Riley Chen', viewers: 116, language: 'English' },
  { host: 'Avery Brooks', viewers: 403, language: 'English' },
]

export const liveTrades = liveTradeHosts.map((trade, index) => {
  return {
    id: index + 1,
    ...trade,
    video: liveVideos[index % liveVideos.length],
    activeProduct: productItems[index % productItems.length],
  }
})

export const initialMessages = [
  { id: 1, author: 'wanangwa', text: 'Love this! 😍', },
  { id: 2, author: 'omega', text: 'Is it oversized?',},
  { id: 3, author: 'zimba', text: 'Those details are beautiful!', },
]