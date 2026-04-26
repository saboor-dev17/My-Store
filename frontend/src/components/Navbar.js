import { useState, useEffect } from "react";
import Link from "next/link";
import { FaHeart, FaBars, FaTimes } from "react-icons/fa";

const Navbar = () => {
  const [quoteItems, setQuoteItems] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const loadQuotes = () => {
      const storedQuotes =
        JSON.parse(localStorage.getItem("quoteProducts")) || [];
      setQuoteItems(storedQuotes);
    };

    // Initial load
    loadQuotes();

    // 🔥 Listen for changes in localStorage
    window.addEventListener("storage", loadQuotes);

    return () => window.removeEventListener("storage", loadQuotes);
  }, []);

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/">
          <h1 className="text-xl font-bold cursor-pointer">My Store</h1>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-6">
          <Link href="/products" className="hover:underline">
            Products
          </Link>
          <Link href="/about" className="hover:underline">
            About Us
          </Link>
          <Link href="/contact" className="hover:underline">
            Contact Us
          </Link>

          {/* Heart Icon for Quotes */}
          <Link href="/quote" className="relative">
            <FaHeart
              className={`text-2xl transition ${
                quoteItems.length > 0 ? "text-red-500" : "text-gray-400"
              }`}
            />
            {quoteItems.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                {quoteItems.length}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-2xl focus:outline-none"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMenuOpen && (
        <div className="md:hidden flex flex-col items-center space-y-4 mt-4 bg-gray-700 p-4 rounded-lg">
          <Link
            href="/products"
            className="hover:underline"
            onClick={() => setIsMenuOpen(false)}
          >
            Products
          </Link>
          <Link
            href="/about"
            className="hover:underline"
            onClick={() => setIsMenuOpen(false)}
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className="hover:underline"
            onClick={() => setIsMenuOpen(false)}
          >
            Contact Us
          </Link>

          {/* Heart Icon for Quotes */}
          <Link
            href="/quote"
            className="relative"
            onClick={() => setIsMenuOpen(false)}
          >
            <FaHeart
              className={`text-2xl transition ${
                quoteItems.length > 0 ? "text-red-500" : "text-gray-400"
              }`}
            />
            {quoteItems.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                {quoteItems.length}
              </span>
            )}
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
