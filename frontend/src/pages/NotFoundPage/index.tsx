import { Link } from 'react-router-dom'
import { PATHS } from 'utils/consts'
import './style.scss'

const NotFoundPage = () => {
  return (
    <div className="not-found">
      <h1 className="not-found__title">404</h1>
      <p className="not-found__text">The page you are looking for does not exist.</p>
      <Link to={PATHS.home} className="not-found__link">
        Go back to tickets
      </Link>
    </div>
  )
}

export default NotFoundPage
