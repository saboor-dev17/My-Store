import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react"; // ✅ Import authentication hook
import axios from "axios";

const QuoteDetails = () => {
  const { data: session, status } = useSession(); // ✅ Check authentication
  const router = useRouter();
  const { id } = router.query;

  const [quote, setQuote] = useState(null);
  const [quoteStatus, setQuoteStatus] = useState(""); // ✅ Renamed to avoid conflict
  const [priceDetails, setPriceDetails] = useState([]);
  const [adminMessage, setAdminMessage] = useState("");
  const [totalShipping, setTotalShipping] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ✅ Redirect to login if not authenticated
    if (status === "loading") return; // Wait for session status to load
    if (status === "unauthenticated") {
      router.push("/admin"); // Redirect to login page
      return;
    }

    if (id) fetchQuoteDetails();
  }, [id, status]);

  const fetchQuoteDetails = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:5000/api/admin/quotes/${id}`
      );

      console.log("Fetched Data:", data); // Debugging log

      setQuote(data);
      setQuoteStatus(data.status || "Pending"); // ✅ Use renamed variable

      // ✅ Set prices directly from `products` array
      setPriceDetails(
        data.products.map((p) => ({
          product: p.product._id,
          price: p.price !== undefined ? p.price : "", // ✅ Ensure undefined is not assigned
        }))
      );

      setAdminMessage(data.adminMessage || "");
      setTotalShipping(
        data.totalShipping !== undefined ? data.totalShipping : ""
      );

      setLoading(false);
    } catch (error) {
      console.error("Error fetching quote details", error);
      setLoading(false);
    }
  };

  const handlePriceChange = (index, value) => {
    const updatedPrices = [...priceDetails];
    updatedPrices[index].price = value;
    updatedPrices[index].dateUpdated = new Date(); // Automatically set update time
    setPriceDetails(updatedPrices);
  };

  const handleUpdate = async () => {
    try {
      if (quoteStatus === "Responded") {
        if (priceDetails.some((p) => p.price === "")) {
          alert("Please enter a price for all products before responding.");
          return;
        }
        if (!totalShipping) {
          alert("Please enter the total shipping cost before responding.");
          return;
        }
      }

      const payload = { status: quoteStatus, adminMessage }; // ✅ Use renamed variable

      if (quoteStatus !== "Rejected") {
        if (priceDetails.some((p) => p.price !== "")) {
          payload.priceDetails = priceDetails;
        }
        if (totalShipping) payload.totalShipping = totalShipping;
      }

      await axios.put(`http://localhost:5000/api/admin/quotes/${id}`, payload);
      alert("Quote updated successfully!");
      router.push("/admin/quotes");
    } catch (error) {
      console.error("Error updating quote", error.response?.data || error);
    }
  };

  const handleDownloadCSV = () => {
    if (!quote) return;

    // Prepare CSV content
    let csvContent = "data:text/csv;charset=utf-8,";

    // 🟢 1. Add Client Details
    csvContent += `Client Information\n`;
    csvContent += `Name,${quote.userName}\n`;
    csvContent += `Email,${quote.email}\n`;
    csvContent += `Phone,${quote.phone}\n`;
    csvContent += `Address,"${quote.address}, ${quote.city}, ${quote.state}, ${quote.country}"\n`;
    csvContent += `Message,"${quote.message || "No message provided"}"\n\n`;

    // 🟢 2. Add Product Details
    csvContent += `Product Name,Description,Quantity,Price\n`;
    quote.products.forEach((p, index) => {
      const price = priceDetails[index]?.price || "N/A";
      csvContent += `"${p.product.title}","${p.product.description}",${p.quantity},${price}\n`;
    });

    // Convert CSV content to a downloadable file
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Quote_${quote._id}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ✅ Show loading message while checking authentication
  if (status === "loading") {
    return <p className="text-center text-xl">Loading...</p>;
  }

  if (loading) return <p className="text-center text-xl">Loading...</p>;
  if (!quote) return <p className="text-center text-xl">Quote not found</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Quote Details</h1>

      <div className="border p-4 mb-4">
        <h2 className="text-lg font-semibold">Customer Information</h2>
        <p>
          <strong>Name:</strong> {quote.userName}
        </p>
        <p>
          <strong>Email:</strong> {quote.email}
        </p>
        <p>
          <strong>Phone:</strong> {quote.phone}
        </p>
        <p>
          <strong>Address:</strong> {quote.address}, {quote.city}, {quote.state}
          , {quote.country}
        </p>
        <p>
          <strong>Message:</strong> {quote.message || "No message provided"}
        </p>
      </div>

      <div className="border p-4 mb-4">
        <h2 className="text-lg font-semibold">Products Requested</h2>
        {quote.products.map((p, index) => (
          <div key={p.product._id} className="border p-2 mb-2">
            <p>
              <strong>Product:</strong> {p.product.title}
            </p>
            <p>
              <strong>Description:</strong> {p.product.description}
            </p>
            <p>
              <strong>Quantity:</strong> {p.quantity}
            </p>
            {p.product.images.length > 0 && (
              <img
                src={p.product.images[0]} // Directly use the Cloudinary URL
                alt={p.product.title}
                className="w-32 h-32 mt-2 object-cover rounded-lg"
              />
            )}

            <input
              type="number"
              placeholder="Enter price per item in $"
              value={priceDetails[index]?.price || ""}
              onChange={(e) => handlePriceChange(index, e.target.value)}
              className="border p-2 w-full mt-2"
            />
          </div>
        ))}
      </div>

      <div className="border p-4 mb-4">
        <h2 className="text-lg font-semibold">Total Shipping</h2>
        <input
          type="number"
          placeholder="Enter total shipping cost"
          value={totalShipping}
          onChange={(e) => setTotalShipping(e.target.value)}
          className="border p-2 w-full"
        />
      </div>

      <div className="border p-4 mb-4">
        <h2 className="text-lg font-semibold">Update Status</h2>
        <select
          value={quoteStatus} // ✅ Use renamed variable
          onChange={(e) => setQuoteStatus(e.target.value)} // ✅ Use renamed variable
          className="border p-2 w-full"
          disabled={quote.status === "Responded"} // Disable editing
        >
          <option value="Pending">Pending</option>
          <option value="Responded">Responded</option>
          <option value="Rejected">Rejected</option>
        </select>

        <textarea
          placeholder="Admin message (optional)"
          value={adminMessage}
          onChange={(e) => setAdminMessage(e.target.value)}
          className="border p-2 w-full mt-2"
          rows="3"
          disabled={quote.status === "Responded"} // Disable if responded
        ></textarea>

        <button
          onClick={handleUpdate}
          className={`px-4 py-2 mt-2 ${
            quote.status === "Responded"
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-500 text-white"
          }`}
          disabled={quote.status === "Responded"} // Disable button if responded
        >
          Update Quote
        </button>
        <button
          onClick={handleDownloadCSV}
          className="bg-green-500 text-white px-4 py-2 mt-2 ml-2"
        >
          Download CSV
        </button>
      </div>

      <button
        onClick={() => router.push("/admin/quotes")}
        className="bg-gray-500 text-white px-4 py-2"
      >
        Back to Quotes
      </button>
    </div>
  );
};

export default QuoteDetails;
