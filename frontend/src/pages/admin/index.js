import { useEffect } from "react";
import { useRouter } from "next/router";
import { useSession, signIn } from "next-auth/react";

export default function AdminHome() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/admin/dashboard"); // Redirect to Dashboard if already logged in
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="h-screen flex justify-center items-center bg-gray-900">
        <p className="text-white">Checking authentication...</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900">
      <div className="bg-gray-800 text-white p-8 rounded-lg shadow-lg text-center">
        <h2 className="text-2xl font-semibold mb-4">Admin Login</h2>
        <p className="text-gray-400 mb-6">Sign in to access the admin panel</p>
        <button
          onClick={() => signIn("google", { prompt: "select_account" })}
          className="bg-white text-gray-900 px-6 py-3 rounded-lg text-lg font-medium hover:bg-gray-200 transition duration-300"
        >
          Login with Google
        </button>
      </div>
    </div>
  );
}
