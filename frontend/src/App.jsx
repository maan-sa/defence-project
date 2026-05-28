import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RoleGuard } from './components/RoleGuard';

// Pages
import { Splash } from './pages/Splash';
import { AuthPage } from './pages/AuthPage';
import { SoldierDashboard } from './pages/SoldierDashboard';
import { CommanderDashboard } from './pages/CommanderDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SecurityLogs } from './pages/commander/SecurityLogs';
import { MessageAudit } from './pages/commander/MessageAudit';
import { SecurityAlerts } from './pages/commander/SecurityAlerts';
import { UserActivity } from './pages/commander/UserActivity';
import { SystemStatus } from './pages/admin/SystemStatus';
import { SecurityReset } from './pages/admin/SecurityReset';
import { KeyRotation } from './pages/admin/KeyRotation';
import { DatabaseHealth } from './pages/admin/DatabaseHealth';
import { MessageDetails } from './pages/MessageDetails';
import { Messaging } from './pages/Messaging';
import { Settings } from './pages/Settings';
import AdminDeviceManagement from './pages/AdminDeviceManagement';
import TacticalMonitor from './pages/TacticalMonitor';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public Routes */}
          <Route index element={<Splash />} />
          <Route path="login" element={<AuthPage />} />
          <Route path="signup" element={<AuthPage />} />

          {/* Protected Routes */}
          <Route path="dashboard/soldier" element={
            <RoleGuard allowedRoles={['SOLDIER']}>
              <SoldierDashboard />
            </RoleGuard>
          }>
            <Route index element={<Navigate to="messages" replace />} />
            <Route path="messages" element={<Messaging />} />
            <Route path="devices" element={<AdminDeviceManagement />} />
          </Route>
          
          <Route path="dashboard/commander" element={
            <RoleGuard allowedRoles={['COMMANDER']}>
              <CommanderDashboard />
            </RoleGuard>
          }>
            <Route index element={<Navigate to="messages" replace />} />
            <Route path="messages" element={<Messaging />} />
            <Route path="logs" element={<SecurityLogs />} />
            <Route path="audit" element={<MessageAudit />} />
            <Route path="alerts" element={<SecurityAlerts />} />
            <Route path="activity" element={<UserActivity />} />
            <Route path="devices" element={<AdminDeviceManagement />} />
            <Route path="tactical" element={<TacticalMonitor />} />
          </Route>
          
          <Route path="dashboard/admin" element={
            <RoleGuard allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </RoleGuard>
          }>
             <Route index element={<Navigate to="status" replace />} />
             <Route path="status" element={<SystemStatus />} />
             <Route path="messages" element={<Messaging />} />
             <Route path="reset" element={<SecurityReset />} />
             <Route path="keys" element={<KeyRotation />} />
             <Route path="health" element={<DatabaseHealth />} />
             <Route path="devices" element={<AdminDeviceManagement />} />
             <Route path="tactical" element={<TacticalMonitor />} />
          </Route>

          {/* Shared Protected Route */}
          <Route path="dashboard/message/:id" element={
            <RoleGuard allowedRoles={['COMMANDER', 'ADMIN', 'SOLDIER']}>
              <MessageDetails />
            </RoleGuard>
          } />
          
          <Route path="settings" element={
            <RoleGuard allowedRoles={['COMMANDER', 'ADMIN', 'SOLDIER']}>
              <Settings />
            </RoleGuard>
          } />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
