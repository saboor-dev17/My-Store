import Link from "next/link";
import { signOut } from "next-auth/react";

const handleLogout = () => {
  signOut({ callbackUrl: "/admin" }); // Redirect to login page
};

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen bg-gray-900 text-white p-5">
      <ul>
        <li>
          <Link
            href="/admin/dashboard"
            className="block py-2 hover:bg-gray-700 px-3 rounded"
          >
            Dashboard
          </Link>
        </li>
        <li>
          <Link
            href="/admin/products"
            className="block py-2 hover:bg-gray-700 px-3 rounded"
          >
            Products
          </Link>
        </li>
        <li>
          <Link
            href="/admin/categories"
            className="block py-2 hover:bg-gray-700 px-3 rounded"
          >
            Categories
          </Link>
        </li>
        <li>
          <Link
            href="/admin/quotes"
            className="block py-2 hover:bg-gray-700 px-3 rounded"
          >
            Quotes
          </Link>
        </li>
        <li>
          <Link
            href="/admin/admins"
            className="block py-2 hover:bg-gray-700 px-3 rounded"
          >
            Admin
          </Link>
        </li>
        <li>
          <button
            onClick={handleLogout}
            className="w-full text-left block py-2 hover:bg-red-600 px-3 rounded"
          >
            Logout
          </button>
        </li>
      </ul>
    </aside>
  );
}
