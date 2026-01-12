import { useState } from "react";
import { Plus } from "lucide-react";
import { axiosInstance } from "../utils/axiosInstance";
import { useFetchData } from "../utils/fetchData";
import { Link } from "react-router-dom";
import AddTenant from "./tenants/AddTenant";

export default function Tenants() {
    const [showModal, setShowModal] = useState(false);


    // 🔹 Fetch tenants
    const { data, error, loading, refetch } = useFetchData(async () => {
        return await axiosInstance.get("/tenants");
    });

    const tenantsData = data?.tenants || [];



    if (loading) return <div className="p-6">Loading...</div>;
    if (error) return <div className="p-6 text-red-600">Error loading tenants: {error.message}</div>;

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">Tenants</h1>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow transition"
                >
                    <Plus size={18} className="mr-2" />
                    Add Tenant
                </button>
            </div>

            {/* Tenants Table */}
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-100 text-gray-600 text-sm">
                        <tr>
                            <th className="py-3 px-4">Name</th>
                            <th className="py-3 px-4">Mobile</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-700">
                        {tenantsData.map((tenant) => (
                            <tr key={tenant._id} className="border-t hover:bg-gray-50 transition">
                                <td className="py-3 px-4">{tenant.name}</td>
                                <td className="py-3 px-4">{tenant.mobile}</td>
                                <td className="py-3 px-4">{tenant.status}</td>
                                <td className="py-3 px-4">
                                    <Link
                                        to={`./${tenant._id}/profile`}
                                        className="text-indigo-600 hover:underline mr-3"
                                    >
                                        View Details
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Tenant Modal */}
            {showModal && <AddTenant setShowModal={setShowModal} refetch={refetch}/>}
        </div>
    );
}
