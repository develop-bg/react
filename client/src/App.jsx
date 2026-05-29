import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Loader from './components/Loader.jsx';
import Seo from './components/Seo.jsx';
import SnippetInjector from './components/SnippetInjector.jsx';

import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import Blog from './pages/Blog.jsx';
import CmsPage from './pages/CmsPage.jsx';
import NotFound from './pages/NotFound.jsx';
import Login from './pages/account/Login.jsx';
import Register from './pages/account/Register.jsx';
import Account from './pages/account/Account.jsx';

// Admin is loaded only when needed → storefront stays lean.
const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Seo />
      <SnippetInjector />
      <Suspense fallback={<Loader />}>
        <Routes>
          {/* Admin (no storefront chrome) */}
          <Route path="/admin/*" element={<AdminApp />} />

          {/* Storefront */}
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/magazin" element={<Shop />} />
            <Route path="/kategoriya/blog" element={<Blog />} />
            <Route path="/kategoriya/:slug" element={<Shop />} />
            <Route path="/produkt/:slug" element={<Product />} />
            <Route path="/kolichka" element={<Cart />} />
            <Route path="/porachka" element={<Checkout />} />
            <Route path="/uspeshna-porachka/:number" element={<OrderSuccess />} />
            <Route path="/stranica/:slug" element={<CmsPage />} />
            <Route path="/vhod" element={<Login />} />
            <Route path="/registraciya" element={<Register />} />
            <Route path="/akaunt" element={<Account />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
