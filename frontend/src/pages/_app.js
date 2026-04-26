import { SessionProvider } from "next-auth/react";
import Layout from "@/components/Layout";
import Head from "next/head";
import "@/styles/globals.css";

function MyApp({ Component, pageProps }) {
  return (
    <SessionProvider session={pageProps.session}>
      <Head>
        {/* Global SEO Meta Tags */}
        <title>My Store - Buy & Get Quotes</title>
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="http://localhost:3000" />{" "}
        {/* update it with actual domain after deployment */}
        <meta
          name="description"
          content="Discover top-quality products and request a quote easily."
        />
        <meta
          name="keywords"
          content="online store, buy, get quote, products, ecommerce"
        />
        <meta name="Harman" content="My Store" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Open Graph Meta Tags (for social media sharing) */}
        <meta property="og:title" content="My Store - Buy & Get Quotes" />
        <meta
          property="og:description"
          content="Discover top-quality products and request a quote easily."
        />
        <meta property="og:image" content="/logo.png" />
        <meta property="og:url" content="https://yourwebsite.com" />
        <meta property="og:type" content="website" />
        {/* Twitter Card Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="My Store - Buy & Get Quotes" />
        <meta
          name="twitter:description"
          content="Discover top-quality products and request a quote easily."
        />
        <meta name="twitter:image" content="/logo.png" />
      </Head>
      <SessionProvider session={pageProps.session}>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </SessionProvider>
    </SessionProvider>
  );
}

export default MyApp;
