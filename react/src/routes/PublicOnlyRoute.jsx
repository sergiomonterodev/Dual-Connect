import { Navigate, Outlet } from 'react-router-dom'

function PublicOnlyRoute({ isAllowed, redirectTo = '/dashboard' }) {
  if (!isAllowed) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}

export default PublicOnlyRoute
