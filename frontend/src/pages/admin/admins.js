import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";
import { useState, useEffect } from "react";

const AdminsPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [admins, setAdmins] = useState([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "loading") return; // Wait for session to load
    if (!session) {
      router.replace("/admin"); // Redirect to login if not authenticated
    } else {
      fetchAdmins();
    }
  }, [session, status]);

  const fetchAdmins = async () => {
    if (!session?.user?.token) return;
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/get-all-admins`,
        {
          headers: {
            Authorization: `Bearer ${session.user.token}`,
          },
        }
      );
      setAdmins(response.data);
    } catch (error) {
      console.error(
        "Error fetching admins:",
        error.response?.data || error.message
      );
    }
  };

  const addAdmin = async () => {
    if (!email) {
      setError("Email is required");
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/add-sub-admin`,
        { email },
        {
          headers: {
            Authorization: `Bearer ${session.user.token}`,
          },
        }
      );
      setEmail("");
      setError("");
      fetchAdmins();
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add admin");
    } finally {
      setLoading(false);
    }
  };

  const deleteAdmin = async (adminId) => {
    if (!window.confirm("Are you sure you want to delete this admin?")) return;

    setLoading(true);
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/delete-sub-admin/${adminId}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.token}`,
          },
        }
      );
      fetchAdmins();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete admin");
    } finally {
      setLoading(false);
    }
  };

  const isSuperAdmin = session?.user?.role?.toLowerCase() === "super-admin";

  return (
    <AdminLayout>
      <div className="p-6 bg-gray-100 min-h-screen">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Admin Management
        </h1>

        {isSuperAdmin && (
          <div className="bg-white p-4 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold text-gray-700 mb-2">
              Add New Admin
            </h2>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border p-2 rounded w-full"
                disabled={loading}
              />
              <button
                onClick={addAdmin}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded disabled:bg-blue-300"
                disabled={loading}
              >
                {loading ? "Adding..." : "Add"}
              </button>
            </div>
            {error && <p className="text-red-500 mt-2">{error}</p>}
          </div>
        )}

        <div className="bg-white p-4 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Existing Admins
          </h2>
          <ul>
            {admins.length > 0 ? (
              admins.map((admin) => (
                <li
                  key={admin._id}
                  className="flex justify-between items-center bg-gray-50 p-3 rounded-lg mb-2 shadow-sm"
                >
                  <span className="text-gray-800">{admin.email}</span>
                  {isSuperAdmin && admin.role !== "superadmin" && (
                    <button
                      onClick={() => deleteAdmin(admin._id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded disabled:bg-red-300"
                      disabled={loading}
                    >
                      {loading ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </li>
              ))
            ) : (
              <p className="text-gray-500">No admins found</p>
            )}
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminsPage;
