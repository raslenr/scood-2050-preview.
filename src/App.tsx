import { useEffect, useRef, useState } from "react";
import "./App.css";
import Admin from "./Admin";
import { readSharedProducts } from "./catalogue";
import { supabase, supabaseConfigured, loadPublicProducts, loadPublicCategories } from "./lib/supabase";
import { productImageSrc } from "./lib/product-image";
import SCOOD2050 from "./scood2050/SCOOD2050";
import type { Product as DesignProduct, Category } from "./scood2050/types";
import { designCategoryId, designCategoryImage, menuCategoryLabels } from "./scood2050/designImages";
import { isMenuCategory, MENU_CATEGORY_KEYS } from "./lib/menu-categories";
import { breakfastDesign, breakfastOrderNote, cartKey, findBreakfastProduct, isBreakfastFormula, makeBreakfastProduct,
  type BreakfastCartProduct } from "./scood2050/breakfast-cart";
import type { BreakfastSelection } from "./scood2050/breakfast";
import { needsPreparation, type Preparation } from "./scood2050/preparation";
import { useOrderTracking } from "./scood2050/useOrderTracking";
import { OrderTracker, OrderTrackingDialog } from "./scood2050/components/OrderTracker";
import { CustomerIcon, MotionTotal, MotionValue } from "./CustomerMotion";
import "./CustomerMotion.css";
import { useClub } from "./club/useClub";

const translations = {
  fr: {
    welcome: "Bienvenue chez SCOOD",
    headline: "Votre moment.\nVotre café.",
    subtitle: "Du bon café, des beaux moments.",
    explore: "Découvrir le menu",
    selection: "NOTRE SÉLECTION",
    menu: "Notre menu",
    search: "Chercher un café...",
    categories: ["Tout", "Coffee", "Hot drinks", "Cold", "Misto", "Café glacé", "Frappuccino", "Dalgona", "Tea", "Smoothies", "Juices", "Mojito", "Drinks", "Sweet", "Savory"],
    all: "Tout",
    popular: "POPULAIRE",
    add: "Ajouter",
    cart: "Mon panier",
    empty: "Votre panier est vide.",
    total: "Total",
    note: "Prix transcrits depuis le menu SCOOD fourni.",
    customer: "Votre nom ou numéro de table",
    customerPlaceholder: "Ex. Table 04",
    confirm: "Confirmer ma commande",
    success: "Commande envoyée avec succès !",
    missing: "Veuillez saisir votre nom ou numéro de table."

  },
  tn: {
    welcome: "مرحبا بيك في SCOOD",
    headline: "قهوة بنينة.\nومود باهي.",
    subtitle: "قعدتك تحلى معانا. اكتشف المينو متاعنا.",
    explore: "اكتشف المينو",
    selection: "شنوة عنا اليوم؟",
    menu: "المينو متاعنا",
    search: "لوّج على قهوتك...",
    categories: ["الكل", "Coffee", "Hot drinks", "Cold", "Misto", "Café glacé", "Frappuccino", "Dalgona", "Tea", "Smoothies", "Juices", "Mojito", "Drinks", "Sweet", "Savory"],
    all: "الكل",
    popular: "محبوب برشا",
    add: "زيد",
    cart: "السلة متاعك",
    empty: "السلة فارغة توّة.",
    total: "المجموع",
    note: "الأسوام من المينو اللي وفّرتو.",
    customer: "اسمك ولا رقم الطاولة",
    customerPlaceholder: "مثال: طاولة 04",
    confirm: "أكّد الكوموند متاعي",
    success: "الكوموند تبعثت بنجاح!",
    missing: "اكتب اسمك ولا رقم الطاولة."

  }
};

export default function App() {
  if (window.location.pathname.startsWith("/admin")) return <Admin />;
  return <CustomerApp />;
}

