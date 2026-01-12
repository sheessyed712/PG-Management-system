// 
import { BrowserRouter as Router, Routes, Route, createBrowserRouter, RouterProvider } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tenants from "./pages/Tenants";
import Rooms from "./pages/Rooms";
import Layout from "./components/Layout"; // wrapper with Header, Sidebar, Footer
import RoomAllocation from "./pages/RoomAllocation";
import RentAllocation from "./pages/RentAllocation";
import TenantProfile from "./pages/TenantProfile";
import Payments from "./pages/Payments";
import ReceiptPage from "./pages/ReceiptPage";


const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "dashboard",
        element: <Dashboard />
      },
      {
        path: "tenants",
        element: <Tenants />
      },
      {
        path: "tenants/:tenantId/profile",
        element: <TenantProfile />
      },
      {
        path: "rooms",
        element: <Rooms />
      },
      {
        path: "room-allocation",
        element: <RoomAllocation />
      },
      {
        path: "rent-allocation",
        element: <RentAllocation />
      },
      {
        path: "payments",
        element: <Payments />
      },
      {
        path: "history/:tenantId",
        element: <ReceiptPage />
      },
       {
        path: "/payments/receipt/:paymentId",
        element: <ReceiptPage />
      }
    ]
  },
  {
    path: "*",
    element: <h1 className="text-3xl font-bold p-6">404 - Page Not Found</h1>
  }
])

function App() {
  const isLoggedIn = localStorage.getItem("token"); // check JWT token

  return <RouterProvider router={router} />;
}

export default App;
