import './App.scss'
import { Route, Routes } from 'react-router-dom'
import { PATHS } from 'utils/consts'
import SharedLayout from 'components/templates/SharedLayout'
import TicketsPage from 'pages/TicketsPage'
import TicketDetailPage from 'pages/TicketDetailPage'
import NotFoundPage from 'pages/NotFoundPage'

const App = () => {
  return (
    <div className="app">
      <Routes>
        <Route element={<SharedLayout />}>
          <Route path={PATHS.home} element={<TicketsPage />} />
          <Route path={PATHS.ticketDetail} element={<TicketDetailPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
