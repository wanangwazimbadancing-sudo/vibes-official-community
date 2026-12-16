import { Link } from "react-router-dom"

const Logo = () => {
  return (
<div className="w-full flex fixed top-2 left-2"> <Link to="/docs" className="logo text-lg" aria-label="OnTrib home">OnTrib</Link></div>
  )
}

export default Logo
