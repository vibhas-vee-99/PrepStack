import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { dark } from "@clerk/themes";

const inter = Inter({ subsets: ["latin"] });

const deploymentHost = process.env.VERCEL_ENV === "production"
  ? "getprepstack.vercel.app"
  : process.env.VERCEL_URL;

export const metadata = {
  metadataBase: new URL(deploymentHost ? `https://${deploymentHost}` : `http://localhost:${process.env.PORT || 3100}`),
  title: "PrepStack | AI Career Coach",
  description: "Build your resume, tailor a cover letter and practice interviews with PrepStack, your AI career coach.",
  applicationName: "PrepStack",
  openGraph: { siteName: "PrepStack", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      localization={{
        signIn: {
          start: {
            title: "Sign in to PrepStack",
            titleCombined: "Sign in to PrepStack",
          },
        },
        signUp: {
          start: {
            title: "Join PrepStack",
            titleCombined: "Join PrepStack",
          },
        },
      }}
      appearance={{
        baseTheme: dark,
        variables: { fontFamily: inter.style.fontFamily },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.className}`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <Header />
            <main className="min-h-screen">{children}</main>
            <Toaster richColors />

            <footer className="bg-muted/50 py-12">
              <div className="container mx-auto px-4 text-center text-gray-200">
                <p>© 2026 PrepStack by VK. All rights reserved.</p>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}