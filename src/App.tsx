import TopBanner from "./components/TopBanner";
import Header from "./components/Header";
import Hero from "./components/Hero";
import TrustBadges from "./components/TrustBadges";
import ProductGrid from "./components/ProductGrid";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import DynamicCheckoutModal from "./components/DynamicCheckoutModal";
import LoginModal from "./components/LoginModal";

function App() {
  return (
    <div className="min-h-screen">
      <TopBanner />
      <Header />
      <main>
        <Hero />
        <ProductGrid />
        <TrustBadges />
      </main>
      <Footer />
      <CartDrawer />
      <DynamicCheckoutModal />
      <LoginModal />
    </div>
  );
}

export default App;
