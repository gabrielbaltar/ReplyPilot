import React from "react";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./pages/DashboardPage";
import { InboxPage } from "./pages/InboxPage";
import { AutomationsPage } from "./pages/AutomationsPage";
import { BrandVoicePage } from "./pages/BrandVoicePage";
import { ChannelsPage } from "./pages/ChannelsPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { BillingPage } from "./pages/BillingPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { SignupPage } from "./pages/SignupPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminOrganizationsPage } from "./pages/admin/AdminOrganizationsPage";
import { AdminFeatureFlagsPage } from "./pages/admin/AdminFeatureFlagsPage";
import { AdminAIProvidersPage } from "./pages/admin/AdminAIProvidersPage";
import { AdminBillingPage } from "./pages/admin/AdminBillingPage";
import { AdminLogsPage } from "./pages/admin/AdminLogsPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";
import { AuthGuard } from "./components/AuthGuard";

export const routes = [
  { path: "/site", element: <LandingPage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/signup", element: <SignupPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/onboarding", element: <OnboardingPage /> },
  {
    path: "/admin",
    element: (
      <AuthGuard>
        <AdminLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: "organizations", element: <AdminOrganizationsPage /> },
      { path: "features", element: <AdminFeatureFlagsPage /> },
      { path: "ai-providers", element: <AdminAIProvidersPage /> },
      { path: "billing", element: <AdminBillingPage /> },
      { path: "logs", element: <AdminLogsPage /> },
      { path: "settings", element: <AdminSettingsPage /> },
    ],
  },
  {
    path: "/",
    element: (
      <AuthGuard>
        <Layout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "inbox", element: <InboxPage /> },
      { path: "automations", element: <AutomationsPage /> },
      { path: "brand-voice", element: <BrandVoicePage /> },
      { path: "channels", element: <ChannelsPage /> },
      { path: "analytics", element: <AnalyticsPage /> },
      { path: "billing", element: <BillingPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "audit-logs", element: <AuditLogsPage /> },
    ],
  },
];
