import { useState, useEffect } from "react";
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function EditCategory() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { id } = router.query;
  const [name, setName] = useState("");
  const [parentCategory, setParentCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "loading") return; // Wait for session to load

    if (!session) {
      router.push("/admin"); // Redirect if not authenticated
      return;
    }

    const fetchData = async () => {
      try {
        const { data: categoryData } = await axios.get(
          `http://localhost:5000/api/admin/categories/${id}`
        );
        setName(categoryData.name);
        setParentCategory(categoryData.parentCategory?._id || "");

        const { data: allCategories } = await axios.get(
          "http://localhost:5000/api/admin/categories"
        );
        setCategories(allCategories);
      } catch (error) {
        console.error("Error fetching category:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, session, status]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/admin/categories/${id}`, {
        name,
        parentCategory: parentCategory || null,
      });
      router.push("/admin/categories");
    } catch (error) {
      console.error("Error updating category:", error);
    }
  };

  if (loading || status === "loading") {
    return <p>Loading...</p>; // Show a loading message while checking authentication
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-4">Edit Category</h1>
      <form onSubmit={handleUpdate} className="bg-white p-4 shadow-md rounded">
        <div className="mb-4">
          <label className="block text-gray-700">Category Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Parent Category</label>
          <select
            value={parentCategory}
            onChange={(e) => setParentCategory(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="">None</option>
            {categories
              .filter((cat) => !cat.parentCategory) // Only show top-level categories
              .filter((cat) => cat._id !== id) // Exclude the category being edited
              .map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
          </select>
        </div>
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded"
          type="submit"
        >
          Update
        </button>
      </form>
    </AdminLayout>
  );
}
