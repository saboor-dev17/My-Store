import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import Link from "next/link";

const ParentCategoryPage = () => {
  const router = useRouter();
  const { id } = router.query;

  const [parentCategoryName, setParentCategoryName] = useState("");
  const [products, setProducts] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [addedToQuote, setAddedToQuote] = useState({});

  useEffect(() => {
    if (!id) return;

    const fetchCategoryProducts = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/products/parent/${id}`
        );
        setParentCategoryName(response.data.parentCategoryName);
        setSubcategories(response.data.subcategories);
        setProducts(response.data.products);
      } catch (error) {
        console.error("Error fetching parent category products:", error);
      }
    };

    fetchCategoryProducts();
  }, [id]);

  useEffect(() => {
    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    const addedState = storedProducts.reduce((acc, product) => {
      acc[product._id] = true;
      return acc;
    }, {});
    setAddedToQuote(addedState);
  }, []);

  const handleSubcategoryChange = async (subcategoryId) => {
    setSelectedSubcategory(subcategoryId);

    if (!subcategoryId) {
      const response = await axios.get(
        `http://localhost:5000/api/products/parent/${id}`
      );
      setProducts(response.data.products);
      return;
    }

    try {
      const response = await axios.get(
        `http://localhost:5000/api/products/subcategory/${subcategoryId}`
      );
      setProducts(response.data.products);
    } catch (error) {
      console.error("Error fetching products by subcategory:", error);
    }
  };

  const handleAddToQuote = (product) => {
    setAddedToQuote((prev) => {
      const updatedState = { ...prev, [product._id]: true };
      localStorage.setItem("addedToQuote", JSON.stringify(updatedState));
      return updatedState;
    });

    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    if (!storedProducts.find((p) => p._id === product._id)) {
      const updatedProducts = [...storedProducts, { ...product, quantity: 1 }];
      localStorage.setItem("quoteProducts", JSON.stringify(updatedProducts));
    }
    window.dispatchEvent(new Event("storage"));
  };

  if (!parentCategoryName)
    return <p className="text-center my-10">Loading...</p>;

  return (
    <div className="container mx-auto my-10 p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">
          {parentCategoryName} - All Products
        </h2>
        <Link href="/products">
          <button className="px-4 py-2 bg-gray-500 text-white rounded-lg">
            Back to All Products
          </button>
        </Link>
      </div>

      <div className="mb-6">
        <label className="block font-semibold mb-2">
          Filter by Subcategory:
        </label>
        <select
          value={selectedSubcategory}
          onChange={(e) => handleSubcategoryChange(e.target.value)}
          className="border p-2 rounded-lg w-full"
        >
          <option value="">All Products</option>
          {subcategories.map((sub) => (
            <option key={sub._id} value={sub._id}>
              {sub.name}
            </option>
          ))}
        </select>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white shadow-lg rounded-lg p-4 flex flex-col h-full"
            >
              <Link href={`/products/${product._id}`}>
                <img
                  src={product.images?.[0] || "/placeholder.jpg"}
                  alt={product.title}
                  className="w-full h-48 object-cover rounded-lg cursor-pointer transition-transform duration-300 hover:scale-110"
                />
              </Link>
              <h3 className="text-lg font-bold mt-2">{product.title}</h3>

              <p className="text-gray-600 mt-1 h-14 overflow-hidden">
                {product.description
                  ? product.description.substring(0, 50) + "..."
                  : "No description available."}
              </p>

              <div className="mt-auto">
                <button
                  className={`w-full px-4 py-2 border rounded-lg ${
                    addedToQuote[product._id]
                      ? "bg-green-600 text-white border-green-600 cursor-default"
                      : "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                  }`}
                  onClick={() =>
                    !addedToQuote[product._id] && handleAddToQuote(product)
                  }
                  disabled={addedToQuote[product._id]}
                >
                  {addedToQuote[product._id]
                    ? "Added to Quote Bucket"
                    : "Add to Quote Bucket"}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center">No products available.</p>
      )}
    </div>
  );
};

export default ParentCategoryPage;
