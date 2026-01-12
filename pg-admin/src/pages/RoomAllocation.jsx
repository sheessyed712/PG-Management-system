import { useMemo, useState, useEffect } from "react";
import { Plus, X, Search } from "lucide-react";
import { axiosInstance } from "../utils/axiosInstance";
import toast from "react-hot-toast";

export default function RoomAllocation() {
    const [allocations, setAllocations] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [rooms, setRooms] = useState([]);

    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);

    const [tenantId, setTenantId] = useState("");
    const [roomId, setRoomId] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [searchTenant, setSearchTenant] = useState("");
    const [searchRoom, setSearchRoom] = useState("");

    // Fetch data from backend
    const fetchData = async () => {
        try {
            const [tRes, rRes, aRes] = await Promise.all([
                axiosInstance.get("/tenants"),
                axiosInstance.get("/rooms"),
                axiosInstance.get("/allocations"),
            ]);
            setTenants(tRes.data.tenants);
            setRooms(rRes.data.rooms);
            setAllocations(aRes.data.allocations);
        } catch (err) {
            console.error("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {

        fetchData();
    }, []);

    const selectedTenant = useMemo(() => tenants.find(t => t._id === tenantId) || null, [tenantId, tenants]);
    const selectedRoom = useMemo(() => rooms.find(r => r._id === roomId) || null, [roomId, rooms]);

    const filteredTenants = useMemo(() => {
        if (!searchTenant.trim()) return tenants;
        return tenants.filter(t => t.name.toLowerCase().includes(searchTenant.toLowerCase()));
    }, [searchTenant, tenants]);

    const filteredRooms = useMemo(() => {
        if (!searchRoom.trim()) return rooms;
        const q = searchRoom.toLowerCase();
        return rooms.filter(r =>
            r.roomNumber.toLowerCase().includes(q) ||
            (r.floor || "").toLowerCase().includes(q) ||
            (String(r.capacity) || "").includes(q)
        );
    }, [searchRoom, rooms]);

    const resetModal = () => {
        setTenantId("");
        setRoomId("");
        setDate(new Date().toISOString().split("T")[0]);
        setSearchTenant("");
        setSearchRoom("");
        setEditId(null);
    };

    const handleSaveAllocation = async () => {
        if (!selectedTenant || !selectedRoom) {
            toast.error("Please select a tenant and an available room.");
            return;
        }

                // Rule 1: Check if tenant already has a room
        const alreadyAllocated = allocations.some(a => a.tenantId === selectedTenant._id);
        if (alreadyAllocated) {
            toast.error(`${selectedTenant.name} is already allocated to a room.`);
            return;
        }
         // Rule 2: Check if room has reached capacity
        const roomAllocations = allocations.filter(a => a.roomId === selectedRoom._id);
        if (roomAllocations.length >= selectedRoom.capacity) {
            toast.error(`Room ${selectedRoom.roomNumber} is already full.`);
            return;
        }
         // Rule 3: Prevent duplicate tenant in the same room
        const duplicate = roomAllocations.some(a => a.tenantId === selectedTenant._id);
        if (duplicate) {
            toast.error(`${selectedTenant.name} is already in Room ${selectedRoom.roomNumber}.`);
            return;
        }

        try {
            if (editId)
                        {
            const res = await axiosInstance.put(`/allocations/${editId}`, {
                tenantID: selectedTenant._id,
                roomID: selectedRoom._id,
                allocationDate: date,
            });

            if (res.data.success) {
                setAllocations(prev =>
                    prev.map(a => (a._id === editId ? res.data.allocation : a))
                );
                toast.success("Allocation updated successfully!");
            }
        } else {
            const res = await axiosInstance.post("/allocations/create", {
                tenantID: selectedTenant._id,
                roomID: selectedRoom._id,
                allocationDate: date,
            });

            if (res.data.success) {
                fetchData();
                toast.success("Allocation created successfully!");
            }
        }


            setShowModal(false);
            resetModal();
        } catch (err) {
            console.error("Error saving allocation:", err);
            toast.error(err.response?.data?.message || "Something went wrong while saving allocation.");
        }
    };

    const handleEdit = (allocation) => {
        setEditId(allocation._id);
        setTenantId(allocation.tenantID?._id || allocation.tenantID);
        setRoomId(allocation.roomID?._id || allocation.roomID);

       
        setDate(allocation.allocationDate.split("T")[0]); // format yyyy-mm-dd
        setShowModal(true);
    };

    if (loading) {
        return <div className="p-6 text-gray-600">Loading...</div>;
    }

    return (
        <>
            <div className="p-6">
                {/* Page Header */}
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-800">Room Allocations</h1>
                    <button
                        onClick={() => setShowModal(true)}
                        className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700"
                    >
                        <Plus size={18} />
                        Add Room Allocation
                    </button>
                </div>

                {/* Allocations Table */}
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <table className="min-w-full text-sm text-left text-gray-700">
                        <thead className="bg-indigo-50 text-gray-800 uppercase">
                            <tr>
                                <th className="px-6 py-3">Tenant</th>
                                <th className="px-6 py-3">Room</th>
                                <th className="px-6 py-3">Floor</th>
                                <th className="px-6 py-3">Capacity</th>
                                <th className="px-6 py-3">Allocation Date</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allocations.length === 0 ? (
                                <tr>
                                    <td className="px-6 py-6 text-center text-gray-500" colSpan={7}>
                                        No allocations yet. Click <span className="font-medium">“Add Room Allocation”</span> to create one.
                                    </td>
                                </tr>
                            ) : (
                                allocations.map(a => (
                                    <tr key={a._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-3">{a.tenantID?.name || tenants.find(t => t._id === a.tenantID)?.name}</td>
                                        <td className="px-6 py-3">Room {a.roomID?.roomNumber || rooms.find(r => r._id === a.roomID)?.roomNumber}</td>
                                        <td className="px-6 py-3">{a.roomID.floor || rooms.find(r => r._id === a.roomId)?.roomID?.floor}</td>
                                        <td className="px-6 py-3">{a.roomID.capacity || rooms.find(r => r._id === a.roomId)?.roomID?.capacity}-Sharing</td>
                                        <td className="px-6 py-3">{a.allocationDate.split("T")[0]}</td>
                                        <td className="px-6 py-3">
                                            <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-700">
                                                {a.status || "active"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3">
                                            <button
                                                onClick={() => handleEdit(a)}
                                                className="text-indigo-600 hover:underline text-sm"
                                            >
                                                Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Modal (Add/Edit Allocation) */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                        <div className="bg-white w-[95%] max-w-4xl rounded-2xl shadow-xl p-6 relative">
                            {/* Close */}
                            <button
                                className="absolute right-4 top-4 text-gray-500 hover:text-gray-800"
                                onClick={() => {
                                    setShowModal(false);
                                    resetModal();
                                }}
                            >
                                <X size={22} />
                            </button>

                            <h3 className="text-xl font-semibold mb-4">
                                {editId ? "Edit Allocation" : "Allocate Room"}
                            </h3>

                            {/* Selectors */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Tenants */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="font-medium">Select Tenant</p>
                                        <div className="relative">
                                            <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                value={searchTenant}
                                                onChange={(e) => setSearchTenant(e.target.value)}
                                                placeholder="Search tenant…"
                                                className="pl-8 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-200"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 max-h-64 overflow-auto pr-1">
                                        {filteredTenants.map(t => {
                                            const active = t._id === tenantId;
                                            return (
                                                <button
                                                    type="button"
                                                    key={t._id}
                                                    onClick={() => setTenantId(t._id)}
                                                    className={`text-left p-3 border rounded-xl transition ${active ? "border-indigo-500 bg-indigo-50" : "hover:bg-gray-50"
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold ${active ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-700"
                                                                }`}
                                                        >
                                                            {t.name.slice(0, 1)}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-sm">{t.name}</p>
                                                            <p className="text-xs text-gray-500">Tenant ID: {t._id}</p>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Rooms */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="font-medium">Select Room</p>
                                        <div className="relative">
                                            <Search size={16} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                value={searchRoom}
                                                onChange={(e) => setSearchRoom(e.target.value)}
                                                placeholder="Search room/floor/capacity…"
                                                className="pl-8 pr-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-200"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 max-h-64 overflow-auto pr-1">
                                        {filteredRooms.map(r => {
                                            const active = r._id === roomId;
                                            const disabled = r.status !== "available" && !editId;
                                            return (
                                                <button
                                                    type="button"
                                                    key={r._id}
                                                    onClick={() => !disabled && setRoomId(r._id)}
                                                    className={`text-left p-3 border rounded-xl transition ${active ? "border-green-500 bg-green-50" : "hover:bg-gray-50"
                                                        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
                                                    title={disabled ? `Room is ${r.status}` : "Select room"}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="font-semibold">Room {r.roomNumber}</p>
                                                            <p className="text-xs text-gray-500">{r.floor} • {r.capacity}-Sharing</p>
                                                        </div>
                                                        <span
                                                            className={`text-xs px-2 py-1 rounded ${r.status === "available"
                                                                    ? "bg-green-100 text-green-700"
                                                                    : r.status === "occupied"
                                                                        ? "bg-red-100 text-red-700"
                                                                        : "bg-yellow-100 text-yellow-700"
                                                                }`}
                                                        >
                                                            {r.status}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Date + Actions */}
                            <div className="mt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Allocation Date</label>
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-200"
                                    />
                                </div>

                                <div className="flex items-center gap-3 ml-auto">
                                    <button
                                        onClick={() => {
                                            setShowModal(false);
                                            resetModal();
                                        }}
                                        className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSaveAllocation}
                                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                                    >
                                        {editId ? "Save Changes" : "Allocate"}
                                    </button>
                                </div>
                            </div>

                            {/* Current selection hint */}
                            <div className="mt-4 text-sm text-gray-600">
                                {selectedTenant && selectedRoom ? (
                                    <span>
                                        Assigning <span className="font-medium">{selectedTenant.name}</span> to{" "}
                                        <span className="font-medium">Room {selectedRoom.roomNumber}</span> on{" "}
                                        <span className="font-medium">{date}</span>.
                                    </span>
                                ) : (
                                    <span>Select a tenant and an available room to proceed.</span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
