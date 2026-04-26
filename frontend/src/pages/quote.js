import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import ReCAPTCHA from "react-google-recaptcha";

const QuotePage = () => {
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    userName: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    country: "",
    message: "",
  });
  const [captchaToken, setCaptchaToken] = useState(""); // ✅ reCAPTCHA State
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    setProducts(storedProducts);
  }, []);

  const updateQuantity = (productId, quantity) => {
    const updatedProducts = products.map((product) =>
      product._id === productId ? { ...product, quantity } : product
    );
    setProducts(updatedProducts);
    localStorage.setItem("quoteProducts", JSON.stringify(updatedProducts));
  };

  const removeProduct = (productId) => {
    const updatedProducts = products.filter(
      (product) => product._id !== productId
    );
    setProducts(updatedProducts);
    localStorage.setItem("quoteProducts", JSON.stringify(updatedProducts));
    // 🔥 Manually dispatch a "storage" event to notify Navbar
    window.dispatchEvent(new Event("storage"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    if (products.length === 0) {
      setErrorMessage("No products in quote request.");
      setLoading(false);
      return;
    }

    if (!captchaToken) {
      setErrorMessage("Please complete the CAPTCHA.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post("http://localhost:5000/api/quotes", {
        ...formData,
        products: products.map((p) => ({
          product: p._id,
          quantity: p.quantity,
        })),
        captchaToken, // ✅ Send reCAPTCHA token to backend
      });

      setSuccessMessage(response.data.message);
      setProducts([]);
      localStorage.removeItem("quoteProducts");
      window.dispatchEvent(new Event("storage"));

      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (error) {
      if (error.response?.data?.duplicateProducts) {
        const duplicateProductIds = error.response.data.duplicateProducts;
        const duplicateProductNames = products
          .filter((p) => duplicateProductIds.includes(p._id))
          .map((p) => p.title)
          .join(", ");

        setErrorMessage(
          `These products are already in your pending quote: ${duplicateProductNames}`
        );
      } else {
        setErrorMessage(
          error.response?.data?.error || "Failed to submit quote request."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto my-10 p-4">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Quote Request</h2>

      {successMessage && <p className="text-green-600">{successMessage}</p>}
      {errorMessage && <p className="text-red-600">{errorMessage}</p>}

      {products.length > 0 ? (
        <div className="bg-white shadow-lg rounded-lg p-6">
          <h3 className="text-lg font-bold mb-4">Selected Products</h3>
          <div className="space-y-4">
            {products.map((product) => (
              <div
                key={product._id}
                className="flex justify-between items-center border-b pb-4"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.images?.[0] || "/placeholder.jpg"}
                    alt={product.title}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div>
                    <h4 className="font-semibold">{product.title}</h4>
                    <p className="text-sm text-gray-600">
                      {product.description.substring(0, 50)}...
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    value={product.quantity}
                    min="1"
                    onChange={(e) =>
                      updateQuantity(product._id, Number(e.target.value))
                    }
                    className="w-16 border rounded px-2 py-1"
                  />
                  <button
                    onClick={() => removeProduct(product._id)}
                    className="text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-gray-600">No products added to quote.</p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 bg-white shadow-lg rounded-lg p-6"
      >
        <h3 className="text-lg font-bold mb-4">Your Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Full Name"
            value={formData.userName}
            onChange={(e) =>
              setFormData({ ...formData, userName: e.target.value })
            }
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="text"
            placeholder="Phone"
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: Number(e.target.value) || "" })
            }
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="text"
            placeholder="Address"
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="text"
            placeholder="City"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="text"
            placeholder="State"
            value={formData.state}
            onChange={(e) =>
              setFormData({ ...formData, state: e.target.value })
            }
            className="border p-2 rounded w-full"
            required
          />
          <input
            type="text"
            placeholder="Country"
            value={formData.country}
            onChange={(e) =>
              setFormData({ ...formData, country: e.target.value })
            }
            className="border p-2 rounded w-full"
            required
          />
        </div>
        <textarea
          placeholder="Additional Message (Optional)"
          value={formData.message}
          onChange={(e) =>
            setFormData({ ...formData, message: e.target.value })
          }
          className="border p-2 rounded w-full mt-4"
          rows="3"
        />
        {/* ✅ Google reCAPTCHA */}
        <div className="mt-4">
          <ReCAPTCHA
            sitekey="6LelueQqAAAAAOjR8DEsMzeju6f3k-phWa3C1mBA"
            onChange={(token) => setCaptchaToken(token)}
          />
        </div>
        <button
          type="submit"
          className="w-full mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Quote Request"}
        </button>
      </form>
    </div>
  );
};

export default QuotePage;