function CustomerApp() {
  const club = useClub();
  const [products, setProducts] = useState<ReturnType<typeof readSharedProducts>>([]);
  const [dbCategories, setDbCategories] = useState<string[]>([]);
  const [lang, setLang] = useState<"tn" | "fr" | "en">("tn");
  const [cart, setCart] = useState<BreakfastCartProduct[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customer, setCustomer] = useState("");
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [trackingOpen, setTrackingOpen] = useState(false);
  const tracking = useOrderTracking();
  const orderAttemptRef = useRef<{ signature: string; key: string } | null>(null);

  const t = lang === "en" ? { ...translations.fr, cart: "Your basket", total: "Total",
    customer: "Your name or table number", customerPlaceholder: "e.g. Table 04",
    confirm: "Confirm order", success: "Order sent successfully!", missing: "Enter your name or table number." } : translations[lang];
  const isTn = lang === "tn";
  useEffect(() => {
    if (!supabaseConfigured) { setMenuError("The SCOOD menu is not configured yet."); setMenuLoading(false); return; }
    let alive = true;
    let requestId = 0;
    const refresh = async () => {
      const currentRequest = ++requestId;
      try {
        const [nextProducts, nextCategories] = await Promise.all([loadPublicProducts(), loadPublicCategories()]);
        if (!alive || currentRequest !== requestId) return;
        setProducts(nextProducts);
        setDbCategories(nextCategories.map(c => c.name));
        setMenuError("");
        setMenuLoading(false);
      } catch (error) {
        console.error("SCOOD menu could not load from the shared database:", error);
        if (alive && currentRequest === requestId) { setMenuError("The menu could not connect. Please try again in a moment."); setMenuLoading(false); }
      }
    };
    void refresh();
    const refreshVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    const refreshTimer = window.setInterval(refreshVisible, 60000);
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    const channel = supabase.channel("scood-public-menu")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => void refresh())
      .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () => void refresh())
      .subscribe();
    return () => {
      alive = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
      void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    setCart(old => old.flatMap<BreakfastCartProduct>(item => {
      if (item.breakfast) {
        const current = findBreakfastProduct(products, item.breakfast);
        return current && current.id === item.id ? [{ ...current, breakfast: item.breakfast }] : [];
      }
      const current = products.find(p => p.id === item.id && p.available !== false);
      return current ? [{ ...current, preparation: item.preparation }] : [];
    }));
  }, [products]);

  const visibleProducts = products.filter(p => p.available !== false && isMenuCategory(p.category));
  const total = cart.reduce((sum, p) => sum + p.price, 0);

  const cartGroups = cart.reduce((groups, product) => {
    const existing = groups.find(group => cartKey(group.product) === cartKey(product));
    if (existing) {
      existing.quantity++;
    } else {
      groups.push({ product, quantity: 1 });
    }
    return groups;
  }, [] as { product: BreakfastCartProduct; quantity: number }[]);
  const money = (n: number) => n.toFixed(3) + " DT";

  function addProduct(product: BreakfastCartProduct) {
    setCart(old => [...old, product]);
  }
  function addBreakfast(selection: BreakfastSelection) {
    const product = makeBreakfastProduct(products, selection);
    if (product) addProduct(product);
  }

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => { setCartOpen(false); setSuccess(""); }, 1200);
    return () => window.clearTimeout(timer);
  }, [success]);

  async function confirmOrder() {
    if (cart.length === 0 || submitting) return;
    if (!customer.trim()) { alert(t.missing); return; }
    if (!supabaseConfigured) { alert("Menu ordering is temporarily unavailable. Please contact SCOOD."); return; }
    if (cart.some(p => p.breakfast && findBreakfastProduct(products, p.breakfast)?.id !== p.id)) {
      alert(isTn ? "الفورمول هاذي مازالت موش مفعّلة للطلب. اسأل SCOOD."
        : "This breakfast formula is not configured for ordering yet. Please contact SCOOD.");
      return;
    }
    const grouped = cart.reduce((groups, product) => {
      const key = String(product.id);
      groups[key] = (groups[key] || 0) + 1;
      return groups;
    }, {} as Record<string, number>);
    const notes = cartGroups.filter(g => g.product.breakfast || g.product.preparation).map(g =>
      `${g.quantity} × ${g.product.breakfast ? breakfastOrderNote(g.product) : `${g.product.name} · préparation : ${g.product.preparation}`}`).join("\n");
    const signature = JSON.stringify({ customer: customer.trim(), items: Object.entries(grouped).sort(([a], [b]) => Number(a) - Number(b)), notes });
    if (!orderAttemptRef.current || orderAttemptRef.current.signature !== signature) {
      orderAttemptRef.current = { signature, key: crypto.randomUUID() };
    }
    setSubmitting(true);
    try {
      const orderArgs = {
        p_customer: customer.trim(),
        p_items: Object.entries(grouped).map(([id, quantity]) => ({ id: Number(id), quantity })),
        p_table_label: customer.trim(),
        p_customer_phone: null,
        p_notes: notes || null,
        p_idempotency_key: orderAttemptRef.current.key
      };
      const trackedFunction = club.isMember ? "club_submit_order_tracked" : "submit_customer_order_tracked";
      let { data, error } = await supabase.rpc(trackedFunction, orderArgs);
      const trackedFunctionMissing = error && (
        error.code === "PGRST202" || /could not find the function|schema cache/i.test(error.message)
      );
      if (trackedFunctionMissing) {
        const legacyFunction = club.isMember ? "club_submit_order" : "submit_customer_order";
        const legacy = await supabase.rpc(legacyFunction, orderArgs);
        data = legacy.data;
        error = legacy.error;
      }
      if (error) throw error;
      if (club.isMember) void club.refresh();
      setCart([]);
      setCustomer("");
      orderAttemptRef.current = null;
      setSuccess(`${t.success}${data?.order_number ? ` (#${data.order_number})` : ""}`);
      if (typeof data?.id === "string" && Number.isFinite(Number(data.order_number)) &&
          typeof data?.tracking_token === "string" && /^[a-f0-9]{64}$/.test(data.tracking_token)) {
        tracking.rememberOrder(data.id, Number(data.order_number), data.status || "New", data.tracking_token);
        setCartOpen(false);
        setTrackingOpen(true);
      }
    } catch (error) {
      console.error("SCOOD order submission failed:", error);
      alert("Your order was not sent. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }
  const designProducts: DesignProduct[] = visibleProducts.filter(p => !isBreakfastFormula(p)).map(p => ({
    id: String(p.id), name: p.name, nameAr: p.ar, categoryId: designCategoryId(p.category),
    price: p.price, image: productImageSrc(p.img, 700), description: p.description || "",
    requiresPreparation: needsPreparation(p.category, p.name)
  }));
  const groupedNames = new Set([...dbCategories.map(name => designCategoryId(name)), ...designProducts.map(p => p.categoryId)]);
  const categoryNames = ["Breakfast", ...MENU_CATEGORY_KEYS].filter(name => groupedNames.has(name));
  const categories: Category[] = categoryNames.map(name => ({
    id: name, label: menuCategoryLabels[name] || { ar: name, fr: name, en: name },
    icon: designCategoryImage(name) || ""
  }));
  const lines = cartGroups.flatMap(({ product, quantity }) => {
    if (product.breakfast) return [{ product: breakfastDesign(product), quantity }];
    const item = designProducts.find(p => p.id === String(product.id));
    return item ? [{ product: product.preparation ? { ...item, id: cartKey(product),
      name: `${item.name} · ${product.preparation}`, nameAr: `${item.nameAr} · ${product.preparation}` } : item, quantity }] : [];
  });
  const increment = (id: string, preparation?: Preparation) => {
    if (preparation) {
      const product = visibleProducts.find(p => String(p.id) === id && needsPreparation(p.category, p.name));
      if (product) addProduct({ ...product, preparation });
      return;
    }
    const custom = cart.find(p => (p.breakfast || p.preparation) && cartKey(p) === id);
    if (custom) { addProduct(custom); return; }
    const product = visibleProducts.find(p => String(p.id) === id);
    if (product) addProduct(product);
  };
  const decrement = (id: string) => setCart(old => {
    const index = old.findIndex(p => cartKey(p) === id);
    return index < 0 ? old : old.filter((_, i) => i !== index);
  });
  const remove = (id: string) => setCart(old => old.filter(p => cartKey(p) !== id));
  return (
    <div className={isTn ? "app rtl" : "app"}>
      <SCOOD2050 club={club} products={designProducts} categories={categories} lines={lines}
        loading={menuLoading} error={menuError} onAdd={increment} onAddBreakfast={addBreakfast} onIncrement={increment}
        isBreakfastOrderable={selection => Boolean(findBreakfastProduct(products, selection))}
        breakfastMenuPrice={selection => findBreakfastProduct(products, selection)?.price}
        trackingPanel={language => <OrderTracker orders={tracking.orders} connected={tracking.connected} language={language}/>}
        onDecrement={decrement} onRemove={remove} onCheckout={() => setCartOpen(true)}
        onLanguage={language => setLang(language === "ar" ? "tn" : language)} />
        <div className={`overlay basket-overlay ${cartOpen ? 'basket-open' : ''}`} inert={!cartOpen} aria-hidden={!cartOpen} onClick={() => setCartOpen(false)}>
          <section
            className="cart"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={t.cart}
          >
            <button
              className="close"
              onClick={() => setCartOpen(false)}
              aria-label={isTn ? "سكّر السلة" : "Close basket"}
            >×</button>

            <div className="cart-header">
              <span className="cart-kicker">SCOOD · {isTn ? "طلبك" : "YOUR ORDER"}</span>
              <h2>{t.cart}</h2>
              <p className="cart-subtitle">
                {isTn
                  ? "لمّ قهوتك وحاجاتك المفضّلة، والباقي علينا."
                  : "Your favourites, freshly prepared for you."}
              </p>
            </div>

            {success ? <div className="checkout-success" role="status"><CustomerIcon name="check"/>{success}</div> : cart.length === 0 ? (
              <div className="cart-empty">
                <div className="cart-empty-icon">☕</div>
                <h3>{isTn ? "السلة متاعك مازالت فارغة" : "Your basket is waiting"}</h3>
                <p>
                  {isTn
                    ? "اختار حاجة بنينة من المينو وزيدها لهنا."
                    : "Discover the menu and add something delicious."}
                </p>
                <button className="primary cart-continue" onClick={() => setCartOpen(false)}>
                  {isTn ? "كمّل تفرهد في المينو" : "Explore the menu"}
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cartGroups.map(({ product, quantity }) => (
                    <div className="cart-row" key={cartKey(product)}>
                      <div className="cart-row-info">
                        <strong>{isTn ? product.ar : product.name}</strong>
                        {product.breakfast && <span>{breakfastOrderNote(product)}</span>}
                        {product.preparation && <span>{product.preparation}</span>}
                        <span>{money(product.price)} {isTn ? "للوحدة" : "each"}</span>
                      </div>

                      <div className="cart-quantity">
                        <button
                          onClick={() => setCart(old => {
                            const index = old.findIndex(item => cartKey(item) === cartKey(product));
                            return index < 0 ? old : old.filter((_, i) => i !== index);
                          })}
                          aria-label={isTn ? "نقّص وحدة" : "Decrease quantity"}
                        >−</button>
                        <MotionValue value={quantity}/>
                        <button
                          onClick={() => setCart(old => [...old, product])}
                          aria-label={isTn ? "زيد وحدة" : "Increase quantity"}
                        >+</button>
                      </div>

                      <strong className="cart-line-total">
                        {money(product.price * quantity)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <span>{isTn ? "المجموع" : "Subtotal"}</span>
                  <strong><MotionTotal value={total}/></strong>
                </div>

                <div className="checkout">
                  <label htmlFor="scood-customer">{t.customer}</label>
                  <input
                    id="scood-customer"
                    value={customer}
                    onChange={e => setCustomer(e.target.value)}
                    placeholder={t.customerPlaceholder}
                  />
                  <button className="primary checkout-button" onClick={confirmOrder} disabled={submitting}>
                    {submitting ? <><i className="checkout-spinner" aria-hidden="true"/>{isTn ? "جاري إرسال الكوموند…" : "Envoi en cours…"}</> : <>{t.confirm} <span aria-hidden="true">→</span></>}
                  </button>
                </div>
              </>
            )}

            <p className="note">{t.note}</p>
          </section>
        </div>
      {trackingOpen && <OrderTrackingDialog orders={tracking.orders} connected={tracking.connected}
        language={lang === "tn" ? "ar" : lang} onClose={() => setTrackingOpen(false)}/>}
    </div>
  );
}


