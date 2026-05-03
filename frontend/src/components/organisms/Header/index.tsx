import { Link } from 'react-router-dom'
import { PATHS } from 'utils/consts'
import './style.scss'

const Header = () => {
  return (
    <header className="header">
      <div className="header__inner">
        <Link to={PATHS.home} className="header__brand">
          <span className="header__logo">TV</span>
          <span className="header__title">Ticket Viewer</span>
        </Link>
        <span className="header__tagline">Help desk with AI summaries</span>
      </div>
    </header>
  )
}

export default Header
