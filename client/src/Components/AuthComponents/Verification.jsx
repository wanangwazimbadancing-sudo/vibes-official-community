import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import Logo from "../NavBars/Logo"

const Verification = () => {
  const [code, setCode] = useState(Array(6).fill(""))
  const inputs = useRef([])

  const updateDigit = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1)

    setCode((current) => {
      const next = [...current]
      next[index] = digit
      return next
    })

    if (digit && index < inputs.current.length - 1) {
      inputs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (event, index) => {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (event) => {
    event.preventDefault()
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)

    if (!digits) return

    setCode((current) => {
      const next = [...current]
      digits.split("").forEach((digit, index) => {
        next[index] = digit
      })
      return next
    })

    inputs.current[Math.min(digits.length, 6) - 1]?.focus()
  }

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (

<>
      <Logo />



    <div className="grid place-items-center w-[100vw] h-[100dvh]">


<div>

          
      <form
        className="h-[fit-content] text-zinc-300 max-w-96 mx-4 md:py-10 md:px-6 px-4 py-8 text-left text-sm"
        onSubmit={handleSubmit}
      >
        <fieldset>
            <h1 className="text-2xl font-semibold mb-6 text-center text-zinc-100">Email Verify OTP</h1>
          <legend className="sr-only text-[#1f1f1f]">Please enter the authentication code</legend>
          <div className="flex items-center justify-between mb-6 gap-2">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputs.current[index] = element
                }}
                className="otp-input w-10 h-10 border border-zinc-700 bg-zinc-900 text-zinc-100 outline-none rounded text-center text-lg focus:border-[#000]/60 dark:focus:border-[#c1c1c1]/60 transition duration-300"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                aria-label={`Digit ${index + 1}`}
                required
                onChange={(event) => updateDigit(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                onPaste={handlePaste}
              />
            ))}
          </div>
 {code.every(Boolean) ?( <Link to="/auth" type="submit" className="w-[100px] px-30 my-3 bg-[#000] text-[#fff] dark:bg-[#fff] dark:text-[#000] py-2 px-5 rounded  font-medium disabled:cursor-not-allowed disabled:opacity-50" >Verify</Link>):(<p title="resend" className="cursor-pointer text-[#000]/60 dark:text-[#c1c1c1]/60">resend</p>)}
        </fieldset>
      </form>
</div>



    </div>

</>
  )
}

export default Verification
