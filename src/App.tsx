/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckoutModal } from './components/CheckoutModal';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ComicDetailsPage } from './pages/ComicDetailsPage';
import { ComicReaderPage } from './pages/ComicReaderPage';
import { CreatorProfilePage } from './pages/CreatorProfilePage';
import { CreatorStudioPage } from './pages/CreatorStudioPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { LoginPage } from './pages/LoginPage';
import { MarketplacePage } from './pages/MarketplacePage';
import { MembershipPage } from './pages/MembershipPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { PurchasesPage } from './pages/PurchasesPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';

function AppRouter() {
  const { route } = useApp();

  const renderPage = () => {
    if (route === '/' || route === '') return <HomePage />;
    if (route === '/explore') return <ExplorePage />;
    if (route.startsWith('/comic/')) {
      const id = route.slice('/comic/'.length);
      return <ComicDetailsPage comicId={id} />;
    }
    if (route.startsWith('/reader/')) {
      const id = route.slice('/reader/'.length);
      return <ComicReaderPage comicId={id} />;
    }
    if (route === '/login') return <LoginPage />;
    if (route === '/register') return <RegisterPage />;
    if (route === '/profile') return <ProfilePage />;
    if (route.startsWith('/creator/')) {
      const username = decodeURIComponent(route.slice('/creator/'.length));
      return <CreatorProfilePage username={username} />;
    }
    if (route === '/studio') return <CreatorStudioPage />;
    if (route === '/marketplace') return <MarketplacePage />;
    if (route === '/membership/vip') return <MembershipPage focusTier="VIP" />;
    if (route === '/membership/pro') return <MembershipPage focusTier="PRO" />;
    if (route === '/library') return <LibraryPage />;
    if (route === '/purchases') return <PurchasesPage />;
    if (route === '/notifications') return <NotificationsPage />;
    if (route === '/settings') return <SettingsPage />;
    if (route === '/admin') return <AdminDashboardPage />;
    return <HomePage />;
  };

  const isReaderRoute = route.startsWith('/reader/');

  return (
    <div className="flex min-h-screen flex-col bg-[#09090F] text-white">
      {!isReaderRoute && <Navbar />}
      <main className="flex-1">{renderPage()}</main>
      {!isReaderRoute && <Footer />}
      <CheckoutModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
