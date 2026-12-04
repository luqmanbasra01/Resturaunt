import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import slideOne from "./assets/carsol/1.webp";
import slideTwo from "./assets/carsol/2.webp";
import slideThree from "./assets/carsol/3.webp";
import slideFour from "./assets/carsol/4.webp";
import slideFive from "./assets/carsol/5.webp";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";
import catone from "./assets/categories/processed 1.webp";
import cattwo from "./assets/categories/processed 2.webp";
import catthree from "./assets/categories/processed 3.webp";
import catfour from "./assets/categories/processed 4.webp";
import catfive from "./assets/categories/processed 5.webp";
import catsix from "./assets/categories/processed 6.webp";
import catseven from "./assets/categories/processed 7.webp";
import cateight from "./assets/categories/processed 8.webp";
import process from "./assets/Smash Burgers, Fries & Hot Dogs in Pakistan - Brim Burgers.mp4";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Toaster, toast } from "sonner";
import Cart from "./Pages/Cart";
import Checkout from "./Pages/Checkout";
import Order from "./Pages/Order";
import Footer from "./Pages/Footer";
import Admin from "./Pages/Admin";
import AdminSales from "./Pages/AdminSales";
import AdminReservations from "./Pages/AdminReservations";
import Kitchen from "./Pages/Kitchen";
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import Reservation from "./Pages/Reservation";
import { API_URL } from "./api";

const cartStorageKey = "brim-cart";

function readCart() {
  try {
    const storedCart = window.localStorage.getItem(cartStorageKey);
    if (!storedCart) {
      return [];
    }

    const cart = JSON.parse(storedCart);
    if (!Array.isArray(cart)) {
      throw new Error("Saved cart data is not a list.");
    }
    const validCart = cart.filter(
      (item) =>
        item &&
        typeof item.key === "string" &&
        typeof item.name === "string" &&
        Number.isFinite(item.unitPrice) &&
        item.unitPrice > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 99,
    );
    if (validCart.length !== cart.length) {
      console.error("Some invalid saved cart entries were ignored.");
    }
    return validCart;
  } catch (error) {
    console.error("Could not load the saved cart:", error);
    return [];
  }
}

 const pr = [
  { video: process, alt: "Smash Burgers, Fries & Hot Dogs in Pakistan - Brim Burgers" },
]

const categories = [
  { image: catone, alt: "one" },
  { image: cattwo, alt: "two" },
  { image: catthree, alt: "three" },
  { image: catfour, alt: "four" },
  { image: catfive, alt: "five" },
  { image: catsix, alt: "six" },
  { image: catseven, alt: "seven" },
  { image: cateight, alt: "eight" },
];

const slides = [
  { image: slideOne, alt: "BRIM burger and Coca-Cola meal deal" },
  { image: slideTwo, alt: "BRIM spicy wrap and wings offer" },
  { image: slideThree, alt: "BRIM burger meal deals" },
  { image: slideFour, alt: "BRIM chicken chunks and fries" },
  { image: slideFive, alt: "BRIM Nash'd wrap" },
];

function RoleGate({ user, isLoading, role, children, returnTo }) {
  if (isLoading) {
    return <main className="p-8 text-center">Checking account access...</main>;
  }
  if (!user) {
    return (
      <main className="p-8 text-center">
        <h1 className="text-3xl font-bold">Sign in required</h1>
        <Link
          to="/login"
          state={returnTo ? { from: returnTo } : undefined}
          className="mt-4 inline-block underline"
        >
          Go to login
        </Link>
      </main>
    );
  }
  if (user.role !== role) {
    return (
      <main className="p-8 text-center">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <p className="mt-3">This page is for {role === "admin" ? "admins" : "kitchen staff"}.</p>
        <Link to="/order" className="mt-4 inline-block underline">Go to menu</Link>
      </main>
    );
  }
  return children;
}

