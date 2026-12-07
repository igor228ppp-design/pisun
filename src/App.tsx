import { MyOrders } from './components/MyOrders';
import {MenuUpdates} from './components/MenuUpdates';
import {useCatalogVersion} from './catalog-state';
import {LegalLayer} from "./components/Legal";
import { Admin } from "./components/Admin";
import { useCallback, useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Advantages } from "./components/Advantages";
import { Categories } from "./components/Categories";
import { MenuSection } from "./components/MenuSection";
import { Promos } from "./components/Promos";
import { About } from "./components/About";
import { Delivery } from "./components/Delivery";
import { Faq } from "./components/Faq";
import { Contacts } from "./components/Contacts";
import { Footer } from "./components/Footer";
import { CartDrawer } from "./components/CartDrawer";
import { ProductModal } from "./components/ProductModal";
import { BackToTop, MobileCartBar, Toasts } from "./components/Overlays";
import { StoreProvider } from "./store";
import type { CategoryId } from "./data";

function AppContent() {
  useCatalogVersion();
  const [category, setCategory] = useState<CategoryId | "all">("all");

  const scrollToMenu = useCallback(() => {
    const menu = document.getElementById("menu");
    if (menu) {
      menu.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const goMenu = useCallback(
    (nextCategory: CategoryId | "all" = "all") => {
      setCategory(nextCategory);
      window.setTimeout(scrollToMenu, 60);
    },
    [scrollToMenu],
  );

  const handleSearch = useCallback(() => {
    setCategory("all");
    window.setTimeout(scrollToMenu, 60);
    window.setTimeout(() => {
      window.dispatchEvent(new Event("mega-focus-search"));
    }, 700);
  }, [scrollToMenu]);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />
      <Header onNavigateCategory={goMenu} onSearch={handleSearch} />
      <MenuUpdates/>
      <main>
        <Hero onNavigateMenu={goMenu} />
        <Advantages />
        <Categories onSelect={goMenu} />
        <MenuSection category={category} setCategory={setCategory} />
        <Promos onGoMenu={() => goMenu("all")} />
        <About />
        <Delivery onGoMenu={() => goMenu("all")} />
        <Faq />
        <Contacts />
      </main>
      <Footer onGoMenu={goMenu} />
      <CartDrawer onGoMenu={() => goMenu("all")} />
      <ProductModal />
      <Toasts />
      <MobileCartBar />
      <BackToTop />
      <LegalLayer />
    </>
  );
}

export default function App() {
  if (new URLSearchParams(window.location.search).has("orders")) return <MyOrders />;
  if (new URLSearchParams(window.location.search).has("admin") || window.location.pathname.replace(/\/$/, "") === "/admin") return <Admin />;
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
