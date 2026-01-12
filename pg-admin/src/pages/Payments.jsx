import { useEffect, useState } from "react";
import { axiosInstance } from "../utils/axiosInstance";
import toast from "react-hot-toast";    
import { Link } from "react-router-dom";
export default function Payments() {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showPending, setShowPending] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [showHistory, setShowHistory] = useState(false);
    const [history, setHistory] = useState([]);
    const [showAddPayment, setShowAddPayment] = useState(false);
    const [tenants, setTenants] = useState([]);

    const [pendingMonths, setPendingMonths] = useState([]);

    const [newPayment, setNewPayment] = useState({
        tenantID: "",
        amount: "",
        paymentType: "Cash",
        date: "",
        status: "paid",
        months: [],
    });

    // 🔹 Fetch all payments
    const fetchPayments = async () => {
        try {
            const res = await axiosInstance.get("/payments");
            setPayments(res.data.payments || []);
            setFilteredPayments(res.data.payments || []);
        } catch (error) {
            console.error("Error fetching payments:", error);
        } finally {
            setLoading(false);
        }
    };

    // 🔹 Fetch tenants for dropdown
    const fetchTenants = async () => {
        try {
            const res = await axiosInstance.get("/tenants");
            setTenants(res.data.tenants || []);
        } catch (error) {
            console.error("Error fetching tenants:", error);
        }
    };

    const fetchPendingMonthsByTenantId = async (tenantId) => {
        try {
            const res = await axiosInstance.get(
                `/payments/pending-months/${tenantId}`
            );
            setPendingMonths(res.data.pendingMonths || []);
        } catch (error) {
            console.error("Error fetching pending months:", error);
            setPendingMonths([]);
        }
    };

    useEffect(() => {
        fetchPayments();
        fetchTenants();
    }, []);

    // 🔹 Search & Filter
    useEffect(() => {
        let data = [...payments];

        if (showPending) {
            data = data.filter((p) => p.status === "pending");
        }

        if (searchQuery) {
            data = data.filter(
                (p) =>
                    p.tenantID?.name
                        ?.toLowerCase()
                        .includes(searchQuery.toLowerCase()) ||
                    p.tenantID?.roomNumber
                        ?.toString()
                        .includes(searchQuery.toLowerCase())
            );
        }

        setFilteredPayments(data);
    }, [showPending, searchQuery, payments]);

    // 🔹 Fetch Payment History
    const fetchHistory = async (tenantId) => {
        try {
            const res = await axiosInstance.get(`/payments/history/${tenantId}`);
            setHistory(res.data.history || []);
            setShowHistory(true);
        } catch (error) {
            console.error("Error fetching history:", error);
        }
    };

    // 🔹 Add Payment
    const handleAddPayment = async () => {
        try {
            await axiosInstance.post("/payments/create", newPayment);

            // ✅ Update state in real-time
            // setPayments((prev) => [...prev, res.data.payment]);
            // setFilteredPayments((prev) => [...prev, res.data.payment]);
            setShowAddPayment(false);
            setNewPayment({
                tenantID: "",
                amount: "",
                paymentType: "Cash",
                paymentDate: "",
                status: "paid",
            });
            fetchPayments(); // refresh without reload
            toast.success("Payment added successfully ✅");
        } catch (error) {
            console.error("Error adding payment:", error);
            toast.error("Failed to add payment ❌");
        }
    };

    if (loading) return <p className="text-center mt-5">Loading...</p>;

    return (
        <div className="p-6">
            <div className="bg-white shadow rounded-lg p-4">
                <h2 className="text-xl font-bold mb-4">Payments</h2>

                {/* 🔹 Controls */}
                <div className="flex items-center gap-3 mb-4">
                    <input
                        type="text"
                        placeholder="Search by tenant name or room no."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="border rounded px-3 py-2 w-1/3"
                    />
                    <button
                        className={`px-4 py-2 rounded ${showPending ? "bg-red-500 text-white" : "bg-gray-200"
                            }`}
                        onClick={() => setShowPending(!showPending)}
                    >
                        {showPending ? "View All" : "View Pending Payments"}
                    </button>
                    <button
                        className="px-4 py-2 bg-blue-500 text-white rounded"
                        onClick={() => setShowAddPayment(true)}
                    >
                        Add Payment
                    </button>
                </div>

                {/* 🔹 Table */}
                <div className="overflow-x-auto">
                    <table className="w-full border">
                        <thead>
                            <tr className="bg-gray-100 text-left">
                                <th className="p-2 border">Tenant Name</th>
                                {/* <th className="p-2 border">Room No</th> */}
                                <th className="p-2 border">Rent Amount</th>
                                <th className="p-2 border">Method</th>
                                <th className="p-2 border">Status</th>
                                <th className="p-2 border">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.length > 0 ? (
                                filteredPayments.map((p) => (
                                    <tr key={p._id} className="border-b">
                                        <td className="p-2 border">{p.tenantID?.name}</td>
                                        {/* <td className="p-2 border">{p.tenantID?.roomNumber}</td> */}
                                        <td className="p-2 border">₹{p.amount}</td>

                                        <td className="p-2 border">{p.paymentType}</td>
                                        <td className="p-2 border">
                                            <span
                                                className={`px-2 py-1 rounded text-white text-sm ${p.status === "paid" ? "bg-green-500" : "bg-red-500"
                                                    }`}
                                            >
                                                {p.status}
                                            </span>
                                        </td>
                                        <td className="p-2 border">
                                            <Link
                                                to={`/payments/receipt/${p._id}`}
                                                className="px-3 py-1 bg-indigo-500 text-white rounded text-sm hover:bg-indigo-600 transition"
                                                >
                                                View Receipt
                                                </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="text-center text-gray-500 p-3">
                                        No payments found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* 🔹 Payment History Modal */}
            {showHistory && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-[500px]">
                        <h3 className="text-lg font-bold mb-4">
                            Payment History - {selectedTenant?.name}
                        </h3>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {history.length > 0 ? (
                                history.map((h, idx) => (
                                    <div
                                        key={idx}
                                        className="p-2 border rounded flex justify-between items-center"
                                    >
                                        <span>
                                            {new Date(h.date).toLocaleDateString()} - ₹{h.amount} (
                                            {h.method})
                                        </span>
                                        <span
                                            className={`px-2 py-1 rounded text-white text-sm ${h.status === "paid" ? "bg-green-500" : "bg-red-500"
                                                }`}
                                        >
                                            {h.status}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500">No payment history found.</p>
                            )}
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button
                                className="px-4 py-2 bg-gray-300 rounded"
                                onClick={() => setShowHistory(false)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 🔹 Add Payment Modal */}
            {showAddPayment && (
                <div className="fixed inset-0  flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-lg shadow-lg p-6 w-[400px]">
                        <h3 className="text-lg font-bold mb-4">Add Payment</h3>
                        <div className="space-y-3">
                            <select
                                className="w-full border rounded p-2"
                                value={newPayment.tenantID}
                                onChange={(e) => {
                                    setNewPayment({ ...newPayment, tenantID: e.target.value });
                                    fetchPendingMonthsByTenantId(e.target.value);
                                }

                                }
                            >
                                <option value="">Select Tenant</option>
                                {tenants.map((t) => (
                                    <option key={t._id} value={t._id}>
                                        {t.name} (Room {t.roomNumber})
                                    </option>
                                ))}
                            </select>

                            <select name="months" id="months" multiple onChange={(e) => {
                                const options = e.target.options;
                                const selectedMonths = [];
                                for (let i = 0; i < options.length; i++) {
                                    if (options[i].selected) {
                                        selectedMonths.push(options[i].value);
                                    }
                                }
                                setNewPayment({ ...newPayment, months: selectedMonths });
                            }
                            }>
                                <option value="">Select Month</option>
                                {pendingMonths.map((month) => (
                                    <option key={month.month} value={month.month}>
                                        {month.month}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="number"
                                placeholder="Amount"
                                className="w-full border rounded px-3 py-2"
                                value={newPayment.amount}
                                onChange={(e) =>
                                    setNewPayment({ ...newPayment, amount: e.target.value })
                                }
                            />

                            <input
                                type="date"
                                className="w-full border rounded px-3 py-2"
                                value={newPayment.date}
                                onChange={(e) =>
                                    setNewPayment({ ...newPayment, date: e.target.value })
                                }
                            />

                            <select
                                className="w-full border rounded p-2"
                                value={newPayment.paymentType}
                                onChange={(e) =>
                                    setNewPayment({ ...newPayment, paymentType: e.target.value })
                                }
                            >
                                <option value="Cash">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                            </select>

                            <select
                                className="w-full border rounded p-2"
                                value={newPayment.status}
                                onChange={(e) =>
                                    setNewPayment({ ...newPayment, status: e.target.value })
                                }
                            >
                                <option value="paid">Paid</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>

                        <div className="mt-4 flex justify-end gap-2">
                            <button
                                className="px-4 py-2 bg-gray-300 rounded"
                                onClick={() => setShowAddPayment(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-blue-500 text-white rounded"
                                onClick={handleAddPayment}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
