import { useEffect, useState } from "react";
import { axiosInstance } from "../utils/axiosInstance";
import toast from "react-hot-toast";
import { formatDate } from "../utils/dateformatter";

const RentAllocation = () => {
    const [showModal, setShowModal] = useState(false);
    const [rentAllocations, setRentAllocations] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [formData, setFormData] = useState({
        tenantID: "",
        rentAmount: "",
        effectiveFrom: "",
        effectiveTill: "",
        status: "active",
    });
    const [editingId, setEditingId] = useState(null);

    // 👉 Fetch tenants & rent allocations
    const fetchData = async () => {
        try {
            const tenantsRes = await axiosInstance.get("/tenants");
            setTenants(tenantsRes.data);

            const allocationsRes = await axiosInstance.get("/rents");
            setRentAllocations(allocationsRes.data.rents);
        } catch (err) {
            console.error("Error fetching data:", err);
        }
    };

    useEffect(() => {

        fetchData();
    }, []);

    // 👉 Handle form input
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 👉 Save (Add or Update)
    const handleSave = async () => {
        try {
            if (editingId) {
                // 🔹 Update rent allocation
                const res = await axiosInstance.put(
                    `/rents/${editingId}`,
                    formData
                );
                setRentAllocations((prev) =>
                    prev.map((a) => (a._id === editingId ? res.data.rent : a))
                );
                fetchData(); // Refresh list to get tenant details populated
            } else {
                // 🔹 Create new rent allocation
                const res = await axiosInstance.post("/rents/create", formData);
                //setRentAllocations((prev) => [...prev, res.data.data]);
                fetchData(); // Refresh list to get tenant details populated
            }

            // Reset
            setShowModal(false);
            setEditingId(null);
            setFormData({
                tenantID: "",
                rentAmount: "",
                effectiveFrom: "",
                effectiveTill: "",
                status: "active",
            });
        } catch (err) {
            console.error("Error saving rent allocation:", err);
        }
    };

    // 👉 Open edit modal with existing data
    const handleEdit = (allocation) => {
        setFormData({
            tenantID: allocation.tenantID._id,
            rentAmount: allocation.rentAmount,
            effectiveFrom: allocation?.effectiveFrom?.substring(0, 7),
            effectiveTill: allocation?.effectiveTill?.substring(0, 7),
            status: allocation.status,
        });
        setEditingId(allocation._id);
        setShowModal(true);
    };

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold">Rent Allocations</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700"
                >
                    + Add Rent Allocation
                </button>
            </div>

            {/* Rent Allocation Table */}
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <table className="min-w-full text-left border-collapse">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="px-6 py-3">Tenant</th>
                            <th className="px-6 py-3">Rent Amount</th>
                            <th className="px-6 py-3">Effective From</th>
                            <th className="px-6 py-3">Effective Till</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rentAllocations.map((allocation) => (
                            <tr key={allocation._id} className="border-b">
                                <td className="px-6 py-3">{allocation.tenantID?.name}</td>
                                <td className="px-6 py-3">₹{allocation.rentAmount}</td>
                                <td className="px-6 py-3">
                                    {formatDate(allocation?.effectiveFrom?.split("T")[0])}
                                </td>
                                <td className="px-6 py-3">
                                    {formatDate(allocation?.effectiveTill?.split("T")[0])}
                                </td>
                                <td className="px-6 py-3">
                                    <span
                                        className={`px-3 py-1 text-sm rounded ${allocation.status === "active"
                                                ? "bg-green-100 text-green-700"
                                                : "bg-red-100 text-red-700"
                                            }`}
                                    >
                                        {allocation.status}
                                    </span>
                                </td>
                                <td className="px-6 py-3">
                                    <button
                                        onClick={() => handleEdit(allocation)}
                                        className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                                    >
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal (Add/Edit) */}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40">
                    <div className="bg-white p-6 rounded-xl shadow-lg w-96">
                        <h3 className="text-xl font-semibold mb-4">
                            {editingId ? "Edit Rent Allocation" : "Add Rent Allocation"}
                        </h3>

                        {/* Tenant Selection */}
                        <div className="mb-4">
                            <label className="block mb-2">Select Tenant</label>
                            <select
                                name="tenantID"
                                value={formData.tenantID}
                                onChange={(e) => setFormData({ ...formData, tenantID: e.target.value })}
                                className="w-full border rounded px-3 py-2"
                            >
                                <option value="">Select Tenant</option>
                                {tenants?.tenants?.map((t) => (
                                    <option key={t._id} value={t._id}>
                                        {t.name} ({t.mobile})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Rent Amount */}
                        <div className="mb-4">
                            <label className="block mb-2">Rent Amount</label>
                            <input
                                type="number"
                                name="rentAmount"
                                value={formData.rentAmount}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            />
                        </div>

                        {/* Effective From */}
                        <div className="mb-4">
                            <label className="block mb-2">Effective From</label>
                            <input
                                type="month"
                                name="effectiveFrom"
                                value={formData.effectiveFrom}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            />
                        </div>

                        {/* Effective Till */}
                        <div className="mb-4">
                            <label className="block mb-2">Effective Till</label>
                            <input
                                type="month"
                                name="effectiveTill"
                                value={formData.effectiveTill}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            />
                        </div>

                        {/* Status */}
                        <div className="mb-4">
                            <label className="block mb-2">Status</label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full border rounded px-3 py-2"
                            >
                                <option value="active">Active</option>
                                <option value="expired">Expired</option>
                            </select>
                        </div>

                        {/* Buttons */}
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setEditingId(null);
                                }}
                                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                            >
                                {editingId ? "Update" : "Save"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RentAllocation;
