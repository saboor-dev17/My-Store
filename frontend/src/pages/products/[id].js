import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import Head from "next/head";

const ProductDetails = () => {
  const router = useRouter();
  const { id } = router.query;
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [addedToQuote, setAddedToQuote] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchProduct = async () => {
        try {
          const response = await axios.get(
            `http://localhost:5000/api/products/${id}`
          );
          setProduct(response.data);
          setMainImage(response.data.images?.[0] || "/placeholder.jpg");
        } catch (error) {
          console.error("Error fetching product details:", error);
        }
      };
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    setAddedToQuote(storedProducts.some((p) => p._id === id));
  }, [id]);

  const handleAddToQuote = () => {
    if (!product) return;
    setAddedToQuote(true);
    const storedProducts =
      JSON.parse(localStorage.getItem("quoteProducts")) || [];
    if (!storedProducts.find((p) => p._id === product._id)) {
      const updatedProducts = [...storedProducts, { ...product, quantity: 1 }];
      localStorage.setItem("quoteProducts", JSON.stringify(updatedProducts));
    }
    window.dispatchEvent(new Event("storage"));
  };

  if (!product) {
    return <p className="text-center mt-10">Loading product details...</p>;
  }

  return (
    <div className="container mx-auto my-10 p-4">
      {/* ✅ SEO Head Section */}
      <Head>
        <title>{product.title} - Buy & Get Quotes | My Store</title>
        <meta name="description" content={product.description} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`http://localhost:3000/products/${id}`} />

        {/* Open Graph Meta Tags (for social sharing) */}
        <meta property="og:title" content={product.title} />
        <meta property="og:description" content={product.description} />
        <meta property="og:image" content={mainImage} />
        <meta
          property="og:url"
          content={`http://localhost:3000/products/${id}`}
        />
        <meta property="og:type" content="product" />

        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={product.title} />
        <meta name="twitter:description" content={product.description} />
        <meta name="twitter:image" content={mainImage} />

        {/* Structured Data (Schema.org) for better SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org/",
              "@type": "Product",
              name: product.title,
              description: product.description,
              image: mainImage,
              url: `http://localhost:3000/products/${id}`,
            }),
          }}
        />
      </Head>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Image Section */}
        <div>
          <img
            src={mainImage}
            alt={product.title}
            className="w-full h-96 object-cover rounded-lg shadow-md"
          />
          <div className="flex mt-4 space-x-2 overflow-x-auto">
            {product.images.map((img, index) => (
              <img
                key={index}
                src={img} // Cloudinary image
                alt={`Thumbnail ${index + 1}`}
                className="w-20 h-20 object-cover rounded-md cursor-pointer border border-gray-300 hover:border-blue-500"
                onClick={() => setMainImage(img)}
              />
            ))}
          </div>
        </div>

        {/* Product Details Section */}
        <div>
          <h2 className="text-3xl font-bold">{product.title}</h2>
          <p className="text-gray-600 mt-2">{product.description}</p>
          <button
            className={`mt-2 px-4 py-2 border rounded-lg ${
              addedToQuote
                ? "bg-green-600 text-white border-green-600 cursor-default"
                : "border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
            }`}
            onClick={handleAddToQuote}
            disabled={addedToQuote}
          >
            {addedToQuote ? "Added to Quote Bucket" : "Add to Quote Bucket"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
