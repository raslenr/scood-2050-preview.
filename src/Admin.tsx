import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import "./Admin.css";
import { productImageSrc } from "./lib/product-image";
import { MENU_CATEGORY_KEYS, categoryLabel } from "./lib/menu-categories";
import {
  supabase, supabaseConfigured, requireScoodManager, loadManagerProducts,
  loadManagerOrders, orderForAdmin,
  type DbProduct
} from "./lib/supabase";

const BusinessAnalytics = lazy(() => import("./components/BusinessAnalytics").then(module => ({ default: module.BusinessAnalytics })));
const CategoryManager = lazy(() => import("./components/CategoryManager").then(module => ({ default: module.CategoryManager })));
const ClubAdmin = lazy(() => import("./club/ClubAdmin").then(module => ({ default: module.ClubAdmin })));
const AdminTabFallback = () => <div className="panel">Loading workspace section…</div>;

type AdminOrder = ReturnType<typeof orderForAdmin>;
const MANAGER_EMAIL = "raslen.lakrach123456789@gmail.com";

export default function Admin() {
  const [tab, setTab] = useState("Overview");
  const [email, setEmail] = useState(MANAGER_EMAIL);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [managerName, setManagerName] = useState("SCOOD Manager");
  const [authenticated, setAuthenticated] = useState(false);
  const [realtimeStatus, setRealtimeStatus] = useState("CONNECTING");
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [catalogueSearchOpen, setCatalogueSearchOpen] = useState(false);
  const [catalogueSearch, setCatalogueSearch] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [editing, setEditing] = useState<DbProduct | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [sound, setSound] = useState(false);
  const [soundPreferred, setSoundPreferred] = useState(() => {
    try { return window.localStorage.getItem("scood-admin-sound") === "on"; } catch { return false; }
  });
  const soundRef = useRef(false);
  const initialOrdersLoadedRef = useRef(false);
  const [name, setName] = useState("");
  const [ar, setAr] = useState("");
  const [category, setCategory] = useState("Coffee");
  const [price, setPrice] = useState("5");
  const [image, setImage] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [available, setAvailable] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageError, setImageError] = useState("");
  const [notice, setNotice] = useState("Connecting to SCOOD cloud workspace…");
  const [saving, setSaving] = useState(false);
  const audioRef = useRef<AudioContext | null>(null);
  const orderIdsRef = useRef(new Set<string>());

  const syncOrders = useCallback(async () => {
    const rows = await loadManagerOrders();
    const mapped = rows.map(orderForAdmin);
    const ids = new Set(mapped.map(x => x.uuid));
    if (initialOrdersLoadedRef.current) {
      const hasNewOrder = [...ids].some(id => !orderIdsRef.current.has(id));
      if (hasNewOrder && soundRef.current) {
        try {
          if (!audioRef.current || audioRef.current.state !== "running") {
            setNotice("New order received. Click “Enable sound” to unlock browser audio.");
          } else {
            playOrderTone(audioRef.current);
          }
        } catch {
          setNotice("New order received. Click “Enable sound” to unlock browser audio.");
        }
      }
    } else {
      initialOrdersLoadedRef.current = true;
    }
    orderIdsRef.current = ids;
    setOrders(mapped);
  }, []);

  const refresh = useCallback(async () => {
    const p = await loadManagerProducts();
    setProducts(p);
    await syncOrders();
  }, [syncOrders]);

  const pollRecentOrders = useCallback(async () => {
    const { data, error } = await supabase.from("orders")
      .select("id,status")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    const recent = (data || []) as { id: string; status: string }[];
    const knownIds = orderIdsRef.current;
    if (recent.some(order => !knownIds.has(order.id))) {
      await syncOrders();
      return;
    }
    const statuses = new Map(recent.map(order => [order.id, order.status]));
    setOrders(current => current.map(order => {
      const status = statuses.get(order.uuid);
      return status && status !== order.status ? { ...order, status } : order;
    }));
  }, [syncOrders]);

  useEffect(() => { soundRef.current = sound; }, [sound]);

  async function toggleSound() {
    if (sound) {
      setSound(false);
      soundRef.current = false;
      setSoundPreferred(false);
      try { window.localStorage.setItem("scood-admin-sound", "off"); } catch {}
      return;
    }
    try {
      if (!audioRef.current) audioRef.current = new AudioContext();
      await audioRef.current.resume();
      playOrderTone(audioRef.current);
      setSound(true);
      soundRef.current = true;
      setSoundPreferred(true);
      try { window.localStorage.setItem("scood-admin-sound", "on"); } catch {}
      setNotice("Order sound enabled for this browser session.");
    } catch {
      setSound(false);
      soundRef.current = false;
      setNotice("Browser blocked audio. Click Enable sound again and check the tab is not muted.");
    }
  }

  useEffect(() => {
    if (!supabaseConfigured) { setLoading(false); setAuthError("Supabase environment variables are missing."); return; }
    let alive = true;
    const check = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { if (alive) { setAuthenticated(false); setLoading(false); } return; }
        const result = await requireScoodManager();
        if (!alive) return;
        setManagerName(result.profile.display_name || result.user.email || "SCOOD Manager");
        setAuthenticated(true);
        await refresh();
        if (alive) { setNotice("Connected · Live Supabase data"); setLoading(false); }
      } catch (error) {
        if (alive) { setAuthenticated(false); setLoading(false); setAuthError(error instanceof Error ? error.message : "Manager access could not be verified."); }
      }
    };
    void check();
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) { setAuthenticated(false); setProducts([]); setOrders([]); }
      else { setTimeout(() => { void check(); }, 0); }
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [refresh]);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;
    let orderSyncBusy = false;
    const reloadOrders = async () => {
      if (orderSyncBusy || document.visibilityState === "hidden") return;
      orderSyncBusy = true;
      try { await pollRecentOrders(); }
      catch (e) { if (active) setNotice(e instanceof Error ? e.message : "Could not sync incoming orders."); }
      finally { orderSyncBusy = false; }
    };
    const reloadCatalogue = () => void refresh().catch(e => setNotice(e instanceof Error ? e.message : "Could not refresh catalogue."));
    const channel = supabase.channel("scood-admin-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, reloadCatalogue)
      .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, reloadCatalogue)
      .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => void syncOrders())
      .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, () => void syncOrders())
      .subscribe(status => {
        if (!active) return;
        setRealtimeStatus(status);
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setNotice("Live channel reconnecting. Automatic order checks remain active.");
        }
      });
    const poll = window.setInterval(() => void reloadOrders(), 7000);
    const onVisible = () => { if (document.visibilityState === "visible") void reloadOrders(); };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      active = false;
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
      void supabase.removeChannel(channel);
    };
  }, [authenticated, refresh, syncOrders, pollRecentOrders]);

  async function sendLogin() {
    setAuthError("");
    const clean = email.trim().toLowerCase();

    if (clean !== MANAGER_EMAIL) {
      setAuthError("Use the authorized SCOOD administrator email.");
      return;
    }

    if (!password) {
      setAuthError("Enter your manager password.");
      return;
    }

    setAuthSubmitting(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: clean,
        password
      });

      if (error) throw error;

      let result;

      try {
        result = await requireScoodManager();
      } catch (error) {
        await supabase.auth.signOut();
        throw error;
      }

      setManagerName(
        result.profile.display_name || result.user.email || "SCOOD Manager"
      );
      setAuthenticated(true);
      setLoading(true);

      try {
        await refresh();
        setNotice("Connected · Live Supabase data");
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "Connected, but data refresh failed.");
      } finally {
        setLoading(false);
      }
    } catch (error) {
      setAuthenticated(false);
      setLoading(false);
      setAuthError(
        error instanceof Error ? error.message : "Manager sign-in failed."
      );
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setAuthenticated(false);
    setPassword("");
  }

  const incoming = orders.filter(o => o.status === "New").length;
  const revenue = orders.filter(o => o.status === "Completed").reduce((sum, o) => sum + o.total, 0);
  const catalogueProducts = products.filter(p => showArchived || p.is_active);
  const normalizeSearch = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim();
  const query = normalizeSearch(catalogueSearch);
  const matchingProducts = catalogueProducts.filter(p => !query ||
    [p.name, p.ar || "", p.category, categoryLabel(p.category)].some(value => normalizeSearch(value).includes(query)));

  async function changeStatus(id: string, status: string) {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) setNotice(error.message); else { setNotice(`Order updated · ${status}`); await refresh(); }
  }

  function openEdit(p: DbProduct) {
    setEditing(p); setName(p.name); setAr(p.ar || ""); setCategory(p.category);
    setPrice(String(p.price)); setImage(p.img || ""); setAvailable(p.available);
    setIsActive(p.is_active); setImageFile(null); setImagePreview(productImageSrc(p.img || "", 700)); setImageError(""); setFormOpen(true);
  }
  function openAdd(initialCategory = "Coffee") {
    setEditing(null); setName(""); setAr(""); setCategory(initialCategory);
    setPrice(""); setImage(""); setAvailable(true); setIsActive(false);
    setImageFile(null); setImagePreview(""); setImageError(""); setFormOpen(true);
  }
  async function saveProduct() {
    if (!name.trim() || !Number.isFinite(Number(price)) || Number(price) < 0 || !category) {
      setNotice("Enter a valid product name, category and price."); return;
    }
    setSaving(true);
    try {
      let finalImage = image.trim();
      if (imageFile) {
        const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const path = `products/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from("scood-products").upload(path, imageFile, { upsert: false, contentType: imageFile.type });
        if (uploadError) throw uploadError;
        finalImage = supabase.storage.from("scood-products").getPublicUrl(path).data.publicUrl;
      }
      const payload = { name: name.trim(), ar: ar.trim() || name.trim(), category,
        price: Number(price), img: finalImage, available, is_active: isActive };
      const result = editing
        ? await supabase.from("products").update(payload).eq("id", editing.id)
        : await supabase.from("products").insert(payload);
      if (result.error) throw result.error;
      setFormOpen(false); setEditing(null); setNotice("Product saved to the shared SCOOD menu.");
      await refresh();
    } catch (e) { setNotice(e instanceof Error ? e.message : "Product could not be saved."); }
    finally { setSaving(false); }
  }
  async function toggleAvailability(p: DbProduct, field: "available" | "is_active") {
    const { error } = await supabase.from("products").update({ [field]: !p[field] }).eq("id", p.id);
    if (error) setNotice(error.message); else await refresh();
  }
  async function deleteProduct(p: DbProduct) {
    if (!window.confirm(`Delete ${p.name}? This cannot be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) setNotice(error.message); else { setNotice("Product deleted."); await refresh(); }
  }
  async function updateCategoryProduct(id: number, target?: string): Promise<boolean> {
    const product = products.find(p => p.id === id);
    const allowed = MENU_CATEGORY_KEYS as readonly string[];
    if (!product || !allowed.includes(product.category) || (target !== undefined && !allowed.includes(target))) {
      setNotice("This product or category cannot be changed here."); return false;
    }
    setSaving(true);
    try {
      const changes = target ? { category: target, is_active: true } : { is_active: false };
      const { error } = await supabase.from("products").update(changes).eq("id", id);
      if (error) throw error;
      setNotice(target ? "Product added to category." : "Product unpublished from the menu.");
      await refresh();
      return true;
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not update the product."); return false;
    } finally { setSaving(false); }
  }

  const nav = [["Overview", "◉"], ["Orders", "◷"], ["Menu", "▤"], ["Categories", "▦"], ["Analytics", "↗"], ["SCOOD Club", "★"], ["Settings", "⚙"]];
  if (!authenticated) return (
    <div className="admin"><main className="admin-main" style={{maxWidth:520,margin:"8vh auto",padding:24}}>
      <div className="admin-logo">SCOOD<span>.</span><small>MANAGEMENT</small></div>
      <div className="panel" style={{padding:28,marginTop:28}}>
        <span className="admin-muted">SECURE MANAGER ACCESS</span><h1>Sign in to SCOOD</h1>
        <p>Sign in using your authorized manager email and password.</p>

        <form onSubmit={e => { e.preventDefault(); void sendLogin(); }}>
          <label>
            Email
            <input
              type="email"
              value={email}
              autoComplete="username"
              onChange={e => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Password
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                autoComplete="current-password"
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{flex:1,minWidth:0}}
              />
              <button
                type="button"
                className="sound-button"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          <button
            type="submit"
            className="gold-button"
            disabled={authSubmitting || loading}
          >
            {authSubmitting ? "Signing in..." : "Sign in securely"}
          </button>
        </form>

        {authError && <p className="image-error">{authError}</p>}
        <p className="admin-muted">Account access is restricted to approved SCOOD manager profiles.</p>
      </div>
    </main></div>
  );

  return (
    <div className="admin">
      <aside className="sidebar">
        <div className="admin-logo">SCOOD<span>.</span><small>MANAGEMENT</small></div>
        <div className="side-label">WORKSPACE</div>
        {nav.map(([label, icon]) => <button key={label} className={tab === label ? "nav-active" : "nav-item"} onClick={() => setTab(label)}>
          <span>{icon}</span>{label}{label === "Orders" && incoming > 0 && <b>{incoming}</b>}
        </button>)}
        <div className="side-bottom"><div className="manager-avatar">SM</div><div><strong>{managerName}</strong><small>SCOOD Coffee Shop</small></div></div>
      </aside>
      <main className="admin-main">
        <header className="admin-header"><div><span className="admin-muted">SCOOD / WORKSPACE /</span><strong> {tab}</strong></div>
          <div className="header-actions"><span className="live-indicator">● {realtimeStatus === "SUBSCRIBED" ? "LIVE DATABASE" : `REALTIME ${realtimeStatus}`}</span><button className="sound-button" onClick={()=>void toggleSound()}>{sound?"♫ Sound ON":soundPreferred?"♪ Enable sound":"♪ Sound OFF"}</button><a href="/">Customer menu ↗</a><button onClick={()=>void signOut()}>Sign out</button></div>
        </header>
        <div className="admin-content">
          <div className="page-heading"><div><span className="admin-muted">MONITOR YOUR BUSINESS</span><h1>{tab}</h1><p>Shared live workspace · Changes sync instantly with the SCOOD QR menu.</p></div>
            {tab === "Menu" && <button className="gold-button" onClick={()=>openAdd()}>＋ Add product</button>}
          </div>
          {tab === "Overview" && <>
            <div className="stat-grid">
              <div className="stat-card"><span>ORDERS RECEIVED</span><strong>{orders.length}</strong><small>Live orders</small></div>
              <div className="stat-card"><span>NEW ORDERS</span><strong>{incoming}</strong><small>Awaiting action</small></div>
              <div className="stat-card"><span>PRODUCTS</span><strong>{products.length}</strong><small>Shared catalogue</small></div>
              <div className="stat-card"><span>COMPLETED REVENUE</span><strong>{revenue.toFixed(3)} DT</strong><small>Completed orders</small></div>
            </div>
            <div className="panel"><div className="panel-heading"><h2>Recent orders</h2><button onClick={()=>setTab("Orders")}>View all â†’</button></div>
              {orders.length ? orders.slice(0,5).map(o=><OrderRow key={o.uuid} order={o} onStatus={changeStatus}/>) : <div className="empty-state"><span>◷</span><h3>No orders yet</h3><p>Real customer QR orders will appear here.</p></div>}
            </div>
          </>}
          {tab === "Orders" && <div className="panel"><div className="panel-heading"><h2>Order management</h2><span>{orders.length} orders</span></div>
            {orders.length ? orders.map(o=><OrderRow key={o.uuid} order={o} onStatus={changeStatus}/>) : <div className="empty-state"><span>◷</span><h3>Waiting for orders</h3><p>Confirmed customer orders appear here automatically.</p></div>}
          </div>}
          {tab === "Menu" && <div className="panel"><div className="panel-heading"><div><h2>Menu catalogue</h2><p>Manage products, photos, prices and publication.</p></div><button className="gold-button" onClick={()=>openAdd()}>＋ Add product</button></div>
            <div className="catalogue-tools">
              <span className="catalogue-count" aria-live="polite">{query ? `${matchingProducts.length} / ${catalogueProducts.length}` : catalogueProducts.length} products</span>
              <button type="button" className="sound-button" aria-expanded={catalogueSearchOpen} onClick={() => {
                setCatalogueSearchOpen(!catalogueSearchOpen);
                if (catalogueSearchOpen) setCatalogueSearch("");
              }}>{catalogueSearchOpen ? "Close search" : "⌕ Rechercher"}</button>
              {catalogueSearchOpen && <label className="catalogue-search">
                <span>Search products</span>
                <input autoFocus type="search" value={catalogueSearch} onChange={e=>setCatalogueSearch(e.target.value)}
                  placeholder="Product name or category" />
              </label>}
            </div>
            <label className="catalogue-archive-toggle"><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)}/> Show unpublished products</label>
            <div className="table-wrap"><table><thead><tr><th>PHOTO</th><th>PRODUCT</th><th>CATEGORY</th><th>PRICE</th><th>PUBLICATION</th><th>AVAILABILITY</th><th>ACTIONS</th></tr></thead>
              <tbody>{matchingProducts.map(p=><tr key={p.id}><td><img className="admin-product-thumb" src={productImageSrc(p.img, 160)} alt={p.name} loading="lazy" onError={e=>{e.currentTarget.src="/images/scood-cafe-signature.webp";}} /></td><td><strong>{p.name}</strong><small>{p.ar}</small></td><td>{categoryLabel(p.category)}</td><td>{Number(p.price).toFixed(3)} DT</td>
                <td><button className={p.is_active?"available":"unavailable"} onClick={()=>void toggleAvailability(p,"is_active")}>{p.is_active?"● Published":"● Draft"}</button></td>
                <td><button className={p.available?"available":"unavailable"} onClick={()=>void toggleAvailability(p,"available")}>{p.available?"● Available":"● Unavailable"}</button></td>
                <td className="actions"><button onClick={()=>openEdit(p)}>Edit</button><button onClick={()=>void deleteProduct(p)}>Delete</button></td></tr>)}</tbody>
            </table></div>
            {matchingProducts.length === 0 && <p role="status">{query ? "No products match your search." : "No products to display."}</p>}
          </div>}
          {tab === "Categories" && <Suspense fallback={<AdminTabFallback />}><CategoryManager products={products} busy={saving}
            onCreate={openAdd} onMove={(id, target)=>updateCategoryProduct(id, target)}
            onUnpublish={id=>updateCategoryProduct(id)} /></Suspense>}
          {tab === "Analytics" && <Suspense fallback={<AdminTabFallback />}><BusinessAnalytics refreshKey={orders}/></Suspense>}
          {tab === "SCOOD Club" && <Suspense fallback={<AdminTabFallback />}><ClubAdmin products={products}/></Suspense>}
          {tab === "Settings" && <div className="panel"><h2>Workspace settings</h2><div className="setting-row"><div><strong>Order sound alerts</strong><p>Play a sound when a new order arrives.</p></div><button className="sound-button" onClick={()=>void toggleSound()}>{sound?"Enabled":soundPreferred?"Enable sound":"Disabled"}</button></div><div className="setting-row"><div><strong>Signed-in manager</strong><p>{managerName}</p></div><span>AUTHORIZED</span></div><div className="setting-row"><div><strong>Database connection</strong><p>Supabase · Realtime enabled</p></div><span className="available">LIVE</span></div></div>}
          <div className="admin-status">{notice}</div>
        </div>
      </main>
      {formOpen && <div className="modal-backdrop"><div className="product-modal"><button className="modal-close" onClick={()=>setFormOpen(false)}>×</button>
        <span className="admin-muted">CATALOGUE MANAGEMENT</span><h2>{editing?"Edit product":"New product"}</h2>
        <label>Product name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Cappuccino"/></label>
        <label>Arabic / Derja name<input value={ar} onChange={e=>setAr(e.target.value)} placeholder="اسم المنتج"/></label>
        <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>
          {[...MENU_CATEGORY_KEYS, "Breakfast"].map(key=><option key={key} value={key}>{categoryLabel(key)}</option>)}
          {![...MENU_CATEGORY_KEYS, "Breakfast"].some(key=>key===category) && <option value={category}>{category}</option>}
        </select></label>
        <label>Price (TND)<input type="number" min="0" step="0.001" value={price} onChange={e=>setPrice(e.target.value)}/></label>
        <div className="product-image-preview"><img src={imagePreview || productImageSrc(image, 700)} alt="Product preview" onError={e=>{e.currentTarget.src="/images/scood-cafe-signature.webp";}}/><span>PHOTO PREVIEW</span></div>
        <label>Product photo URL or image ID<input value={image} onChange={e=>{setImage(e.target.value);setImageFile(null);setImagePreview("");setImageError("");}} placeholder="Paste an image URL or Unsplash photo ID"/></label>
        <label>Upload photo<input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0]||null;if(f&&f.size>5*1024*1024){setImageError("Choose an image under 5 MB.");e.target.value="";return;}if(f&&!f.type.startsWith("image/")){setImageError("Choose a valid image file.");e.target.value="";return;}setImageFile(f);setImageError("");if(f){const reader=new FileReader();reader.onload=()=>setImagePreview(String(reader.result||""));reader.readAsDataURL(f);}else setImagePreview("");}}/></label>
        {imageError&&<p className="image-error">{imageError}</p>}
        <label><input type="checkbox" checked={available} onChange={e=>setAvailable(e.target.checked)}/> Available for ordering</label>
        <label><input type="checkbox" checked={isActive} onChange={e=>setIsActive(e.target.checked)}/> Publish on customer QR menu</label>
        <button className="gold-button save-button" disabled={saving} onClick={()=>void saveProduct()}>{saving?"Saving…":"Save product"}</button>
      </div></div>}
    </div>
  );
}

