import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionProvider } from './components/motion';
import { LpbStoreProvider } from './store/LpbStoreContext';
import { MainLayout } from './components/layout/MainLayout';
import { HomePage } from './pages/HomePage';
import { EShopPage } from './pages/EShopPage';
import { CustomCreationsPage } from './pages/CustomCreationsPage';
import { NotreMaisonPage } from './pages/NotreMaisonPage';
import { BoutiqueContactPage } from './pages/BoutiqueContactPage';
import { FaqPage } from './pages/FaqPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderConfirmedPage } from './pages/OrderConfirmedPage';
import { AdminDemoPage } from './pages/AdminDemoPage';
import { LegalPage } from './pages/LegalPage';

export default function App() {
  return (
    <MotionProvider>
      <LpbStoreProvider>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/e-shop" element={<EShopPage />} />
              <Route path="/creations-sur-mesure" element={<CustomCreationsPage />} />
              <Route path="/notre-maison" element={<NotreMaisonPage />} />
              <Route path="/boutique-contact" element={<BoutiqueContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/panier" element={<CartPage />} />
              <Route path="/commander" element={<CheckoutPage />} />
              <Route path="/commande/confirmee" element={<OrderConfirmedPage />} />
              <Route path="/admin" element={<AdminDemoPage />} />
              <Route path="/mentions-legales" element={<LegalPage variant="mentions" />} />
              <Route path="/cgv" element={<LegalPage variant="cgv" />} />
              <Route path="/confidentialite" element={<LegalPage variant="confidentialite" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </LpbStoreProvider>
    </MotionProvider>
  );
}
