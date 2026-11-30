import { useState } from "react";
import { Link } from "react-router-dom";
import videoClipImage from "../../assets/Photos/VideoClip.png";

const HeroSection = () => {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <>



                        <header className='flex flex-col items-center justify-center relative'>

 <nav className="fixed inset-x-0 top-0 z-50 flex w-full flex-col items-center bg-white/95 backdrop-blur-md dark:bg-[#09090b]/95">
                    <div className="flex items-center justify-between border-b border-[#e5e7eb] p-4 md:px-24 lg:px-32 xl:px-40 md:py-4 w-full dark:border-[#27272a]">
        <Link to="/" className="logo text-lg" aria-label="OnTrib home">
          OnTrib
        </Link>
                        <div id="menu" className={`${mobileOpen ? 'max-md:w-full' : 'max-md:w-0'} max-md:fixed max-md:top-0 max-md:z-50 max-md:left-0 max-md:transition-all max-md:duration-300 max-md:overflow-hidden max-md:h-screen max-md:bg-white/25 max-md:backdrop-blur max-md:flex-col max-md:justify-center flex items-center gap-7 text-sm`}>
                            <a href="#" onClick={() => setMobileOpen(false)} className="text-[#18181b] hover:text-[#52525b] dark:text-[#e4e4e7] dark:hover:text-[#a1a1aa]">Home</a>
                            <a href="#About" onClick={() => setMobileOpen(false)} className="text-[#18181b] hover:text-[#52525b] dark:text-[#e4e4e7] dark:hover:text-[#a1a1aa]">About</a>
                            <a href="#FAQ" onClick={() => setMobileOpen(false)} className="text-[#18181b] hover:text-[#52525b] dark:text-[#e4e4e7] dark:hover:text-[#a1a1aa]">FAQ</a>
                            <a href="#Testimonial" onClick={() => setMobileOpen(false)} className="text-[#18181b] hover:text-[#52525b] dark:text-[#e4e4e7] dark:hover:text-[#a1a1aa]">Testimonial</a>
                            <a href="#Contact" onClick={() => setMobileOpen(false)} className="text-[#18181b] hover:text-[#52525b] dark:text-[#e4e4e7] dark:hover:text-[#a1a1aa]">contact</a>

                            <button id="close-menu" onClick={() => setMobileOpen(false)} className="md:hidden rounded-md bg-[#18181b] p-2 text-white transition hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#18181b] dark:hover:bg-[#e4e4e7] aspect-square font-medium">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
                                </svg>
                            </button>
                        </div>
                        <Link to="/join" className="hidden md:flex items-center gap-2 rounded-sm bg-[#18181b] px-6 py-2.5 text-sm text-[#ffffff] transition hover:bg-[#27272a] cursor-pointer group dark:bg-[#f4f4f5] dark:text-[#18181b] dark:hover:bg-[#e4e4e7]">
                            Get Started
                        </Link>
                        <button id="open-menu" onClick={() => setMobileOpen(true)} className="md:hidden rounded-md bg-[#18181b] p-2 text-white transition hover:bg-[#27272a] dark:bg-[#f4f4f5] dark:text-[#18181b] dark:hover:bg-[#e4e4e7] aspect-square font-medium">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M4 12h16" /><path d="M4 18h16" /><path d="M4 6h16" />
                            </svg>
                        </button>
                    </div>
                </nav>

                <div className="mt-30 flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#e5e7eb] py-1.5 pl-2.5 pr-4 dark:border-[#52525b]">
                    <div className="relative flex size-3.5 items-center justify-center">
                        <span className="absolute inline-flex h-full w-full rounded-full bg-zinc-300 opacity-75 animate-ping duration-300"></span>
                        <span className="relative inline-flex size-2 rounded-full bg-zinc-600"></span>
                    </div>
                    <p className="text-sm text-[#52525b] dark:text-[#a1a1aa]">A social marketplace for creators</p>
                </div>

                <h1 className="mt-5 max-w-[640px] px-4 text-center text-4xl font-medium text-[#18181b] dark:text-[#f4f4f5] md:text-[40px]">
                    Grow your audience with OnTrib
                </h1>
                <p className="mt-3 max-w-[460px] px-4 text-center text-sm text-[#52525b] dark:text-[#a1a1aa] md:text-base">
                    Stream across your favorite platforms, connect with your community, and turn your content into new opportunities.
                </p>

                <div className='flex gap-4 mt-8'>
                    <Link to="/join" className="cursor-pointer rounded-sm bg-[#18181b] px-6 py-2.5 text-sm text-white transition hover:bg-[#27272a] group dark:bg-[#f4f4f5] dark:text-[#18181b] dark:hover:bg-[#e4e4e7]">
                         <div className="relative overflow-hidden">
                            <span className="block transition-transform duration-200 group-hover:-translate-y-full">
                                Join OnTrib
                            </span>
                            <span className="absolute top-0 left-0 block transition-transform duration-200 group-hover:translate-y-0 translate-y-full">
                                Join OnTrib
                            </span>
                        </div>
                    </Link>
                    <a href="#About" className="cursor-pointer rounded-sm border border-[#d4d4d8] px-6 py-2.5 text-sm text-[#18181b] transition duration-300 hover:scale-105 active:scale-100 dark:border-[#52525b] dark:text-[#f4f4f5]">
                        Explore features
                    </a>
                </div>

                <div className="w-full px-4 md:px-24 lg:px-32 xl:px-40 mt-13">
                    <div className="px-4">
                        <img className="mx-auto max-h-64 w-full max-w-[1100px] rounded-xl border border-[#d4d4d8] bg-white object-contain object-center md:max-h-96 dark:border-[#52525b]" src={videoClipImage} alt="Illustration of video clipping and creator monetization" />
                    </div>
                </div>
            </header>
        </>
    )
}

export default HeroSection