function playOrderTone(context: AudioContext) {
  const start = context.currentTime;
  [0, 0.28].forEach(delay => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, start + delay);
    gain.gain.setValueAtTime(0.0001, start + delay);
    gain.gain.exponentialRampToValueAtTime(0.12, start + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + delay + 0.2);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start + delay);
    oscillator.stop(start + delay + 0.21);
  });
}

function OrderRow({ order, onStatus }: { order: AdminOrder; onStatus: (id: string, status: string) => void }) {
  const next: Record<string,string> = { New:"Accepted", Accepted:"Preparing", Preparing:"Ready", Ready:"Completed" };
  return <div className="order-row">
    <div><strong>#{order.id}</strong><small>{order.time}</small></div>
    <div><strong>{order.customer}</strong><small>{order.items}</small>{order.tableLabel && <small>Table / label: {order.tableLabel}</small>}{order.phone && <small>Phone: {order.phone}</small>}{order.notes && <small>Note: {order.notes}</small>}</div>
    <strong>{order.total.toFixed(3)} DT</strong>
    <span className={"order-status "+order.status.toLowerCase()}>{order.status}</span>
    <div className="order-buttons">{next[order.status]&&<button onClick={()=>onStatus(order.uuid,next[order.status])}>{next[order.status]}</button>}
      {!["Completed","Cancelled","Rejected"].includes(order.status)&&<button className="reject" onClick={()=>onStatus(order.uuid,"Cancelled")}>Cancel</button>}
    </div>
  </div>;
}
