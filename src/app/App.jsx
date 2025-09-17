import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from '@pages/Dashboard/DashboardPage';
import RegistryPage from '@pages/Registry/RegistryPage';
import PersonPage from '@pages/Person/PersonPage';
import CitiesPage from '@pages/Cities/CitiesPage';
import UsersPage from '@pages/Users/UsersPage';
import AnalyticsPage from '@pages/Analytics/AnalyticsPage';
import CRMPage from '@pages/CRM/CRMPage';
import InvoicePage from '@pages/Invoice/InvoicePage';
import BlogPage from '@pages/Blog/BlogPage';
import AppShell from '@components/layout/AppShell';
import CalendarPage from '@pages/Calendar/CalendarPage';
import ShopPage from '@pages/Shop/ShopPage';
import '@shared/styles/theme.css';
import MapPage from '@pages/Map/MapPage';


export default function App() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <div className="flex">
                <main className="flex-1 min-w-0">
                    <div className="mx-auto max-w-7xl w-full px-4 py-6">
                        <AppShell>
                            <Routes>
                                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                                <Route path="/dashboard" element={<DashboardPage />} />
                                <Route path="/registry" element={<RegistryPage />} />
                                <Route path="/person/:id" element={<PersonPage />} />
                                <Route path="/cities" element={<CitiesPage />} />
                                <Route path="/users" element={<UsersPage />} />
                                <Route path="/analytics" element={<AnalyticsPage/>} />
                                <Route path="/crm" element={<CRMPage/>} />
                                <Route path="/invoice" element={<InvoicePage/>} />
                                <Route path="/blog" element={<BlogPage/>} />
                                <Route path="/calendar" element={<CalendarPage/>} />
                                <Route path="/shop" element={<ShopPage/>} />
                                <Route path="/map" element={<MapPage/>} />
                                <Route path="*" element={<div>Не найдено</div>} />
                            </Routes>
                        </AppShell>
                    </div>
                </main>
            </div>
        </div>
    );
}
