import Head from "next/head";
import TrendingProducts from "@/components/TrendingProducts";

export default function Home() {
  const handleAddToQuote = (product) => {
    console.log("Product added to quote:", product);
  };

  return (
    <>
      <Head>
        <title>My Store - Trending Products & Best Deals</title>
        <meta
          name="description"
          content="Explore the best trending products and get a quote instantly."
        />
        <meta
          name="keywords"
          content="trending products, best deals, quote, online store"
        />
        <meta
          property="og:title"
          content="My Store - Trending Products & Best Deals"
        />
        <meta
          property="og:description"
          content="Explore the best trending products and get a quote instantly."
        />
        <meta property="og:url" content="https://yourwebsite.com" />
        <meta property="og:image" content="/trending-products.jpg" />
      </Head>

      <div className="text-center mt-10">
        <h1 className="text-3xl font-bold">Welcome to My Store</h1>
        <p className="text-gray-600 mt-4">
          Browse our products and request a quote.
        </p>
      </div>

      {/* Trending Products Section with the required prop */}
      <TrendingProducts onAddToQuote={handleAddToQuote} />
    </>
  );
}
