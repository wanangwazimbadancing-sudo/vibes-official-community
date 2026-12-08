import { useNavigate } from 'react-router-dom'
import streamingImage from '../../assets/Photos/Streaming.png'
import { liveTrades } from '../../assets/LiveTradeData'

const MultiStreaming = () => {
  const navigate = useNavigate()

  const startStreaming = () => {
    navigate(`/auth/live/${liveTrades[0].id}`, { state: { isHost: true } })
  }

  return (
    <section className="flex h-[100dvh] flex-col items-center justify-center gap-6 px-6 pb-8 md:min-h-screen md:gap-8 md:pb-10">
      <img
        src={streamingImage}
        alt="Streaming headset"
        className="object-contain"
                height={200}
        width={200}
      />
      <button
        type="button"
        onClick={startStreaming}
        className="rounded-xl bg-[#acca00] mt-20 px-7 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-[#bddb00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#acca00]"
      >
        Start Streaming
      </button>
    </section>
  )
}

export default MultiStreaming
