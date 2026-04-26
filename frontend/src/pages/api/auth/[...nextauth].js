import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import axios from "axios";

export default NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          prompt: "select_account", // ✅ Forces Google to always show account selection
          access_type: "offline", // ✅ Ensures refresh token works properly
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/google-login`,
          { email: user.email }
        );

        if (!response.data.exists) {
          return false;
        }

        console.log(
          "User signed in, received token:",
          response.data.token,
          "Role:",
          response.data.role
        );

        // ✅ Ensure role and token are correctly assigned
        user.role = response.data.role || "admin";
        user.token = response.data.token;

        return true;
      } catch (error) {
        console.error("Error during login:", error);
        return false;
      }
    },

    async jwt({ token, user }) {
      console.log("JWT Callback - Before:", token);

      if (user) {
        token.role = user.role || "admin";
        token.accessToken = user.token; // ✅ Ensure token is passed correctly
      }

      console.log("JWT Callback - After:", token);
      return token;
    },

    async session({ session, token }) {
      console.log("Session Callback - Before:", session);

      // ✅ Ensure session includes the role and token
      session.user = {
        ...session.user,
        role: token.role,
        token: token.accessToken,
      };

      console.log("Session Callback - After:", session);
      return session;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
});
