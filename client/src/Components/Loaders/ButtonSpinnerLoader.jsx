const ButtonSpinnerLoader = () => {
  return (
    <button
      type="button"
      className="flex items-center justify-center gap-2 rounded-md bg-transparent px-4 py-2 text-sm font-semibold text-white  transition-colors w-[120px] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <div className="h-4 w-4 animate-spin rounded-full border-3 border-solid border-white border-t-transparent"></div>
    </button>
  )
}

export default ButtonSpinnerLoader
