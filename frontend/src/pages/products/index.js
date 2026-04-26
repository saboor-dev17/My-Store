import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import Head from "next/head";

const ProductsPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedToQuote, setAddedToQuote] = useState({});

  useEffect(() => {
    const fetchProductsByCategory = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/products/by-category"
        );
        setCategories(response.data);
      } catch (error) {
        console.error("Error fetching categories with products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsByCategory();
  }, []);

  useEffect(() => {
    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    const addedState = storedProducts.reduce((acc, product) => {
      acc[product._id] = true;
      return acc;
    }, {});
    setAddedToQuote(addedState);
  }, []);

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

  return (
    <>
      <Head>
        <title>All Products | My Online Store</title>
        <meta
          name="description"
          content="Browse a wide selection of products categorized for your convenience. Find the best products and add them to your quote bucket."
        />
        <meta
          name="keywords"
          content="products, categories, online store, shopping"
        />
        <meta name="robots" content="index, follow" />
      </Head>
      <div className="container mx-auto my-10 p-4">
        <h2 className="text-3xl font-extrabold text-center mb-8">
          All Products
        </h2>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div
                key={index}
                className="bg-gray-200 animate-pulse h-64 rounded-lg"
              />
            ))}
          </div>
        ) : (
          categories.map((parentCategory) => {
            const allProducts = parentCategory.subcategories.flatMap(
              (subcategory) => subcategory.products
            );

            return (
              <div key={parentCategory._id} className="mb-10">
                <div className="flex justify-between items-center bg-gray-100 p-4 rounded-lg shadow">
                  <h2 className="text-2xl font-bold">{parentCategory.name}</h2>
                  {allProducts.length > 4 && (
                    <Link href={`/products/parent/${parentCategory._id}`}>
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                        See All
                      </button>
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-4">
                  {allProducts.length > 0 ? (
                    allProducts.slice(0, 4).map((product) => (
                      <div
                        key={product._id}
                        className="bg-white shadow-lg rounded-lg p-4 flex flex-col h-full"
                      >
                        <Link href={`/products/${product._id}`}>
                          <div className="overflow-hidden rounded-lg">
                            <img
                              src={product.images?.[0] || "/placeholder.jpg"}
                              alt={product.title}
                              className="w-full h-48 object-cover rounded-lg cursor-pointer transition-transform duration-300 ease-in-out hover:scale-110"
                            />
                          </div>
                        </Link>
                        <h3 className="text-lg font-bold mt-2">
                          {product.title}
                        </h3>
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
                              !addedToQuote[product._id] &&
                              handleAddToQuote(product)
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
              </div>
            );
          })
        )}
      </div>
    </>
  );
};

export default ProductsPage;
