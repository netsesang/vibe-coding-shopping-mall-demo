import './App.css'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Register from './pages/Register'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import ProductRegister from './pages/admin/ProductRegister'
import ProductManagement from './pages/admin/ProductManagement'
import ProductDetail from './pages/ProductDetail'
import CartPage from './pages/CartPage'
import OrderPage from './pages/OrderPage'
import OrderSuccessPage from './pages/OrderSuccessPage'
import OrderFailurePage from './pages/OrderFailurePage'
import MyOrdersPage from './pages/MyOrdersPage'
import AdminUserPage from './pages/admin/AdminUserPage'
import ServerHealthCheck from './components/ServerHealthCheck'
import AdminRoute from './components/AdminRoute'

function App() {
  return (
    <div className="App">
      <ServerHealthCheck>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<OrderPage />} />
          <Route path="/order/success/:id" element={<OrderSuccessPage />} />
          <Route path="/order/failure" element={<OrderFailurePage />} />
          <Route path="/orders" element={<MyOrdersPage />} />

          {/* Admin Routes Protection */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/products" element={<ProductManagement />} />
            <Route path="/admin/products/new" element={<ProductRegister />} />
            <Route path="/admin/users" element={<AdminUserPage />} />
          </Route>
        </Routes>
      </ServerHealthCheck>
    </div>
  )
}

export default App