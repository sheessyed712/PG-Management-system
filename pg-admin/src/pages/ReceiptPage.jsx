import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { axiosInstance } from "../utils/axiosInstance";
import { ArrowLeft } from "lucide-react"; // nice icon for back

const api = axiosInstance;

const Receipt = () => {
  const { paymentId } = useParams(); // route: /payments/receipt/:paymentId
  const [payment, setPayment] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        const { data } = await api.get(`/payments/${paymentId}`);
        setPayment(data.payment);
      } catch (err) {
        console.error("Error fetching payment:", err.response?.data || err.message);
      }
    };
    fetchPayment();
  }, [paymentId]);

  if (!payment) {
    return <p className="text-center mt-6 text-gray-600">Loading receipt...</p>;
  }

  return (
    <div className="max-w-3xl mx-auto mt-8 p-8 bg-gradient-to-br from-white to-gray-50 shadow-xl rounded-2xl border border-gray-200">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 mb-6 text-indigo-600 hover:text-indigo-800 transition"
      >
        <ArrowLeft size={18} /> Back
      </button>

      {/* Title */}
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
        🧾 Payment Receipt
      </h2>

      {/* Receipt Table */}
      <table className="w-full text-sm md:text-base border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <tbody>
          <tr className="border-b bg-gray-50">
            <td className="p-3 font-semibold w-1/3">PG ID</td>
            <td className="p-3">{payment.pgID || "N/A"}</td>
          </tr>
          <tr className="border-b">
            <td className="p-3 font-semibold">Tenant Name</td>
            <td className="p-3">{payment.tenantID?.name}</td>
          </tr>
          <tr className="border-b bg-gray-50">
            <td className="p-3 font-semibold">Mobile Number</td>
            <td className="p-3">{payment.tenantID?.mobile || "N/A"}</td>
          </tr>
          <tr className="border-b">
            <td className="p-3 font-semibold">Rent Amount</td>
            <td className="p-3">₹{payment.rentAmount || "N/A"}</td>
          </tr>
          <tr className="border-b bg-gray-50">
            <td className="p-3 font-semibold">Paid Amount</td>
            <td className="p-3">₹{payment.amount}</td>
          </tr>
          <tr className="border-b">
            <td className="p-3 font-semibold">Discount</td>
            <td className="p-3">₹{payment.discount || 0}</td>
          </tr>
          <tr className="border-b bg-gray-50">
            <td className="p-3 font-semibold">Payment Type</td>
            <td className="p-3">{payment.paymentType}</td>
          </tr>
          <tr className="border-b">
            <td className="p-3 font-semibold">Status</td>
            <td className={`p-3 font-medium ${payment.status === "Paid" ? "text-green-600" : "text-red-600"}`}>
              {payment.status}
            </td>
          </tr>
          <tr>
            <td className="p-3 font-semibold">Payment Date</td>
            <td className="p-3">
              {payment.paymentDate
                ? new Date(payment.paymentDate).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                : "N/A"}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Footer */}
      <div className="mt-6 text-center text-gray-500 text-sm">
        Thank you for your payment 🙏 <br />
        Please keep this receipt for your records.
      </div>
    </div>
  );
};

export default Receipt;
