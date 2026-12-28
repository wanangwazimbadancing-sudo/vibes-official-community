const dots = [0, 140, 280]

const ButtonSpinnerLoader = () => {
  return (
    <button
      type="button"
      aria-label="Loading"
      aria-busy="true"
      disabled
      className="inline-flex  max-w-full items-center justify-center gap-[10px] rounded-[18px] bg-rose-500  text-[#c1c1c1] shadow-[0_0_24px_#ffffff24,inset_0_2px_0_#ffffff80]"
    >
      {dots.map((delay) => (
        <span
          key={delay}
          aria-hidden="true"
          className="size-2 rounded-full bg-current motion-safe:animate-[dot-wave_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </button>
  )
}

export default ButtonSpinnerLoader
