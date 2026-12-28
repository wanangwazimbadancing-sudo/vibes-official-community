import {useState,useEffect} from "react"

const FailureAlert = ({ message }) => (
  <FailureAlertContent key={message} message={message} />
)


const FailureAlertContent = ({ message }) => {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setVisible(false), 5000)
    return () => window.clearTimeout(timeoutId)
  }, [])

  if (!visible) return null

  return (
        <div className="fixed top-4 right-4 z-[111111] flex h-10 w-full max-w-80 items-center justify-start overflow-hidden bg-red-600/10 text-red-600 shadow">
            <div className="h-full w-1.5 bg-red-600"></div>
            <div className="flex items-center">
                😔
                <p className="text-sm ml-2">{message}</p>
            </div>
            <div
              aria-hidden="true"
              className="success-alert-progress absolute bottom-0 left-0 h-0.5 w-full bg-red-600"
            />
        </div>
  )
}

export default FailureAlert
