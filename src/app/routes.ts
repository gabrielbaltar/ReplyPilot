import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { DashboardPage } from "./components/pages/DashboardPage";
import { InboxPage } from "./components/pages/InboxPage";
import { AutomationsPage } from "./components/pages/AutomationsPage";
import { BrandVoicePage } from "./components/pages/BrandVoicePage";
import { ChannelsPage } from "./components/pages/ChannelsPage";
import { AnalyticsPage } from "./components/pages/AnalyticsPage";
import { BillingPage } from "./components/pages/BillingPage";
import { SettingsPage } from "./components/pages/SettingsPage";
import { AuditLogsPage } from "./components/pages/AuditLogsPage";
import { OnboardingPage } from "./components/pages/OnboardingPage";
import { LandingPage } from "./components/pages/LandingPage";
import { LoginPage } from "./components/pages/LoginPage";
import { SignupPage } from "./components/pages/SignupPage";
import { ForgotPasswordPage } from "./components/pages/ForgotPasswordPage";

// Auth wrapper
import { AuthGuard } from "./components/AuthGuard";
import { AdminGuard } from "./components/AdminGuard";

// Admin portal
import { AdminLayout } from "./components/admin/AdminLayout";
import { AdminDashboardPage } from "./components/admin/AdminDashboardPage";
import { AdminOrganizationsPage } from "./components/admin/AdminOrganizationsPage";
import { AdminFeatureFlagsPage } from "./components/admin/AdminFeatureFlagsPage";
import { AdminAIProvidersPage } from "./components/admin/AdminAIProvidersPage";
import { AdminBillingPage } from "./components/admin/AdminBillingPage";
import { AdminLogsPage } from "./components/admin/AdminLogsPage";
import { AdminSettingsPage } from "./components/admin/AdminSettingsPage";

export const router = createBrowserRouter([
  // Public routes
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/site",
    Component: LandingPage,
  },
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/signup",
    Component: SignupPage,
  },
  {
    path: "/forgot-password",
    Component: ForgotPasswordPage,
  },
  {
    path: "/onboarding",
    Component: AuthGuard,
    children: [
      {
        index: true,
        Component: OnboardingPage,
      },
    ],
  },

  // Protected: Admin portal
  {
    path: "/admin",
    Component: AdminGuard,
    children: [
      {
        Component: AdminLayout,
        children: [
          { index: true, Component: AdminDashboardPage },
          { path: "organizations", Component: AdminOrganizationsPage },
          { path: "features", Component: AdminFeatureFlagsPage },
          { path: "ai-providers", Component: AdminAIProvidersPage },
          { path: "billing", Component: AdminBillingPage },
          { path: "logs", Component: AdminLogsPage },
          { path: "settings", Component: AdminSettingsPage },
        ],
      },
    ],
  },

  // Protected: User dashboard
  {
    path: "/app",
    Component: AuthGuard,
    children: [
      {
        Component: Layout,
        children: [
          { index: true, Component: DashboardPage },
          { path: "inbox", Component: InboxPage },
          { path: "automations", Component: AutomationsPage },
          { path: "brand-voice", Component: BrandVoicePage },
          { path: "channels", Component: ChannelsPage },
          { path: "analytics", Component: AnalyticsPage },
          { path: "billing", Component: BillingPage },
          { path: "settings", Component: SettingsPage },
          { path: "audit-logs", Component: AuditLogsPage },
        ],
      },
    ],
  },
]);
