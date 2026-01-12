import { useState, useEffect } from "react";
import { axiosInstance } from "../utils/axiosInstance";
import toast from "react-hot-toast";
// import Link from "../components/Link";          

export default function Rooms() {
    const [showForm, setShowForm] = useState(false);
    const [rooms, setRooms] = useState([]);
    const [editingRoom, setEditingRoom] = useState(null); // 🔹 track editing room
    const [formData, setFormData] = useState({
        roomNumber: "",
        floor: "",
        capacity: 1,
        status: "available",
        defaultRent: "",
    });

    // Fetch rooms on mount
    useEffect(() => {
        axiosInstance.get("/rooms").then((res) => setRooms(res?.data?.rooms || []));
    }, []);

    // Handle form change
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // Handle save (create or update)
    const handleSave = async (e) => {
        e.preventDefault();

        try {
            if (editingRoom) {
                // 🔹 Update existing room
                const res = await axiosInstance.put(`/rooms/${editingRoom._id}`, formData);
                setRooms((prev) =>
                    prev.map((r) => (r._id === editingRoom._id ? res.data?.room : r))
                );
                toast.success(res.data?.message || "Room updated successfully ✅");
            } else {
                // 🔹 Create new room
                const res = await axiosInstance.post("/rooms/create", formData);
                setRooms((prev) => [...prev, res.data?.room]);
                toast.success(res.data?.message || "Room added successfully ✅");
            }

            // Reset form + close modal
            setShowForm(false);
            setEditingRoom(null);
            setFormData({ roomNumber: "", floor: "", capacity: 1, status: "available", defaultRent: "" });
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save room ❌");
        }
    };

    return (
        <>
            <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Rooms</h1>
                    <button
                        onClick={() => {
                            setEditingRoom(null); // reset edit mode
                            setFormData({ roomNumber: "", floor: "", capacity: 1, status: "available", defaultRent: "" });
                            setShowForm(true);
                        }}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700"
                    >
                        + Add Room
                    </button>
                </div>

                {/* Rooms Table */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <table className="min-w-full text-sm text-left text-gray-600">
                        <thead className="bg-indigo-50 text-gray-800 text-sm uppercase">
                            <tr>
                                <th className="px-6 py-3">Room Number</th>
                                <th className="px-6 py-3">Floor</th>
                                <th className="px-6 py-3">Capacity</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Default Rent</th>
                                <th className="px-6 py-3">Edit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rooms?.map((room) => (
                                <tr key={room._id} className="border-b hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">{room.roomNumber}</td>
                                    <td className="px-6 py-4">{room.floor}</td>
                                    <td className="px-6 py-4">{room.capacity}-Sharing</td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-2 py-1 rounded text-xs font-medium ${
                                                room.status === "available"
                                                    ? "bg-green-100 text-green-700"
                                                    : room.status === "occupied"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                            }`}
                                        >
                                            {room.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">₹{room.defaultRent}</td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => {
                                                setEditingRoom(room);
                                                setFormData({
                                                    roomNumber: room.roomNumber,
                                                    floor: room.floor,
                                                    capacity: room.capacity,
                                                    status: room.status,
                                                    defaultRent: room.defaultRent,
                                                });
                                                setShowForm(true);
                                            }}
                                            className="text-indigo-600 hover:underline"
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Add/Edit Room Modal */}
                {showForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                        <div className="bg-white rounded-lg shadow-lg w-1/2 p-6">
                            <h2 className="text-lg font-bold mb-4">
                                {editingRoom ? "Edit Room" : "Add New Room"}
                            </h2>
                            <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
                                <input
                                    name="roomNumber"
                                    value={formData.roomNumber}
                                    onChange={handleChange}
                                    placeholder="Room Number"
                                    className="border rounded-lg p-2"
                                    required
                                />
                                <input
                                    name="floor"
                                    value={formData.floor}
                                    onChange={handleChange}
                                    placeholder="Floor"
                                    className="border rounded-lg p-2"
                                    required
                                />
                                <select
                                    name="capacity"
                                    value={formData.capacity}
                                    onChange={handleChange}
                                    className="border p-2"
                                >
                                    <option value="1">Single</option>
                                    <option value="2">Double</option>
                                    <option value="3">Triple</option>
                                </select>
                                <input
                                    type="number"
                                    name="defaultRent"
                                    value={formData.defaultRent}
                                    onChange={handleChange}
                                    placeholder="Rent"
                                    className="border rounded-lg p-2"
                                    required
                                />
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="border p-2"
                                >
                                    <option value="available">Available</option>
                                    <option value="occupied">Occupied</option>
                                    <option value="maintenance">Maintenance</option>
                                </select>
                                <div className="col-span-2 flex justify-end space-x-3 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowForm(false);
                                            setEditingRoom(null);
                                        }}
                                        className="bg-gray-300 px-4 py-2 rounded-lg"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
                                    >
                                        {editingRoom ? "Update Room" : "Save Room"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
