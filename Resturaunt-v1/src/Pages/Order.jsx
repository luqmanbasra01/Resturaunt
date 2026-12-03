import { useEffect, useState } from "react";
import { toast } from "sonner";
import menuImage1 from "../assets/menu banner/image-cache.webp";
import menuImage2 from "../assets/menu banner/image-cache (1).webp";
import menuImage3 from "../assets/menu banner/image-cache (2).webp";
import menuImage4 from "../assets/menu banner/image-cache (3).webp";
import menuImage5 from "../assets/menu banner/image-cache (4).webp";
import menuImage6 from "../assets/menu banner/image-cache (5).webp";
import menuImage7 from "../assets/menu banner/image-cache (6).webp";

const menuItemImages = import.meta.glob(
  "../assets/menuitem/**/*.{jpg,jpeg,png}",
  { eager: true, import: "default" },
);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const menuCategories = [
  {
    key: "beef-burger",
    folder: "beef burger",
    heading: "BEEF BURGERS",
    banner: menuImage1,
    items: [
      {
        file: "1725569445.jpg",
        name: "Mozzy Beef Melt",
        description: "Beef, mozzarella, signature sauce.",
        price: "Rs. 1,139.00",
      },
      {
        file: "1789642766711.jpeg",
        name: "Brim Burger",
        description: "Cheese and signature sauce on a toasted bun.",
        price: "from Rs. 738.00",
      },
      {
        file: "1725571648.jpg",
        name: "The Meltdown",
        description: "Hot cheese, beef, lettuce, signature sauce.",
        price: "from Rs. 788.00",
      },
      {
        file: "1725569506.jpg",
        name: "Fiery Brimstone",
        description: "Jalapeños, cheese, lettuce, spicy sauce.",
        price: "from Rs. 788.00",
      },
      {
        file: "1725569480.jpg",
        name: "Smashed Shrooms",
        description: "Mushrooms, onions, cheese, signature sauce.",
        price: "from Rs. 837.00",
      },
      {
        file: "1750347540089.jpg",
        name: "BBQ Rasher",
        description: "Bacon, cheese, onion ring, lettuce, BBQ.",
        price: "from Rs. 941.00",
      },
    ],
  },
  {
    key: "chicken-burger",
    folder: "chicken burger",
    heading: "CHICKEN BURGERS",
    banner: menuImage2,
    items: [
      {
        file: "1725569527.jpg",
        name: "Chicken Run",
        description: "Crispy chicken, cheese, lettuce, creamy mayo.",
        price: "from Rs. 819.00",
      },
      {
        file: "1732971588.jpg",
        name: "Brim Zing",
        description: "Crunchy chicken, signature sauce, lettuce.",
        price: "from Rs. 819.00",
      },
      {
        file: "1725572649.jpg",
        name: "Chicken Meltdown",
        description: "Chicken, cheese, lettuce, onions, Brim sauce.",
        price: "from Rs. 869.00",
      },
      {
        file: "1725571275.jpg",
        name: "Chipotle Chicken",
        description: "Chipotle chicken, jalapeños, cheese.",
        price: "from Rs. 869.00",
      },
      {
        file: "1725569581.jpg",
        name: "Fiery Chicken",
        description: "Chicken, cheese, lettuce, gherkins, spicy sauce.",
        price: "from Rs. 869.00",
      },
      {
        file: "1789641841925.jpeg",
        name: "Nash'd OG",
        description: "Nashville-hot chicken with pickles.",
        price: "from Rs. 882.00",
      },
    ],
  },
  {
    key: "wrap",
    folder: "wrap",
    heading: "JUICY WRAPS",
    banner: menuImage3,
    items: [
      {
        file: "1766072593565.jpg",
        name: "Holy Chipotle",
        description: "Chipotle chicken and crisp veggies.",
        price: "Rs. 887.00",
      },
      {
        file: "1766072686429.jpg",
        name: "Zesty Garlic Drip",
        description: "Zesty garlic and tender chicken.",
        price: "Rs. 887.00",
      },
      {
        file: "1766072847912.jpg",
        name: "Royale Ranch",
        description: "Herby ranch with crispy chicken.",
        price: "Rs. 887.00",
      },
      {
        file: "1792704938366.jpeg",
        name: "Nash'd Wrap",
        description: "Nashville tenders, slaw, and sauce.",
        price: "Rs. 986.00",
      },
    ],
  },
  {
    key: "hot-dog",
    folder: "hot dog",
    heading: "HOT DOGS",
    banner: menuImage4,
    items: [
      {
        file: "1725570354.jpg",
        name: "Classic Hot Dog",
        description: "Ketchup, mustard, and melted cheese.",
        price: "Rs. 689.00",
      },
      {
        file: "1725570372.jpg",
        name: "Smokin Dog",
        description: "Jalapeño, cheese, smoky seasoning, sauce.",
        price: "Rs. 788.00",
      },
      {
        file: "1725570896.jpg",
        name: "Loaded Dog",
        description: "Bacon, onions, cheese, ketchup, signature sauce.",
        price: "Rs. 986.00",
      },
    ],
  },
  {
    key: "fries",
    folder: "fries",
    heading: "FRIES",
    banner: menuImage5,
    items: [
      {
        file: "1725570913.jpg",
        name: "Classic Fries",
        description: "Golden fries seasoned with sea salt.",
        price: "Rs. 342.00",
      },
      {
        file: "1725570924.jpg",
        name: "Herb And Garlic Fries",
        description: "Fries with herbs and roasted garlic.",
        price: "Rs. 392.00",
      },
      {
        file: "1763727801523.jpg",
        name: "Garlic Mayo Fries",
        description: "Fries drizzled with creamy garlic mayo.",
        price: "Rs. 446.00",
      },
      {
        file: "1784114322006.jpeg",
        name: "Classic Curly",
        description: "Crispy curly fries, lightly seasoned.",
        price: "Rs. 441.00",
      },
    ],
  },
  {
    key: "appetizers",
    folder: "apetizer",
    heading: "APPETIZERS",
    banner: menuImage6,
    items: [
      {
        file: "1725612983.jpg",
        name: "Onion Rings",
        description: "Golden onion rings served with dipping sauce.",
        price: "Rs. 423.00",
      },
      {
        file: "1725612921.jpg",
        name: "Mozzy Bites - Classic",
        description: "Crispy bites with melted mozzarella.",
        price: "Rs. 545.00",
      },
      {
        file: "1725612932.jpg",
        name: "Mozzarella Dipper",
        description: "Crispy mozzarella sticks with a creamy dip.",
        price: "Rs. 590.00",
      },
      {
        file: "1725612962.jpg",
        name: "Pepperi Bites",
        description: "Crunchy cheese bites with pepperoni.",
        price: "Rs. 590.00",
      },
      {
        file: "1785735852373.jpeg",
        name: "Mozzy Bites - Nash'd",
        description: "Mozzarella bites with Nashville spice.",
        price: "Rs. 594.00",
      },
      {
        file: "1779355559449.jpg",
        name: "Chicken Tenders",
        description: "Seasoned crispy chicken strips.",
        price: "Rs. 743.00",
      },
    ],
  },
  {
    key: "loaded-fries",
    folder: "Loaded Fries",
    heading: "LOADED FRIES",
    banner: menuImage7,
    items: [
      {
        file: "1725572084.jpg",
        name: "Commando Fries",
        description: "Crispy chicken, cheese, Brim sauce.",
        price: "Rs. 644.00",
      },
      {
        file: "1725572095.jpg",
        name: "Dynamite Fries",
        description: "Hot cheese, jalapeños, chipotle drizzle.",
        price: "Rs. 675.00",
      },
      {
        file: "1735305160.jpg",
        name: "Chicken Brim Box",
        description: "Fries, cheese, Brim sauce, crispy chicken.",
        price: "Rs. 918.00",
      },
      {
        file: "1779356473938.jpg",
        name: "Nash'd Loaded Fries",
        description: "Nashville chicken, creamy sauce, pickles.",
        price: "Rs. 986.00",
      },
      {
        file: "1782723818336.jpeg",
        name: "Beef Brim Box",
        description: "Beef, cheese, jalapeño, chipotle sauce.",
        price: "Rs. 1,017.00",
      },
    ],
  },
];

