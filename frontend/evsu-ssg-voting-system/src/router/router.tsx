import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import LoginPage from "../features/auth/pages/LoginPage"
import RegisterPage from "../features/auth/pages/RegisterPage"
import ProtectedRoute from "./ProtectedRoute"
import AdminLayout from "../features/admin/shared/AdminLayout"
import ElectionsPage from "../features/admin/elections/pages/ElectionsPage"
import CandidatesPage from "../features/admin/candidates/pages/CandidatesPage"
import VotersMgmtPage from "../features/admin/voters_mgmt/pages/VotersPage"

import VoterLayout from "../features/voter/layout/VoterLayout"
import VotersPage from "../features/voter/pages/VoterDashboardPage"
import VoterVotingPage from "../features/voter/pages/VoterVotingPage"
import VoterConfirmProgramPage from "../features/voter/pages/VoterConfirmProgramPage"
import VoterEnrollFacePage from "../features/voter/face_scan/pages/VoterEnrollFacePage"
import FaceScanVotingRouteGuard from "../features/voter/face_scan/FaceScanVotingRouteGuard"
import AuditLogsPage from "../features/admin/audit/pages/AuditLogsPage"
import AdminDashboardPage from "../features/admin/dashboard/pages/AdminDashboardPage"
import AdminOtherSettingsPage from "../features/admin/settings/pages/AdminOtherSettingsPage"
import VoterOtherSettingsPage from "../features/voter/pages/VoterOtherSettingsPage"

// Admin pages
function Elections() { return <div> <ElectionsPage /> </div> }
function Voters() { return <div><VotersMgmtPage /></div> }
function Candidates() { return <div> <CandidatesPage /></div> }
function AuditLogs() { return <div><AuditLogsPage /></div> }

// Voter pages
function VoterDashboard() { return <div><VotersPage /></div> }
function VoterVoting() { return <div><VoterVotingPage /></div> }

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute roleRequired="admin">
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="elections" element={<Elections />} />
          <Route path="voters" element={<Voters />} />
          <Route path="candidates" element={<Candidates />} />
          <Route
            path="blockchain-logs"
            element={<Navigate to="/admin/general-logs?tab=blockchain" replace />}
          />
          <Route
            path="face-scan-logs"
            element={<Navigate to="/admin/general-logs?tab=face" replace />}
          />
          <Route
            path="audit-logs"
            element={<Navigate to="/admin/general-logs" replace />}
          />
          <Route path="general-logs" element={<AuditLogs />} />
          <Route path="other-settings" element={<AdminOtherSettingsPage />} />
        </Route>

        <Route
          path="/voter/confirm-program"
          element={
            <ProtectedRoute roleRequired="voter">
              <VoterConfirmProgramPage />
            </ProtectedRoute>
          }
        />

        {/* Voter routes */}
        <Route
          path="/voter/enroll-face"
          element={
            <ProtectedRoute roleRequired="voter" requireProgramConfirmed>
              <VoterEnrollFacePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/voter"
          element={
            <ProtectedRoute
              roleRequired="voter"
              requireProgramConfirmed
              requireFaceEnrolled
            >
              <VoterLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<VoterDashboard />} />
          <Route path="other-settings" element={<VoterOtherSettingsPage />} />
          <Route
            path="voting"
            element={
              <FaceScanVotingRouteGuard>
                <VoterVoting />
              </FaceScanVotingRouteGuard>
            }
          />
        </Route>

      </Routes>
    </BrowserRouter>
  )
}