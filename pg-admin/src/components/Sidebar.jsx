import { NavLink } from "react-router-dom";
import { Home, Users, Bed, DollarSign, FileText, Settings } from "lucide-react";

export default function Sidebar() {
  const menu = [
    { name: "Dashboard", icon: <Home size={20} />, path: "/dashboard" },
    { name: "Tenants", icon: <Users size={20} />, path: "/tenants" },
    { name: "Rooms", icon: <Bed size={20} />, path: "/rooms" },
    { name: "RoomAllocation", icon: <Bed size={20} />, path: "/room-allocation" },
    { name: "RentAllocation", icon: <Bed size={20} />, path: "/rent-allocation" },
    { name: "Payments", icon: <DollarSign size={20} />, path: "/payments" },
    { name: "Reports", icon: <FileText size={20} />, path: "/reports" },
    { name: "Settings", icon: <Settings size={20} />, path: "/settings" },
  ];

  return (
    <aside className="w-64 bg-indigo-700 text-white min-h-screen p-6">
      <h2 className="text-lg font-semibold mb-6">Navigation</h2>
      <ul className="space-y-2">
        {menu.map((item, idx) => (
          <li key={idx}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 p-2 rounded-lg transition ${
                  isActive ? "bg-indigo-600" : "hover:bg-indigo-600"
                }`
              }
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
