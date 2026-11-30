import FAQ from "../Components/LandingPageComponents/FAQ"
import Herosection from "../Components/Pagecomponents/Herosection"
import Testimonial from "../Components/LandingPageComponents/Testimonial"
import CallToAction from "../Components/LandingPageComponents/CallToAction"
import About from "../Components/LandingPageComponents/About"
import Features from "../Components/LandingPageComponents/Features"
import Footer from "../Components/Pagecomponents/Footer"


const LandingPage = () => {



  return (
    <main className="mx-auto w-full max-w-[1170px] border-x border-[#d4d4d8] dark:border-[#27272a]">
      <Herosection />
      <About />
      <Testimonial />
      <FAQ />
      <Features />
      <CallToAction />
      <Footer />
    </main>
  )
}

export default LandingPage
