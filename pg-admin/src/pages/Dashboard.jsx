import { Users, Bed, DollarSign, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

export default function Dashboard() {
  const stats = [
    { title: "Active Tenants", value: 120, icon: <Users size={24} />, color: "bg-indigo-100 text-indigo-600" },
    { title: "Rooms Allocated", value: 85, icon: <Bed size={24} />, color: "bg-green-100 text-green-600" },
    { title: "Pending Payments", value: 15, icon: <AlertCircle size={24} />, color: "bg-red-100 text-red-600" },
    { title: "Total Revenue", value: "₹2,45,000", icon: <DollarSign size={24} />, color: "bg-yellow-100 text-yellow-600" },
  ];

  const showToast = () => {
    toast.success("Welcome to the Dashboard!")
  }

  return (
    <main className="flex-1 p-8 bg-gray-50">
      <h2 className="text-2xl font-bold mb-6">Dashboard Overview</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, idx) => (
          <div onClick={showToast} key={idx} className="bg-white p-6 rounded-xl shadow hover:shadow-lg transition">
            <div className={`w-12 h-12 flex items-center justify-center rounded-lg mb-4 ${stat.color}`}>
              {stat.icon}
            </div>
            <h3 className="text-lg font-semibold">{stat.title}</h3>
            <p className="text-2xl font-bold mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Example Recent Activity */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-xl font-semibold mb-4">Recent Activity</h3>
        <ul className="space-y-3 text-gray-600">
          <li>✔ Tenant <b>Ali Khan</b> paid rent for Aug 2025</li>
          <li>✔ Room 302 allocated to <b>Rahul Sharma</b></li>
          <li>⚠ Payment pending for <b>Ayesha</b> (July 2025)</li>
        </ul>
      </div>
    </main>
  );
}
