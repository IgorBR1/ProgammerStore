
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import PrivateRoute from "./routes/PrivateRoute";
import AdminRoute from "./routes/AdminRoute";

// Páginas públicas
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";

// Páginas do cliente
import Catalog from "./pages/Catalog/Catalog";
import Cart from "./pages/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import Payment from "./pages/Payment/Payment";
import History from "./pages/History/History";
import ProjectRequests from "./pages/ProjectRequests/ProjectRequests";

// Páginas administrativas
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AdminProjectRequests from "./pages/Admin/AdminProjectRequests";
import AdminServices from "./pages/Admin/AdminServices";
import AdminOrders from "./pages/Admin/AdminOrders";
import AdminPayments from "./pages/Admin/AdminPayments";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Rotas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Rotas autenticadas */}
        <Route element={<PrivateRoute />}>

          <Route path="/catalog" element={<Catalog />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />

          <Route path="/payment" element={<Payment />} />

          <Route
            path="/payment/:orderId"
            element={<Payment />}
          />

          <Route path="/history" element={<History />} />

          <Route
            path="/projects"
            element={<ProjectRequests />}
          />

          {/* Rotas administrativas */}
          <Route element={<AdminRoute />}>

            <Route
              path="/admin"
              element={<AdminDashboard />}
            />

            <Route
              path="/admin/projects"
              element={<AdminProjectRequests />}
            />

            <Route
              path="/admin/services"
              element={<AdminServices />}
            />

<Route
              path="/admin/orders"
              element={<AdminOrders />}
            />

            <Route
              path="/admin/payments"
              element={<AdminPayments />}
            />

          </Route>
        </Route>

        {/* Redirecionamentos */}
        <Route
          path="/"
          element={<Navigate to="/catalog" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/catalog" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