function LocationContact() {
  return (
    <section>
      <div className="flex w-full items-center justify-center overflow-hidden pt-25">
        <h1 className="m-0 text-3xl font-extrabold text-black">LOCATE US!</h1>
      </div>

      <div className="flex w-full flex-col items-center justify-evenly gap-8 px-4 pt-20 sm:px-8 lg:flex-row lg:gap-12">
        <div className="flex w-full flex-col items-center gap-6 py-8 text-center lg:w-1/2">
          <h2 className="m-0 text-2xl font-extrabold text-black">LOCATION</h2>
          <p className="m-0 max-w-xl break-words text-base font-semibold text-black">
            ARFA Tower – Kasur Rd, Nishtar Town, Lahore, Pakistan
          </p>
          <h2 className="m-0 pt-4 text-2xl font-extrabold text-black">TIMING</h2>
          <p className="m-0 text-base font-semibold text-black">MON - SUN</p>
          <p className="m-0 text-base font-semibold text-black">01:00 PM - 3:00 AM</p>
        </div>
        <div className="aspect-square w-full max-w-[450px] lg:w-1/2">
          <iframe
            className="h-full w-full border-0 shadow-2xl"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2320.394389832569!2d74.3402564391631!3d31.47562596642928!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3919042715f767ad%3A0xb0251034ce47145e!2sARFA%20Tower%2C%20Lahore%20%E2%80%93%20Kasur%20Rd%2C%20Nishtar%20Town%2C%20Lahore%2C%20Pakistan!5e0!3m2!1sen!2s!4v1793382428921!5m2!1sen!2s"
            title="Map showing the BRIM location at ARFA Tower"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      </div>
    </section>
  );
}

function CartAccessGate({ user, isLoading, children }) {
  if (isLoading) {
    return <main className="p-8 text-center">Checking account access...</main>;
  }
  if (user && user.role !== "customer") {
    return (
      <main className="p-8 text-center">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <p className="mt-3">The cart is available to customers and guests.</p>
        <Link to="/order" className="mt-4 inline-block underline">Go to menu</Link>
      </main>
    );
  }
  return children;
}

