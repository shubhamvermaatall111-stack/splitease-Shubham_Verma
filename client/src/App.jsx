import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import CreateParty from './pages/CreateParty.jsx';
import PartyDetails from './pages/PartyDetails.jsx';
import Participants from './pages/Participants.jsx';
import Expenses from './pages/Expenses.jsx';
import Settlements from './pages/Settlements.jsx';
import PartyAnalytics from './pages/PartyAnalytics.jsx';
import Groups from './pages/Groups.jsx';
import GroupExpenses from './pages/GroupExpenses.jsx';
import Analytics from './pages/Analytics.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />

      {/* Authenticated app */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="profile" element={<Profile />} />
        <Route path="parties/new" element={<CreateParty />} />
        <Route path="parties/:partyId" element={<PartyDetails />} />
        <Route path="parties/:partyId/participants" element={<Participants />} />
        <Route path="parties/:partyId/expenses" element={<Expenses />} />
        <Route path="parties/:partyId/settlements" element={<Settlements />} />
        <Route path="parties/:partyId/analytics" element={<PartyAnalytics />} />
        <Route path="groups" element={<Groups />} />
        <Route path="groups/:groupId/expenses" element={<GroupExpenses />} />
      </Route>

      <Route path="/dashboard" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
