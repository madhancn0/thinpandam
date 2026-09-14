import { useEffect, useState } from "react";
import TopBanner from "./components/TopBanner";
import Header from "./components/Header";
import Hero from "./components/Hero";
import TrustBadges from "./components/TrustBadges";
import ProductGrid from "./components/ProductGrid";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import DynamicCheckoutModal from "./components/DynamicCheckoutModal";
import LoginModal from "./components/LoginModal";
import TrackOrder from "./components/TrackOrder";
import AdminPanel from "./components/AdminPanel";

interface Route {
  name: "home" | "track" | "admin";
  order?: string;
}

function getRoute(): Route {
  const hash = window.location.hash.replace(/^#/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query ?? "");
  if (path.startsWith("/track")) {
    return { name: "track", order: params.get("order") ?? undefined };
  }
  if (path.startsWith("/admin")) {
    return { name: "admin" };
  }
  return { name: "home" };
}

function App() {
  const [route, setRoute] = useState<Route>(getRoute);

  useEffect(() => {
    const onChange = () => setRoute(getRoute());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return (
    <div className="min-h-screen">
      <TopBanner />
      <Header />
      <main>
        {route.name === "track" ? (
          <TrackOrder initialOrder={route.order} />
        ) : route.name === "admin" ? (
          <AdminPanel />
        ) : (
          <>
            <Hero />
            <ProductGrid />
            <TrustBadges />
          </>
        )}
      </main>
      <Footer />
      <CartDrawer />
      <DynamicCheckoutModal />
      <LoginModal />
    </div>
  );
}

export default App;