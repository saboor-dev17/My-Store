import Head from "next/head";

export default function About() {
  return (
    <>
      <Head>
        <title>About Us - Your Store</title>
        <meta
          name="description"
          content="Learn more about Your Store and our commitment to quality products."
        />
      </Head>
      <div className="container mx-auto px-6 py-12 text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6">
          About <span className="text-blue-600">Us</span>
        </h1>

        <p className="text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
          Welcome to <span className="font-semibold">Your Store</span>! We are
          passionate about delivering high-quality products while providing an
          unparalleled shopping experience. Our mission is to bring you the
          **best** with **integrity** and **excellence**.
        </p>

        {/* Image Section */}
        <div className="mt-10 flex justify-center">
          <img
            src="/about.webp"
            alt="About Us"
            className="rounded-2xl shadow-lg w-full max-w-3xl transition-transform transform hover:scale-105"
          />
        </div>

        {/* Our Values Section */}
        <div className="mt-12 grid md:grid-cols-3 gap-8">
          <div className="bg-white shadow-lg rounded-lg p-6 hover:shadow-xl transition">
            <h2 className="text-xl font-bold text-blue-600">
              Quality Products
            </h2>
            <p className="text-gray-600 mt-2">
              We handpick only the finest items to ensure top-notch quality for
              our customers.
            </p>
          </div>
          <div className="bg-white shadow-lg rounded-lg p-6 hover:shadow-xl transition">
            <h2 className="text-xl font-bold text-blue-600">
              Customer Satisfaction
            </h2>
            <p className="text-gray-600 mt-2">
              Our priority is to provide a seamless and satisfying shopping
              experience.
            </p>
          </div>
          <div className="bg-white shadow-lg rounded-lg p-6 hover:shadow-xl transition">
            <h2 className="text-xl font-bold text-blue-600">
              Trust & Integrity
            </h2>
            <p className="text-gray-600 mt-2">
              We believe in honesty and transparency in all our business
              dealings.
            </p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="mt-12">
          <p className="text-lg text-gray-800 font-semibold">
            Want to explore our latest collections?
          </p>
          <a
            href="/products"
            className="mt-4 inline-block bg-blue-600 text-white text-lg font-medium px-6 py-3 rounded-full shadow-md hover:bg-blue-700 transition"
          >
            Browse Products
          </a>
        </div>
      </div>
    </>
  );
}
