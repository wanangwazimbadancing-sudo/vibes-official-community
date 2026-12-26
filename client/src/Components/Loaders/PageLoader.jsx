
const PageLoader = () => {
  return (
    <div className="z-[1111] flex min-h-screen w-full items-center justify-center bg-zinc-950">
      <div
        role="status"
        aria-label="Loading"
        className="size-9 animate-spin rounded-full border-2 border-zinc-200"
        style={{ borderTopColor: "#000000" }}
      />
    </div>
  );
}

export default PageLoader;
