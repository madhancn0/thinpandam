import MarigoldBanner from "./components/MarigoldBanner";
import Header from "./components/Header";
import Hero from "./components/Hero";
import TrustBadges from "./components/TrustBadges";
import ProductGrid from "./components/ProductGrid";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import DynamicCheckoutModal from "./components/DynamicCheckoutModal";

function App() {
  return (
    <div className="min-h-screen">
      <MarigoldBanner />
      <Header />
      <main>
        <Hero />
        <ProductGrid />
        <TrustBadges />
      </main>
      <Footer />
      <CartDrawer />
      <DynamicCheckoutModal />
    </div>
  );
}

export default App;
