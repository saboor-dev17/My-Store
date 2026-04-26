import { useState, useEffect } from "react";
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";

export default function NewProduct() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [categories, setCategories] = useState([]); // Store fetched categories
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    trending: false,
    images: [],
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "loading") return; // Wait until session is loaded
    if (!session?.user?.token) {
      router.replace("/admin"); // Redirect to login page
      return;
    }
  }, [session, status, router]);

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/categories`
        );
        // Filter only subcategories (those with a parent)
        const subcategories = data.filter((cat) => cat.parentCategory);
        setCategories(subcategories);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, images: Array.from(e.target.files) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === "images") {
        formData.images.forEach((file) =>
          formDataToSend.append("images", file)
        );
      } else {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/products`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      router.push("/admin/products");
    } catch (error) {
      console.error("Error creating product:", error);
    }
  };

  if (status === "loading") {
    return <p>Loading...</p>; // Show a loading state while session loads
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-4">Add New Product</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">
        <div className="mb-4">
          <label className="block font-semibold">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full border p-2 rounded"
            required
          >
            <option value="">Select a Subcategory</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label className="block font-semibold">Trending</label>
          <input
            type="checkbox"
            name="trending"
            checked={formData.trending}
            onChange={handleChange}
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold">Images</label>
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className="border p-2 rounded w-full"
          />
        </div>

        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Save Product
        </button>
      </form>
    </AdminLayout>
  );
}
