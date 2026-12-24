import { Link } from "react-router-dom"
import logo from "../../../public/logo.svg"
const Logo = () => {
  return (
<div className="w-full flex fixed top-2 left-2"> 
  <Link to="/docs" className="logo text-lg" aria-label="Vibes home">
<img src={logo} alt="logo" className="w-10 h-10 rounded-full" />
</Link>
</div>
  )
}

export default Logo
