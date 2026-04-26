import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

export default function AdminLayout({ children }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    const validateAdmin = async () => {
      if (status === "authenticated" && session?.user?.token) {
        try {
          const response = await axios.get(
            `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/get-all-admins`,
            {
              headers: {
                Authorization: `Bearer ${session.user.token}`,
              },
            }
          );

          // Check if the logged-in user's email exists in the admin list
          const isAdminStillValid = response.data.some(
            (admin) => admin.email === session.user.email
          );

          if (!isAdminStillValid) {
            alert("Your admin access has been revoked.");
            await signOut({ redirect: false }); // Prevent default redirection
            router.replace("/admin"); // Redirect to login
          }
        } catch (error) {
          console.error("Error verifying admin:", error);
          await signOut({ redirect: false });
          router.replace("/admin");
        } finally {
          setIsVerifying(false);
        }
      } else {
        setIsVerifying(false);
      }
    };

    validateAdmin();
  }, [session, status, router]);

  if (status === "loading" || isVerifying) {
    return (
      <div className="h-screen flex justify-center items-center bg-gray-900">
        <p className="text-white">Verifying admin access...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-4">{children}</main>
      </div>
    </div>
  );
}
