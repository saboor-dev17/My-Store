import { useState, useEffect } from "react";
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function CategoryForm() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [name, setName] = useState("");
  const [parentCategory, setParentCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "loading") return; // Wait until session loads
    if (!session?.user?.token) {
      router.replace("/admin"); // Redirect to login page
      return;
    }
  }, [session, status, router]);

  // Fetch categories on mount
  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/categories`)
      .then((res) => setCategories(res.data))
      .catch((err) => console.error("Error fetching categories:", err));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    console.log("📤 Sending data:", { name, parentCategory });

    const categoryExists = categories.some(
      (cat) => cat.name.toLowerCase() === name.toLowerCase()
    );

    if (categoryExists) {
      console.warn("⚠️ Category already exists in frontend.");
      setError("Category already exists. Please choose a different name.");
      return;
    }

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/categories`,
        { name, parentCategory: parentCategory || null },
        { headers: { Authorization: `Bearer ${session?.user?.token}` } } // Send auth token
      );

      console.log("✅ Success:", response.data);
      router.push("/admin/categories");
    } catch (error) {
      console.error("❌ Error creating category:", error);
      if (error.response) {
        setError(error.response.data.message || "Something went wrong.");
      } else if (error.request) {
        setError("No response from the server. Check your connection.");
      } else {
        setError("Unexpected error occurred.");
      }
    }
  };

  if (status === "loading") {
    return <p>Loading...</p>; // Show loading state
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-4">Add Category</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="bg-white p-4 shadow-md rounded">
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
              .filter((cat) => !cat.parentCategory)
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
          Save
        </button>
      </form>
    </AdminLayout>
  );
}
