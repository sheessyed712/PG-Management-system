import { useState } from "react";
import { axiosInstance } from "../../utils/axiosInstance";
import { XIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function AddTenant({ setShowModal, refetch }) {

    // 🔹 Form state
    const [name, setName] = useState("");
    const [fatherName, setFatherName] = useState("");
    const [mobile, setMobile] = useState("");
    const [parentMobile, setParentMobile] = useState("");
    const [address, setAddress] = useState("");
    const [occupation, setOccupation] = useState("");
    const [adhaarNumber, setAdhaarNumber] = useState("");
    const [idProof, setIdProof] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.readAsDataURL(file); // convert file → base64
            reader.onload = () => resolve(reader.result); // return value
            reader.onerror = (error) => reject(error);
        });
    }

    // 🔹 Handle form submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        const idProofBase64 = idProof ? await toBase64(idProof) : null;
        setIsSubmitting(() => true)
        toast.dismissAll()


        try {
            const formData = new FormData();
            formData.append("name", name);
            formData.append("fatherName", fatherName);
            formData.append("mobile", mobile);
            formData.append("parentMobile", parentMobile);
            formData.append("address", address);
            formData.append("occupation", occupation);
            formData.append("adhaarNumber", adhaarNumber);
            formData.append("idProof", idProofBase64);


            const response = await axiosInstance.post("/tenants/create", formData, {
                // headers: { "Content-Type": "multipart/form-data" },
            });

            toast.success(response.data?.message || "Tenant added successfully ✅");

            // Refresh tenants list
            refetch();
            setShowModal(false);

            // Reset form
            setName("");
            setFatherName("");
            setMobile("");
            setParentMobile("");
            setAddress("");
            setOccupation("");
            setAdhaarNumber("");
            setIdProof(null);
        } catch (err) {
           toast.error(err.response?.data?.message || "Failed to add tenant ❌");
        } finally {
            setIsSubmitting(() => false)
        }
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white w-full max-w-2xl rounded-lg shadow-lg p-6 relative">
                {/* Close Button */}
                <button
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                    onClick={() => setShowModal(false)}
                >
                    {
                        !isSubmitting ? <XIcon size={22} /> : undefined
                    }
                </button>

                <h2 className="text-xl font-semibold mb-4">Add New Tenant</h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tenant full name"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        />
                    </div>

                    {/* Father Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Father Name</label>
                        <input
                            type="text"
                            value={fatherName}
                            onChange={(e) => setFatherName(e.target.value)}
                            placeholder="Father's name"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        />
                    </div>

                    {/* Mobile */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Mobile</label>
                        <input
                            type="text"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            placeholder="+91 9876543210"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        />
                    </div>

                    {/* Parent Mobile */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Parent Mobile</label>
                        <input
                            type="text"
                            value={parentMobile}
                            onChange={(e) => setParentMobile(e.target.value)}
                            placeholder="+91 9876543210"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        />
                    </div>

                    {/* Address (full row) */}
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Address</label>
                        <textarea
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Enter tenant address"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        ></textarea>
                    </div>

                    {/* Occupation */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Occupation</label>
                        <input
                            type="text"
                            value={occupation}
                            onChange={(e) => setOccupation(e.target.value)}
                            placeholder="Occupation"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        />
                    </div>

                    {/* ID Proof */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">ID Proof</label>
                        <input
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => setIdProof(e.target.files[0])}
                            className="w-full text-sm text-gray-700 border rounded-lg cursor-pointer bg-white focus:outline-none focus:ring focus:ring-indigo-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                        />
                    </div>

                    {/* Aadhaar Number */}
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Aadhaar Number</label>
                        <input
                            type="text"
                            value={adhaarNumber}
                            onChange={(e) => setAdhaarNumber(e.target.value)}
                            placeholder="12-digit Aadhaar number"
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:ring-indigo-200"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="col-span-2 flex justify-end space-x-3 mt-6">
                        <button
                            type="button"
                            onClick={() => setShowModal(false)}
                            disabled={isSubmitting}
                            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow transition"
                        >
                            {isSubmitting ? "Saving..." : "Save Tenant"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )

}