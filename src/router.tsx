import { HomePage } from './features/home/HomePage.tsx'
import { createRootRoute, createRoute, createRouter, Outlet } from '@tanstack/react-router'
import { OverduePage } from './features/overdue/OverduePage.tsx'
import { SettingsPage } from './features/settings/SettingsPage.tsx'
import { BankCallbackPage } from './features/bank/BankCallbackPage.tsx'
import { MonthlyReviewPage } from './features/month/MonthlyReviewPage.tsx'

const rootRoute = createRootRoute({ component: () => <Outlet /> })

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: HomePage })
const overdueRoute = createRoute({ getParentRoute: () => rootRoute, path: '/overdue', component: OverduePage })
const settingsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/settings', component: SettingsPage })
const bankCallbackRoute = createRoute({ getParentRoute: () => rootRoute, path: '/bank/callback', component: BankCallbackPage })
const monthRoute = createRoute({ getParentRoute: () => rootRoute, path: '/month', component: MonthlyReviewPage })

const routeTree = rootRoute.addChildren([homeRoute, overdueRoute, settingsRoute, bankCallbackRoute, monthRoute])

export const router = createRouter({ routeTree, defaultPreload: 'intent' })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
