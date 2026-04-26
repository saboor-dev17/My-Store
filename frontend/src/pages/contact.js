import Head from "next/head";
import { FaEnvelope, FaPhone, FaMapMarkerAlt } from "react-icons/fa";

export default function Contact() {
  return (
    <>
      <Head>
        <title>Contact Us - Your Store</title>
        <meta
          name="description"
          content="Get in touch with Your Store for inquiries and support."
        />
      </Head>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 p-6">
        <div className="bg-white shadow-2xl rounded-2xl p-10 max-w-lg w-full text-center">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-6">
            Contact Us
          </h1>
          <p className="text-lg text-gray-700 mb-6">
            Have questions? We're here to help!
          </p>

          {/* Contact Info */}
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-3 hover:scale-105 transition-transform">
              <FaEnvelope className="text-red-500 text-2xl" />
              <p className="text-gray-800 text-lg font-semibold">
                support@yourstore.com
              </p>
            </div>
            <div className="flex items-center justify-center space-x-3 hover:scale-105 transition-transform">
              <FaPhone className="text-blue-500 text-2xl" />
              <p className="text-gray-800 text-lg font-semibold">
                +1 234 567 890
              </p>
            </div>
            <div className="flex items-center justify-center space-x-3 hover:scale-105 transition-transform">
              <FaMapMarkerAlt className="text-green-500 text-2xl" />
              <p className="text-gray-800 text-lg font-semibold">
                123 Market Street, City, Country
              </p>
            </div>
          </div>

          {/* Contact Button */}
          <a
            href="mailto:support@yourstore.com"
            className="mt-6 inline-block bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105"
          >
            Send Us an Email
          </a>
        </div>
      </div>
    </>
  );
}
