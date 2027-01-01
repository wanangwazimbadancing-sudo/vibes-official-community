import Login from "./Login"
import SignUp from "./SignUp"
import { useAuthModal } from "../../lib/AuthModalContext"

const AuthModalHost = () => {
  const { isOpen, mode } = useAuthModal()

  if (!isOpen) return null
  return mode === "signup" ? <SignUp /> : <Login />
}

export default AuthModalHost
