import { Outlet } from 'react-router-dom'
import Header from 'components/organisms/Header'
import './style.scss'

const SharedLayout = () => {
  return (
    <div className="shared-layout">
      <Header />
      <main className="shared-layout__main">
        <Outlet />
      </main>
    </div>
  )
}

export default SharedLayout
