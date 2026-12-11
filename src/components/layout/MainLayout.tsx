import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { MiniCartDrawer } from "@/components/cart/MiniCartDrawer";

interface MainLayoutProps {
  children?: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div style={layoutStyles.wrapper}>
      {/* Accessible skip link for keyboard & screen reader navigation */}
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <Header />

      <main id="main-content" style={layoutStyles.main}>
        {children ?? <Outlet />}
      </main>

      <Footer />

      {/* Render MiniCartDrawer once at root level */}
      <MiniCartDrawer />
    </div>
  );
}

const layoutStyles: Record<string, React.CSSProperties> = {
  wrapper: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#ffffff",
    color: "var(--navy-900)",
  },
  main: {
    flex: 1,
    width: "100%",
  },
};