function Home() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.warn("Autoplay prevented:", error);
      });
    }
  }, []);

  return (
    <>
      <div
        className="featured-carousel relative h-auto w-full overflow-hidden bg-black"
      >
        <Swiper
          modules={[Autoplay, EffectFade, Pagination]}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          autoHeight
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          pagination={{ clickable: true }}
          className="w-full"
        >
          {slides.map((slide) => (
            <SwiperSlide key={slide.image}>
              <img
                src={slide.image}
                alt={slide.alt}
                className="block h-auto w-full object-cover"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      <div>

        <div className="w-100% flex items-center justify-center overflow-hidden mt-15">

        <h1 className="m-0 text-6xl font-extrabold text-black">BEST BURGERS</h1>

       </div>

       <div className="w-100% flex items-center justify-center overflow-hidden mt-5">

        <h1 className="m-0 text-6xl font-extrabold text-black">IN PAKISTAN</h1>
      
       </div>

       <div className="w-100% flex items-center justify-center overflow-hidden mt-15">

        <h1 className="m-0 text-3xl font-extrabold text-black">OUR CATEGORIES</h1>
       
       </div>

      </div>

       <div className=" grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto px-4 mt-20">

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
           <img src={catone} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
           <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">BURGERS</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
          <img src={cattwo} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">HOT DOGS</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
          <img src={catthree} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">LOADED FRIES</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
          <img src={catfour} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">WRAPS</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
          <img src={catfive} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">JUNIOR MEAL</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
          <img src={catsix} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">SIP AND SCOOP</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
          <img src={catseven} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">DESSERTS</div>
          </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-md h-96 overflow-hidden">
          <div className="h-[80%] overflow-hidden">
            <img src={cateight} alt="Cat" className="w-full h-full object-cover rounded-t-lg transition-transform duration-300 ease-in-out hover:scale-105" />
          </div>
          <div className=" flex items-center justify-center text-2xl font-extrabold text-black h-[20%]">BOX</div>
        </div>
        
      </div>

      <div className="w-100% flex items-center justify-center overflow-hidden mt-15">

        <h1 className="m-0 text-3xl font-extrabold text-black">WHAT IS A SMASHBURGER?</h1>
       
     </div>

       <div>
         <video
           ref={videoRef}
           src={process}
           autoPlay
           controls={false}
           muted
           loop
           playsInline
           disablePictureInPicture
           className="hide-video-controls pointer-events-none h-full w-full object-cover"
         />
       </div>


      <LocationContact />
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cartItems, setCartItems] = useState(readCart);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const cartItemCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const isAuthPage = ["/login", "/signup"].includes(
    pathname.replace(/\/+$/, "").toLowerCase(),
  );
  const isOrderPage = pathname.replace(/\/+$/, "").toLowerCase() === "/order";

  useEffect(() => {
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Could not save the cart:", error);
    }
  }, [cartItems]);

  useEffect(() => {
    let isMounted = true;

    async function loadSignedInUser() {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not check the signed-in account.");
        }
        if (isMounted) {
          setUser(result.user);
        }
      } catch (error) {
        console.error("Could not load the signed-in account:", error);
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    }

    loadSignedInUser();
    return () => {
      isMounted = false;
    };
  }, []);

  function addToCart(item) {
    const priceMatch =
      typeof item.price === "number"
        ? null
        : String(item.price).match(/\d[\d,]*(?:\.\d+)?/);
    const unitPrice =
      typeof item.price === "number"
        ? item.price
        : priceMatch
          ? Number(priceMatch[0].replace(/,/g, ""))
          : Number.NaN;
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      toast.error("This item does not have a valid price.");
      return;
    }

    const key = item.id
      ? `menu:${item.id}`
      : `legacy:${item.categoryKey}:${item.file}`;
    const cartItem = {
      key,
      menuItemId: item.id || "",
      categoryKey: item.categoryKey,
      legacyKey: item.file || "",
      name: item.name,
      unitPrice,
      quantity: 1,
    };

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((currentItem) => currentItem.key === key);
      if (existingItem) {
        return currentItems.map((currentItem) =>
          currentItem.key === key
            ? { ...currentItem, quantity: Math.min(currentItem.quantity + 1, 99) }
            : currentItem,
        );
      }
      return [...currentItems, cartItem];
    });
    toast.success("Item added to cart.");
  }

  function changeCartQuantity(key, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return;
    }
    setCartItems((currentItems) =>
      currentItems.map((item) => (item.key === key ? { ...item, quantity } : item)),
    );
  }

  function removeCartItem(key) {
    setCartItems((currentItems) => currentItems.filter((item) => item.key !== key));
  }

  function continueToCheckout() {
    if (!cartItems.length) {
      toast.error("Add an item to your cart first.");
      return;
    }
    if (!user) {
      navigate("/login", { state: { from: "/checkout" } });
      return;
    }
    if (user.role !== "customer") {
      toast.error("A customer account is required to place an order.");
      return;
    }
    navigate("/checkout");
  }

  async function handleLogout() {
    setAuthError("");
    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not log out.");
      }
      setUser(null);
      navigate("/login");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not log out.");
    }
  }

  return (
    <>
      <header className={`${isAuthPage ? "h-24 sm:h-[5.5rem]" : "min-h-[5.5rem]"} grid w-full grid-cols-[auto_1fr] grid-rows-[auto_auto] items-center gap-x-3 gap-y-2 bg-black px-4 py-3 font-sans sm:grid-cols-[1fr_auto_1fr] sm:grid-rows-1 sm:gap-x-4 sm:px-6 lg:px-10`}>
        <h1 className="m-0 text-3xl font-bold text-white">BRIM</h1>
        <nav className="col-span-2 row-start-2 flex items-center justify-center gap-3 sm:col-span-1 sm:col-start-2 sm:row-start-1 md:gap-5 lg:gap-8">
          {user?.role === "admin" ? (
            <>
              <Link to="/order" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                MENU
              </Link>
              <Link to="/admin" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                ACCOUNTS
              </Link>
              <Link to="/admin/sales" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                SALES
              </Link>
              <Link to="/admin/reservations" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                RESERVATION
              </Link>
            </>
          ) : user?.role === "kitchen" ? (
            <>
              <Link to="/" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                HOME
              </Link>
              <Link to="/kitchen" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                ORDERS
              </Link>
            </>
          ) : (
            <>
              <Link to="/" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                HOME
              </Link>
              <Link to="/order" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                ORDER
              </Link>
              <Link to="/reservation" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                RESERVATION
              </Link>
              <Link to="/contact" className="whitespace-nowrap text-xs font-bold text-white hover:text-gray-500 sm:text-sm">
                CONTACT
              </Link>
            </>
          )}
        </nav>
        <div className="col-start-2 row-start-1 flex min-w-0 max-w-[220px] flex-col items-end gap-1 justify-self-end sm:col-start-3 sm:max-w-[200px] sm:justify-self-end md:max-w-none md:flex-row md:items-center md:gap-3">
          {isAuthLoading ? null : user ? (
            <>
              <span className="max-w-full whitespace-normal break-words text-right text-xs font-bold text-white sm:text-sm" title={user.name}>
                Hi, {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="site-action-button bg-white text-black hover:bg-gray-200"
              >
                Log Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="site-action-button bg-white text-black hover:border-1 hover:border-white hover:bg-black hover:text-white"
            >
              Sign In
            </Link>
          )}
          {!isAuthLoading && isOrderPage && (!user || user.role === "customer") && (
            <Link
              to="/cart"
              className="site-action-button border border-white text-white hover:bg-white hover:text-black"
            >
              Cart ({cartItemCount})
            </Link>
          )}
        </div>
      </header>
      {!isAuthPage && authError && (
        <p className="m-0 bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">
          {authError}
        </p>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/order"
          element={
            <Order
              user={user}
              onAddToCart={!user || user.role === "customer" ? addToCart : undefined}
            />
          }
        />
        <Route
          path="/cart"
          element={
            <CartAccessGate user={user} isLoading={isAuthLoading}>
              <Cart
                items={cartItems}
                onChangeQuantity={changeCartQuantity}
                onRemoveItem={removeCartItem}
                onContinue={continueToCheckout}
              />
            </CartAccessGate>
          }
        />
        <Route
          path="/checkout"
          element={
            <RoleGate
              user={user}
              isLoading={isAuthLoading}
              role="customer"
              returnTo="/checkout"
            >
              <Checkout
                user={user}
                items={cartItems}
                onOrderPlaced={() => setCartItems([])}
              />
            </RoleGate>
          }
        />
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/admin"
          element={
            <RoleGate user={user} isLoading={isAuthLoading} role="admin">
              <Admin />
            </RoleGate>
          }
        />
        <Route
          path="/admin/sales"
          element={
            <RoleGate user={user} isLoading={isAuthLoading} role="admin">
              <AdminSales />
            </RoleGate>
          }
        />
        <Route
          path="/admin/reservations"
          element={
            <RoleGate user={user} isLoading={isAuthLoading} role="admin">
              <AdminReservations />
            </RoleGate>
          }
        />
        <Route
          path="/kitchen"
          element={
            <RoleGate user={user} isLoading={isAuthLoading} role="kitchen">
              <Kitchen />
            </RoleGate>
          }
        />
        <Route
          path="/reservation"
          element={<Reservation />}
        />
        <Route
          path="/contact"
          element={<LocationContact />}
        />
        <Route
          path="*"
          element={
            <main className="p-8 text-center">
              <h1 className="text-3xl font-bold">Page not found</h1>
              <Link to="/" className="mt-4 inline-block underline">
                Return home
              </Link>
            </main>
          }
        />
      </Routes>
      <Toaster position="top-right" richColors />
      {!isAuthPage && <Footer role={user?.role} />}
    </>
  );
}
