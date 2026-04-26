import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router"; // ✅ Import Next.js Router
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";
import Link from "next/link";

export default function Categories() {
  const { data: session, status } = useSession();
  const router = useRouter(); // ✅ Initialize router
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return; // Wait for session to load
    if (!session?.user?.token) {
      router.replace("/admin"); // ✅ Redirect to login page
      return;
    }

    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/categories`,
          {
            headers: {
              Authorization: `Bearer ${session.user.token}`,
            },
          }
        );
        setCategories(response.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [session, status, router]);

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        const response = await axios.delete(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/categories/${id}`,
          {
            headers: {
              Authorization: `Bearer ${session.user.token}`,
            },
          }
        );
        alert(response.data.message); // ✅ Show success message
        setCategories((prev) => prev.filter((cat) => cat._id !== id));
      } catch (error) {
        alert(
          error.response?.data?.message ||
            "Error deleting category. Please try again."
        ); // ❌ Show correct error message
      }
    }
  };

  if (status === "loading") return <p>Loading session...</p>;

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Categories</h1>
        <Link href="/admin/categories/new">
          <button className="bg-blue-500 text-white px-4 py-2 rounded-md">
            + Add Category
          </button>
        </Link>
      </div>

      <table className="w-full border-collapse border border-gray-200">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 border">Category Name</th>
            <th className="p-2 border">Parent Category</th>
            <th className="p-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category._id} className="text-center border-b">
              <td className="p-2 border">{category.name}</td>
              <td className="p-2 border">
                {category.parentCategory ? category.parentCategory.name : "-"}
              </td>
              <td className="p-2 border">
                <Link href={`/admin/categories/${category._id}`}>
                  <button className="bg-yellow-500 text-white px-3 py-1 rounded mr-2">
                    Edit
                  </button>
                </Link>
                <button
                  onClick={() => handleDelete(category._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminLayout>
  );
}
