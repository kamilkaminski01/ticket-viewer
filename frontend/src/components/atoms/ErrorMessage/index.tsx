import type { ErrorMessageProps } from './interface'
import './style.scss'

const ErrorMessage = ({ message }: ErrorMessageProps) => {
  return (
    <div className="error-message" role="alert">
      {message}
    </div>
  )
}

export default ErrorMessage
