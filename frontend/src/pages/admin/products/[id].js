import { useState, useEffect } from "react";
import { useSession } from "next-auth/react"; // ✅ Import authentication hook
import { useRouter } from "next/router";
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";

export default function EditProduct() {
  const { data: session, status } = useSession(); // ✅ Check authentication
  const router = useRouter();
  const { id } = router.query;

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    trending: false,
    images: [],
  });
  const [existingImages, setExistingImages] = useState([]);

  useEffect(() => {
    // ✅ Redirect to login if not authenticated
    if (status === "loading") return; // Wait for session status to load
    if (status === "unauthenticated") {
      router.push("/admin"); // Redirect to login page
      return;
    }

    if (!id) return;

    const fetchProduct = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/admin/products/${id}`
        );

        setFormData({
          title: data.title,
          description: data.description,
          category: data.category ? data.category._id : "",
          trending: data.trending,
          images: [],
        });

        setExistingImages(data.images);
      } catch (error) {
        console.error("Error fetching product:", error);
      }
    };

    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:5000/api/admin/categories"
        );
        setCategories(data.filter((cat) => cat.parentCategory));
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchProduct();
    fetchCategories();
  }, [id, status]);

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

  const handleImageDelete = async (imageUrl) => {
    try {
      await axios.delete(
        `http://localhost:5000/api/admin/products/${id}/images`,
        {
          data: { imageUrl },
        }
      );

      const updatedImages = existingImages.filter((img) => img !== imageUrl);
      setExistingImages(updatedImages);

      setFormData((prevFormData) => ({
        ...prevFormData,
        existingImages: updatedImages,
      }));
    } catch (error) {
      console.error("Error deleting image:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();

    if (existingImages.length > 0) {
      formDataToSend.append("existingImages", JSON.stringify(existingImages));
    }

    if (formData.images.length > 0) {
      formData.images.forEach((file) => formDataToSend.append("images", file));
    }

    Object.keys(formData).forEach((key) => {
      if (key !== "images" && key !== "existingImages") {
        formDataToSend.append(key, formData[key]);
      }
    });

    try {
      await axios.put(
        `http://localhost:5000/api/admin/products/${id}`,
        formDataToSend,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      router.push("/admin/products");
    } catch (error) {
      console.error("Error updating product:", error);
    }
  };

  // ✅ Show loading message while checking authentication
  if (status === "loading") {
    return <p>Loading...</p>;
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold mb-4">Edit Product</h1>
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
          <label className="block font-semibold">Existing Images</label>
          <div className="flex flex-wrap gap-2">
            {existingImages.map((img, index) => (
              <div key={index} className="relative">
                <img
                  src={img}
                  alt="Product"
                  className="w-24 h-24 object-cover border"
                />
                <button
                  type="button"
                  onClick={() => handleImageDelete(img)}
                  className="absolute top-0 right-0 bg-red-500 text-white p-1 text-xs"
                >
                  X
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block font-semibold">Upload New Images</label>
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className="border p-2 rounded w-full"
          />
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Update Product
        </button>
      </form>
    </AdminLayout>
  );
}
