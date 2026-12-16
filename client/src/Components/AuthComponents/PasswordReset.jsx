import { Link, useNavigate } from "react-router-dom"
import Logo from "../NavBars/Logo"
import { useState } from "react";


const PasswordReset = () => {

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedEmail = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    navigate("/verify");
  };

  return (
<div className="w-[100vw] h-[100dvh] grid place-items-center">
<Logo />
        <form onSubmit={handleSubmit} className="text-zinc-300 max-w-96 mx-4 md:p-6 p-4 text-left text-sm">
            <h2 className="text-2xl font-semibold mb-6 text-center text-zinc-100">Password Reset</h2>
            <label htmlFor="email">Email</label>
            <input id="email" required value={email} onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }} className={`w-full border mt-1  text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-500 outline-none rounded py-2.5 px-4 ${error ? "border-red-500 bg-red-900/20" : "border-zinc-700 bg-zinc-900"}`} type="email" placeholder="Enter your email" aria-invalid={Boolean(error)} />
            {error && <p className="mt-2 text-red-400" role="alert">{error}</p>}
            <button type="submit" className="w-full my-3 bg-[#000] text-[#fff] dark:bg-[#fff] dark:text-[#000] py-2 px-5 rounded font-medium">Send Email</button>
            <p className="text-center mt-4">Don’t have an account? <Link to="/join" className="text-[#000]/60 dark:text-[#c1c1c1]/60">Signup Now</Link></p>
        </form>

</div>
  )
}

export default PasswordReset
