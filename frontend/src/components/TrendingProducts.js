import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";

const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [addedToQuote, setAddedToQuote] = useState({});
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load trending products
  useEffect(() => {
    const fetchTrendingProducts = async () => {
      try {
        const API_BASE_URL = "http://localhost:5000";
        const response = await axios.get(
          `${API_BASE_URL}/api/products?trending=true`
        );
        setProducts(response.data);
      } catch (error) {
        console.error("Error fetching trending products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingProducts();
  }, []);

  // Load addedToQuote from localStorage when the component mounts
  useEffect(() => {
    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    const addedState = storedProducts.reduce((acc, product) => {
      acc[product._id] = true;
      return acc;
    }, {});
    setAddedToQuote(addedState);
  }, []);

  // Add product to quote & store in localStorage
  const handleAddToQuote = (product) => {
    setAddedToQuote((prev) => {
      const updatedState = { ...prev, [product._id]: true };
      localStorage.setItem("addedToQuote", JSON.stringify(updatedState)); // Persist state
      return updatedState;
    });

    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    if (!storedProducts.find((p) => p._id === product._id)) {
      const updatedProducts = [...storedProducts, { ...product, quantity: 1 }];
      localStorage.setItem("quoteProducts", JSON.stringify(updatedProducts));
    }
    // 🔥 Dispatch a "storage" event to update Navbar
    window.dispatchEvent(new Event("storage"));
  };

  const visibleProducts = showAll ? products : products.slice(0, 4);

  return (
    <div className="container mx-auto my-10 p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Trending Products</h2>
        {products.length > 4 && !showAll && (
          <button
            onClick={() => setShowAll(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Show All
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="bg-gray-200 animate-pulse h-64 rounded-lg"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {visibleProducts.length > 0 ? (
            visibleProducts.map((product) => (
              <div
                key={product._id}
                className="bg-white shadow-lg rounded-lg p-4 flex flex-col h-full"
              >
                <Link href={`/products/${product._id}`}>
                  <div className="overflow-hidden rounded-lg">
                    <img
                      src={product.images?.[0] || "/placeholder.jpg"}
                      alt={product.title}
                      className="w-full h-48 object-cover rounded-lg cursor-pointer hover:scale-110 transition"
                    />
                  </div>
                </Link>
                <h3 className="text-lg font-bold mt-2">{product.title}</h3>
                <p className="text-gray-600 mt-1 h-14 overflow-hidden">
                  {product.description
                    ? product.description.substring(0, 50) + "..."
                    : "No description available."}
                </p>
                <div className="mt-auto flex gap-2">
                  <button
                    className={`flex-1 px-4 py-2 border rounded-lg ${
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
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-4">
              No trending products available.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TrendingProducts;