function getMenuItemImage(folder, filename) {
  const imagePath = `../assets/menuitem/${folder}/${filename}`;
  const image = menuItemImages[imagePath];
  if (!image) {
    throw new Error(`Menu image not found: ${imagePath}`);
  }
  return image;
}

function MenuItemCard({ image, item, canDelete, isDeleting, onDelete, onAddToCart }) {
  const price =
    typeof item.price === "number"
      ? `Rs. ${item.price.toLocaleString("en-PK", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : item.price;

  return (
    <article className="flex h-44 items-center gap-4 overflow-hidden rounded-xl border border-gray-200 bg-white p-[10px] shadow-md">
      <div className="h-36 w-36 shrink-0 overflow-hidden rounded-lg">
        <img
          src={image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-300 ease-in-out hover:scale-105"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start justify-between self-stretch py-1">
        <div className="min-w-0 pl-1">
          <h3 className="m-0 line-clamp-2 font-sans text-base font-extrabold leading-5 tracking-tight text-gray-900">
            {item.name}
          </h3>
          <p className="mt-1 line-clamp-2 min-w-0 break-words text-[11px] font-medium leading-[14px] text-gray-600">
            {item.description}
          </p>
        </div>
        <div className="flex w-full flex-col items-center gap-1">
          <span className="flex w-full items-center justify-center rounded-md bg-black px-3 py-0.5 text-xs font-bold text-white">
            {price}
          </span>
          {canDelete ? (
            <button
              type="button"
              onClick={() => onDelete(item)}
              disabled={isDeleting}
              className="flex h-8 w-full items-center justify-center whitespace-nowrap rounded-lg bg-red-700 px-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-60"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart?.(item)}
              className="flex h-8 w-full items-center justify-center whitespace-nowrap rounded-lg border border-black bg-black px-2 text-xs font-bold text-white hover:bg-white hover:text-black"
            >
              {onAddToCart ? "Add to cart" : "Order"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read the selected image."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export default function Order({ user, onAddToCart }) {
  const canAddItems = user?.role === "admin" || user?.role === "kitchen";
  const canDeleteItems = user?.role === "admin";
  const [savedMenu, setSavedMenu] = useState({ items: [], hiddenItems: [] });
  const [menuError, setMenuError] = useState("");
  const [addingCategory, setAddingCategory] = useState("");
  const [savingCategory, setSavingCategory] = useState("");
  const [deletingItem, setDeletingItem] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadMenuItems() {
      try {
        const response = await fetch(`${API_URL}/api/menu-items`, {
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load additional menu items.");
        }
        if (!Array.isArray(result.items) || !Array.isArray(result.hiddenItems)) {
          throw new Error("The menu response was not in the expected format.");
        }
        if (isMounted) {
          setSavedMenu(result);
        }
      } catch (error) {
        if (isMounted) {
          console.error("Could not load additional menu items:", error);
        }
      }
    }

    loadMenuItems();
    return () => {
      isMounted = false;
    };
  }, []);

  async function addItem(event, category) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const imageFile = formData.get("image");
    if (!(imageFile instanceof File) || !imageFile.size) {
      setMenuError("Choose an image for the menu item.");
      return;
    }
    if (imageFile.size > 4 * 1024 * 1024) {
      setMenuError("Choose an image smaller than 4 MB.");
      return;
    }

    setSavingCategory(category.key);
    setMenuError("");
    try {
      const image = await readImageAsDataUrl(imageFile);
      const response = await fetch(`${API_URL}/api/menu-items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          categoryKey: category.key,
          name: String(formData.get("title") || "").trim(),
          description: String(formData.get("description") || "").trim(),
          price: Number(formData.get("price")),
          image,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not add the menu item.");
      }

      setSavedMenu((current) => ({
        ...current,
        items: [...current.items, result.item],
      }));
      form.reset();
      setAddingCategory("");
      toast.success("Item added.");
    } catch (error) {
      setMenuError(error instanceof Error ? error.message : "Could not add the menu item.");
    } finally {
      setSavingCategory("");
    }
  }

  async function deleteItem(category, item) {
    const itemKey = item.id || `legacy:${category.key}:${item.file}`;
    if (!window.confirm(`Delete "${item.name}" from ${category.heading}?`)) {
      return;
    }

    setDeletingItem(itemKey);
    setMenuError("");
    const isLegacyItem = !item.id;
    try {
      const response = await fetch(
        isLegacyItem
          ? `${API_URL}/api/menu-items/legacy`
          : `${API_URL}/api/menu-items/${encodeURIComponent(item.id)}`,
        {
          method: "DELETE",
          headers: isLegacyItem ? { "Content-Type": "application/json" } : undefined,
          credentials: "include",
          body: isLegacyItem
            ? JSON.stringify({ categoryKey: category.key, legacyKey: item.file })
            : undefined,
        },
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not delete the menu item.");
      }

      if (isLegacyItem) {
        setSavedMenu((current) => ({
          ...current,
          hiddenItems: [...current.hiddenItems, result],
        }));
      } else {
        setSavedMenu((current) => ({
          ...current,
          items: current.items.filter((savedItem) => savedItem.id !== result.id),
        }));
      }
      toast.success("Item deleted.");
    } catch (error) {
      setMenuError(error instanceof Error ? error.message : "Could not delete the menu item.");
    } finally {
      setDeletingItem("");
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] px-4 pb-16 sm:px-8 lg:px-10">
      <h1
        className="menu-page-heading m-0 text-center text-5xl font-extrabold text-black sm:text-7xl"
      >
        Menu
      </h1>

      {menuError && <p className="mx-auto mt-6 max-w-6xl text-sm text-red-700" role="alert">{menuError}</p>}

      {menuCategories.map((category) => {
        const hiddenKeys = new Set(
          savedMenu.hiddenItems
            .filter((item) => item.categoryKey === category.key)
            .map((item) => item.legacyKey),
        );
        const categoryItems = [
          ...category.items
            .filter((item) => !hiddenKeys.has(item.file))
            .map((item) => ({ ...item, categoryKey: category.key })),
          ...savedMenu.items.filter((item) => item.categoryKey === category.key),
        ];

        return (
          <section key={category.key} className="mt-16">
            <h2
              className="menu-section-heading m-0 text-center text-3xl font-extrabold text-black sm:text-4xl"
            >
              {category.heading}
            </h2>
            {canAddItems && (
              <div className="mx-auto mt-5 flex max-w-6xl justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setMenuError("");
                    setAddingCategory((current) => current === category.key ? "" : category.key);
                  }}
                  className="rounded-lg bg-black px-4 py-2 text-sm font-bold text-white hover:bg-gray-800"
                >
                  {addingCategory === category.key ? "Close" : "+ Add item"}
                </button>
              </div>
            )}
            {canAddItems && addingCategory === category.key && (
              <form
                onSubmit={(event) => addItem(event, category)}
                className="mx-auto mt-4 grid max-w-6xl grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow sm:grid-cols-2"
              >
                <input
                  name="title"
                  type="text"
                  required
                  maxLength={80}
                  placeholder="Item title"
                  aria-label="Item title"
                  className="rounded-lg border border-gray-300 px-3 py-2"
                />
                <input
                  name="description"
                  type="text"
                  required
                  maxLength={180}
                  placeholder="Description"
                  aria-label="Description"
                  className="rounded-lg border border-gray-300 px-3 py-2"
                />
                <input
                  name="price"
                  type="number"
                  required
                  min="0.01"
                  max="100000000"
                  step="0.01"
                  placeholder="Price (Rs.)"
                  aria-label="Price in rupees"
                  className="rounded-lg border border-gray-300 px-3 py-2"
                />
                <label className="flex items-center rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600">
                  <span className="mr-3 shrink-0">Picture</span>
                  <input
                    name="image"
                    type="file"
                    required
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Menu item picture"
                    className="min-w-0"
                  />
                </label>
                <div className="flex gap-2 sm:col-span-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setAddingCategory("")}
                    className="rounded-lg bg-gray-200 px-4 py-2 text-sm font-bold text-black"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCategory === category.key}
                    className="rounded-lg bg-black px-4 py-2 text-sm font-bold text-white disabled:opacity-60"
                  >
                    {savingCategory === category.key ? "Adding..." : "Add item"}
                  </button>
                </div>
              </form>
            )}
            <div className="mt-8 flex justify-center">
              <img
                className="h-auto w-[90%] max-w-6xl"
                src={category.banner}
                alt={`${category.heading} menu banner`}
              />
            </div>
            <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categoryItems.map((item) => (
                <MenuItemCard
                  key={item.id || item.file}
                  image={item.image || getMenuItemImage(category.folder, item.file)}
                  item={item}
                  canDelete={canDeleteItems}
                  isDeleting={deletingItem === (item.id || `legacy:${category.key}:${item.file}`)}
                  onDelete={(menuItem) => deleteItem(category, menuItem)}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}

