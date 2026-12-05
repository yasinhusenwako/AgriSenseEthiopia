import { Navigate, createBrowserRouter } from "react-router";
import { AppShell } from "../components/AppShell";
import { AdminTablePage, CropsRoute, DataSourcesPage, PeoplePage } from "../pages/Admin";
import { LoginPage, RegisterPage } from "../pages/Auth";
import { BatchDetailsPage, BatchesPage, RegisterBatchPage } from "../pages/Batches";
import { Dashboard } from "../pages/Dashboard";
import { DecisionHistoryPage, SellingDecisionPage } from "../pages/Decisions";
import { Landing } from "../pages/Landing";
import { ForecastPage, MarketComparisonPage, MarketPage, OffersPage } from "../pages/Market";
import { ProfilePage } from "../pages/Profile";
import { ReportsPage } from "../pages/Reports";
import { RiskPage } from "../pages/Risk";
import { StoragePage } from "../pages/Storage";

export const router = createBrowserRouter(
  [
    { path: "/", Component: Landing },
    { path: "/login", Component: LoginPage },
    { path: "/register", Component: RegisterPage },
    {
      path: "/app",
      Component: AppShell,
      children: [
        { index: true, element: <Navigate to="dashboard" replace /> },
        { path: "dashboard", Component: Dashboard },
        { path: "batches", Component: BatchesPage },
        { path: "batches/:id", Component: BatchDetailsPage },
        { path: "register-batch", Component: RegisterBatchPage },
        { path: "storage", Component: StoragePage },
        { path: "risk", Component: RiskPage },
        { path: "market", Component: MarketPage },
        { path: "comparison", Component: MarketComparisonPage },
        { path: "forecast", Component: ForecastPage },
        { path: "offers", Component: OffersPage },
        { path: "decisions", Component: SellingDecisionPage },
        { path: "decision-history", Component: DecisionHistoryPage },
        { path: "users", element: <AdminTablePage type="users" /> },
        { path: "crops", Component: CropsRoute },
        { path: "markets", element: <AdminTablePage type="markets" /> },
        { path: "data-sources", Component: DataSourcesPage },
        { path: "data-quality", element: <DataSourcesPage quality /> },
        { path: "members", element: <PeoplePage type="members" /> },
        { path: "farmers", element: <PeoplePage type="farmers" /> },
        { path: "advisories", element: <PeoplePage type="advisories" /> },
        { path: "roles", element: <PeoplePage type="roles" /> },
        { path: "reports", Component: ReportsPage },
        { path: "profile", Component: ProfilePage },
        { path: "settings", element: <ProfilePage settings /> },
        { path: "*", element: <Navigate to="/app/dashboard" replace /> },
      ],
    },
    { path: "*", element: <Navigate to="/" replace /> },
  ],
  { basename: import.meta.env.BASE_URL },
);
