import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router";
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";

const Quotes = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [quotes, setQuotes] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    if (status === "loading") return; // Wait for session to load
    if (!session?.user?.token) {
      router.replace("/admin"); // Redirect to login page if not authenticated
      return;
    }

    fetchQuotes();
  }, [session, status, statusFilter, router]);

  const fetchQuotes = async () => {
    try {
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/quotes${
          statusFilter ? `?status=${statusFilter}` : ""
        }`,
        {
          headers: {
            Authorization: `Bearer ${session.user.token}`,
          },
        }
      );
      setQuotes(data);
    } catch (error) {
      console.error("Error fetching quotes:", error);
    }
  };

  const handleView = (id) => {
    router.push(`/admin/quotes/${id}`);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this quote?")) return;
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/quotes/${id}`,
        {
          headers: {
            Authorization: `Bearer ${session.user.token}`,
          },
        }
      );
      fetchQuotes();
    } catch (error) {
      console.error("Error deleting quote:", error);
    }
  };

  if (status === "loading") return <p>Loading session...</p>;

  return (
    <AdminLayout>
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Quote Requests</h1>
        <div className="mb-4">
          <label className="mr-2">Filter by Status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border p-2"
          >
            <option value="">All</option>
            <option value="Pending">Pending</option>
            <option value="Responded">Responded</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((quote) => (
              <tr key={quote._id} className="border">
                <td className="border p-2">{quote.userName}</td>
                <td className="border p-2">{quote.email}</td>
                <td className="border p-2">{quote.status}</td>
                <td className="border p-2">
                  <button
                    onClick={() => handleView(quote._id)}
                    className="bg-blue-500 text-white px-3 py-1 mr-2"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDelete(quote._id)}
                    className="bg-red-500 text-white px-3 py-1"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default Quotes;
