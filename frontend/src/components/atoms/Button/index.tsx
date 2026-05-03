import classNames from 'classnames'
import type { ButtonProps } from './interface'
import './style.scss'

const Button = ({ variant = 'primary', className, children, ...rest }: ButtonProps) => {
  return (
    <button
      type="button"
      className={classNames('button', `button--${variant}`, className)}
      {...rest}>
      {children}
    </button>
  )
}

export default Button
