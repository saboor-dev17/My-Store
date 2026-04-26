import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/router"; // Import useRouter
import AdminLayout from "@/admin/layout/AdminLayout";
import axios from "axios";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter(); // Router instance for redirection
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // If session is null & status is "unauthenticated", redirect to login
    if (status === "unauthenticated") {
      router.replace("/admin"); // Redirect to login page
    }

    const fetchStats = async () => {
      if (!session?.user?.token) return;

      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/quotes/dashboard-stats`,
          {
            headers: {
              Authorization: `Bearer ${session.user.token}`,
            },
          }
        );

        setStats(response.data);
      } catch (err) {
        console.error("Error fetching stats:", err);
        setError("Failed to load statistics");
      } finally {
        setLoading(false);
      }
    };

    if (session) fetchStats();
  }, [session, status, router]); // Include router in dependencies

  return (
    <AdminLayout>
      <div className="p-6">
        {loading && <p>Loading statistics...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {stats && (
          <>
            {/* Statistics Section */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                title="Total Quotes"
                value={stats.totalQuotes}
                color="bg-gray-100"
              />
              <StatCard
                title="Pending Quotes"
                value={stats.pendingQuotes}
                color="bg-yellow-100"
              />
              <StatCard
                title="Responded Quotes"
                value={stats.respondedQuotes}
                color="bg-green-100"
              />
              <StatCard
                title="Rejected Quotes"
                value={stats.rejectedQuotes}
                color="bg-red-100"
              />
              <StatCard
                title="Quotes Today"
                value={stats.quotesReceivedToday}
                color="bg-blue-100"
              />
            </div>

            {/* Top Requested Products Section */}
            <h2 className="text-xl font-bold mt-6">Top Requested Products</h2>
            <ul className="mt-2 border border-gray-200 rounded-lg p-4 bg-white">
              {stats.mostRequestedProducts.length > 0 ? (
                stats.mostRequestedProducts.map((product) => (
                  <li
                    key={product.productId}
                    className="flex items-center gap-4 p-2 border-b last:border-none"
                  >
                    {/* Product Image */}
                    <img
                      src={
                        product.images?.[0]
                          ? product.images[0] // Directly use the Cloudinary URL
                          : "/placeholder.png" // Fallback if no image exists
                      }
                      alt={product.title}
                      className="w-32 h-32 mt-2 object-cover rounded-lg"
                    />
                    {/* Product Details */}
                    <div>
                      <p className="font-semibold">{product.title}</p>
                      <p className="text-gray-600">{product.count} requests</p>
                    </div>
                  </li>
                ))
              ) : (
                <p>No products requested yet.</p>
              )}
            </ul>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

const StatCard = ({ title, value, color }) => (
  <div className={`p-4 ${color} rounded-lg shadow text-center`}>
    <h2 className="text-lg font-semibold">{title}</h2>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);
