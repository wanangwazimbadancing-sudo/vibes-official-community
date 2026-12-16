import studioVideo from '../../assets/Lives/Clothes.mp4'

const AuthVideoPanel = () => (
  <aside className="relative hidden min-h-[calc(100vh-3rem)] overflow-hidden rounded-3xl lg:block">
    <video
      src={studioVideo}
      autoPlay
      muted
      loop
      playsInline
      controls={false}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full object-cover"
    />
  </aside>
)

export default AuthVideoPanel
