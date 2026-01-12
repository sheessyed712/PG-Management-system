import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { axiosInstance } from "../utils/axiosInstance";
import toast from "react-hot-toast";

const TenantProfile = () => {
    const { tenantId } = useParams();
    const navigate = useNavigate();
    const [tenantData, setTenantData] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});

    useEffect(() => {
        const fetchTenantData = async () => {
            try {
                const res = await axiosInstance.get(`/tenants/${tenantId}`);
                const tenant = res.data?.tenant || null;
                setTenantData(tenant);
                setFormData(() => {
                    return {
                        name: tenant?.name || "",
                        fatherName: tenant?.fatherName || "",
                        mobile: tenant?.mobile || "",
                        parentMobile: tenant?.parentMobile || "",
                        address: tenant?.address || "",
                        occupation: tenant?.occupation || "",
                        adhaarNumber: tenant?.adhaarNumber || "",
                        status: tenant?.status || "active",
                    }
                });

            } catch (error) {
                toast.error(
                    "Error fetching tenant data: " +
                    (error.response?.data?.message || error.message)
                );
            }
        };

        if (tenantId) {
            fetchTenantData();
        }
    }, [tenantId]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            const res = await axiosInstance.put(`/tenants/${tenantId}`, formData);
            setTenantData(res.data?.tenant || formData);
            toast.success("Tenant details updated successfully!");
            setIsEditing(false);
        } catch (error) {
            toast.error(
                "Error updating tenant: " +
                (error.response?.data?.message || error.message)
            );
        }
    };

    if (!tenantId) {
        return (
            <h1 className="text-3xl font-bold p-6 text-red-600">
                No Tenant ID provided
            </h1>
        );
    }

    return (
        <div className="p-8">
            {/* Header with Back + Edit */}
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-3xl font-bold text-indigo-700">Tenant Profile</h1>
                <div className="flex space-x-3">
                    <button
                        onClick={() => navigate("/tenants")}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg shadow hover:bg-gray-300 transition"
                    >
                        ← Back to Tenants
                    </button>
                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 transition"
                        >
                            ✎ Edit
                        </button>
                    )}
                </div>
            </div>

            {/* Edit Mode */}
            {isEditing ? (
                <div className="bg-white rounded-xl shadow-lg p-6 max-w-3xl border border-gray-200">
                    <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                        Edit Tenant
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="w-full">Name:</label>
                        <input
                            type="text"
                            name="name"
                            value={formData?.name || ""}
                            onChange={handleChange}
                            placeholder="Name"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Father's Name:</label>
                        <input
                            type="text"
                            name="fatherName"
                            value={formData?.fatherName || ""}
                            onChange={handleChange}
                            placeholder="Father's Name"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Mobile:</label>
                        <input
                            type="text"
                            name="mobile"
                            value={formData?.mobile || ""}
                            onChange={handleChange}
                            placeholder="Mobile"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Parent's Mobile:</label>
                        <input
                            type="text"
                            name="parentMobile"
                            value={formData?.parentMobile || ""}
                            onChange={handleChange}
                            placeholder="Parent's Mobile"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Address:</label>
                        <input
                            type="text"
                            name="address"
                            value={formData?.address || ""}
                            onChange={handleChange}
                            placeholder="Address"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Occupation:</label>
                        <input
                            type="text"
                            name="occupation"
                            value={formData?.occupation || ""}
                            onChange={handleChange}
                            placeholder="Occupation"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Adhaar Number:</label>
                        <input
                            type="text"
                            name="adhaarNumber"
                            value={formData?.adhaarNumber || ""}
                            onChange={handleChange}
                            placeholder="Adhaar Number"
                            className="border rounded-lg p-2 w-full"
                        />
                        <label className="w-full">Status:</label>
                        <select
                            name="status"
                            value={formData?.status || "active"}
                            onChange={handleChange}
                            className="border rounded-lg p-2 w-full"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="flex justify-end space-x-3 mt-6">
                        <button
                            onClick={() => setIsEditing(false)}
                            className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            Save
                        </button>
                    </div>
                </div>
            ) : (
                // View Mode
                tenantData && (
                    <div className="bg-white rounded-xl shadow-lg p-6 max-w-3xl border border-gray-200">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                            {tenantData.name}
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                            <p>
                                <span className="font-medium text-gray-900">Father's Name:</span>{" "}
                                {tenantData.fatherName}
                            </p>
                            <p>
                                <span className="font-medium text-gray-900">Mobile:</span>{" "}
                                {tenantData.mobile}
                            </p>
                            <p>
                                <span className="font-medium text-gray-900">
                                    Parent's Mobile:
                                </span>{" "}
                                {tenantData.parentMobile}
                            </p>
                            <p>
                                <span className="font-medium text-gray-900">Address:</span>{" "}
                                {tenantData.address}
                            </p>
                            <p>
                                <span className="font-medium text-gray-900">Occupation:</span>{" "}
                                {tenantData.occupation}
                            </p>
                            <p>
                                <span className="font-medium text-gray-900">Adhaar Number:</span>{" "}
                                {tenantData.adhaarNumber}
                            </p>
                            <p>
                                <span className="font-medium text-gray-900">Status:</span>{" "}
                                <span
                                    className={`px-2 py-1 rounded text-xs font-medium ${tenantData.status === "active"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                        }`}
                                >
                                    {tenantData.status}
                                </span>
                            </p>
                        </div>

                        {tenantData.idProof && (
                            <div className="mt-6">
                                <p className="font-medium text-gray-900 mb-2">ID Proof:</p>
                                <img
                                    src={tenantData.idProof}
                                    alt="ID Proof"
                                    className="max-w-sm rounded-lg border border-gray-300 shadow-sm"
                                />
                            </div>
                        )}
                    </div>
                )
            )}
        </div>
    );
};

export default TenantProfile;
