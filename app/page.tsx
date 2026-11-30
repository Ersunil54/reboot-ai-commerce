"use client";

import { FormEvent, useMemo, useState } from "react";

type Product = {
  name: string;
  price: number;
  width: number;
  material: string;
  color: string;
  kind: string;
};

type Message = { user: boolean; text: string };
type CartItem = { productIndex: number; finish: string; qty: number };

const PRODUCTS: Product[] = [
  { name: "Arden Sofa", price: 42000, width: 210, material: "Textured fabric", color: "Beige", kind: "sofa" },
  { name: "Olive Sofa", price: 47500, width: 225, material: "Performance fabric", color: "Olive", kind: "sofa" },
  { name: "Mira Lounge Chair", price: 18500, width: 78, material: "Natural wood", color: "Cream", kind: "chair" },
  { name: "Halo Pendant Light", price: 8500, width: 40, material: "Brass", color: "Gold", kind: "light" },
];

const MERCHANT_PAGES = [
  "Getting started",
  "Shopify connection",
  "Dashboard",
  "AI configuration",
  "Product catalogue",
  "Analytics",
];

const SHOPPER_PAGES = [
  "Design assistant",
  "Product discovery",
  "Compare furniture",
  "Product details",
  "Cart & checkout",
];

const money = (amount: number) =>
  "₹" + amount.toLocaleString("en-IN");

function FurnitureArt({ product }: { product: Product }) {
  const fill = product.color === "Olive" ? "#82906b" : "#b8a58c";

  return (
    <div className="art">
      <svg
        viewBox="0 0 240 130"
        role="img"
        aria-label={`${product.name} illustration`}
      >
        {product.kind === "light" ? (
          <>
            <path d="M120 0v40" stroke="#756344" strokeWidth="4" />
            <path d="M80 40h80l25 55H55z" fill="#b49b62" />
          </>
        ) : (
          <>
            <rect
              x={product.kind === "chair" ? 70 : 35}
              y="35"
              width={product.kind === "chair" ? 100 : 170}
              height="65"
              rx="18"
              fill={fill}
            />
            <rect
              x="30"
              y="72"
              width="180"
              height="30"
              rx="10"
              fill={fill}
              stroke="#8c806e"
            />
            <rect x="38" y="100" width="7" height="15" fill="#705b45" />
            <rect x="195" y="100" width="7" height="15" fill="#705b45" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function Home() {
  const [mode, setMode] = useState<"merchant" | "shopper">("merchant");
  const [page, setPage] = useState(0);

  const [connected, setConnected] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [brand, setBrand] = useState("Mia");
  const [welcome, setWelcome] = useState(
    "Hello! What space are you looking to style?"
  );

  const [store, setStore] = useState("Casa Living");
  const [storeInput, setStoreInput] = useState("Casa Living");

  const [selected, setSelected] = useState(0);
  const [finish, setFinish] = useState("Beige");
  const [qty, setQty] = useState(1);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [matches, setMatches] = useState<number[]>([0, 1, 2, 3]);
  const [compare, setCompare] = useState<number[]>([0, 1]);
  const [messages, setMessages] = useState<Message[]>([]);

  const [events, setEvents] = useState({
    chat: 0,
    click: 0,
    cart: 0,
    checkout: 0,
  });

  const [budget, setBudget] = useState(Number.POSITIVE_INFINITY);
  const [maxWidth, setMaxWidth] = useState(Number.POSITIVE_INFINITY);
  const [category, setCategory] = useState("");
  const [notice, setNotice] = useState("");

  const pages = mode === "merchant" ? MERCHANT_PAGES : SHOPPER_PAGES;

  const total = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + PRODUCTS[item.productIndex].price * item.qty,
        0
      ),
    [cart]
  );

  function toast(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  function go(
    nextPage: number,
    nextMode: "merchant" | "shopper" = mode
  ) {
    setMode(nextMode);
    setPage(nextPage);
  }

  function openDetail(index: number) {
    setSelected(index);
    setFinish(PRODUCTS[index].color);
    setQty(1);
    setEvents((current) => ({
      ...current,
      click: current.click + 1,
    }));
    go(3, "shopper");
  }

  function toggleCompare(index: number) {
    setCompare((current) => {
      if (current.includes(index)) {
        return current.filter((item) => item !== index);
      }

      // The comparison screen supports up to three products.
      if (current.length >= 3) {
        toast("You can compare up to three products.");
        return current;
      }

      return [...current, index];
    });
  }

  function sendMessage(raw: string) {
    const value = raw.trim();
    if (!value) return;

    // Normalise punctuation so values such as ₹50,000 can be parsed.
    const query = value.toLowerCase().replace(/,/g, "");
    const isReset = /reset|start over|clear filters/.test(query);

    let nextBudget = budget;
    let nextWidth = maxWidth;
    let nextCategory = category;

    // Supports: "under ₹50000", "below 50,000", "budget 50k".
    const budgetMatch = query.match(
      /(?:under|below|less than|max(?:imum)?|budget(?: of)?|₹|rs\.?)\s*₹?\s*(\d+(?:\.\d+)?)\s*(k)?/
    );

    if (budgetMatch) {
      nextBudget =
        Number(budgetMatch[1]) * (budgetMatch[2] ? 1000 : 1);
    }

    // Supports: "8 feet", "8 ft", "240 cm", "90 inches", "8-foot".
    const widthMatch = query.match(
      /(\d+(?:\.\d+)?)\s*-?\s*(cm|centimeters?|feet|foot|ft|inches?|inch|in)\b/
    );

    if (widthMatch) {
      const amount = Number(widthMatch[1]);
      const unit = widthMatch[2];

      if (unit === "cm" || unit.startsWith("centimeter")) {
        nextWidth = amount;
      } else if (
        unit === "feet" ||
        unit === "foot" ||
        unit === "ft"
      ) {
        nextWidth = amount * 30.48;
      } else {
        nextWidth = amount * 2.54;
      }
    }

    if (/\bsofas?\b/.test(query)) {
      nextCategory = "sofa";
    } else if (/\bchairs?\b/.test(query)) {
      nextCategory = "chair";
    } else if (/\b(lights?|lighting|lamps?)\b/.test(query)) {
      nextCategory = "light";
    }

    if (isReset) {
      nextBudget = Number.POSITIVE_INFINITY;
      nextWidth = Number.POSITIVE_INFINITY;
      nextCategory = "";
    }

    const found = PRODUCTS.map((_, index) => index).filter((index) => {
      const product = PRODUCTS[index];

      const matchesBudget = product.price <= nextBudget;
      const matchesWidth = product.width <= nextWidth;
      const matchesCategory =
        !nextCategory || product.kind === nextCategory;

      return matchesBudget && matchesWidth && matchesCategory;
    });

    setBudget(nextBudget);
    setMaxWidth(nextWidth);
    setCategory(nextCategory);
    setMatches(found);

    const activeFilters: string[] = [];

    if (Number.isFinite(nextBudget)) {
      activeFilters.push(`budget up to ${money(nextBudget)}`);
    }

    if (Number.isFinite(nextWidth)) {
      activeFilters.push(`width up to ${Math.round(nextWidth)} cm`);
    }

    if (nextCategory) {
      activeFilters.push(`category: ${nextCategory}`);
    }

    let reply: string;

    if (isReset) {
      reply =
        "I've cleared your shopping filters. You can start a new search.";
    } else if (found.length > 0) {
      reply =
        `I found ${found.length} matching demo product(s): ` +
        `${found.map((index) => PRODUCTS[index].name).join(", ")}.` +
        (activeFilters.length
          ? ` Applied ${activeFilters.join(" · ")}.`
          : "") +
        " Open Product Discovery to view and compare them. " +
        "Please verify room access and measurements before purchasing.";
    } else {
      reply =
        "I couldn't find an exact match in this demo catalogue. " +
        "Try increasing your budget, changing the available width, " +
        "or resetting the filters.";
    }

    // Add each customer message exactly once, followed by one assistant reply.
    setMessages((current) => [
      ...current,
      { user: true, text: value },
      { user: false, text: reply },
    ]);

    setEvents((current) => ({
      ...current,
      chat: current.chat + 1,
    }));
  }

  function addToCart() {
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      toast("Please select a quantity between 1 and 10.");
      return;
    }

    setCart((current) => [
      ...current,
      { productIndex: selected, finish, qty },
    ]);

    setEvents((current) => ({
      ...current,
      cart: current.cart + 1,
    }));

    toast("Added to simulated cart.");
    go(4, "shopper");
  }

  function removeCart(index: number) {
    setCart((current) => current.filter((_, i) => i !== index));
  }

  function checkout() {
    setEvents((current) => ({
      ...current,
      checkout: current.checkout + 1,
    }));

    toast("Demo checkout reached — no payment or order created.");
  }

  function productCards(ids: number[]) {
    return (
      <div className="grid">
        {ids.map((index) => {
          const product = PRODUCTS[index];

          return (
            <div className="product" key={index}>
              <FurnitureArt product={product} />
              <h3>{product.name}</h3>
              <b>{money(product.price)}</b>
              <p className="muted">
                {product.width} cm · {product.material} · {product.color}
              </p>

              <button onClick={() => openDetail(index)}>
                View details
              </button>{" "}

              <button
                className="secondary"
                onClick={() => toggleCompare(index)}
              >
                {compare.includes(index) ? "✓ Compare" : "Compare"}
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  function stat(label: string, value: string | number) {
    return (
      <section className="panel">
        <small>{label}</small>
        <div className="big">{value}</div>
      </section>
    );
  }

  return (
    <>
      <header>
        <div>
          <b>CASA LIVING</b>{" "}
          <span className="muted">× Reboot AI Commerce</span>
          <br />
          <small>Home & Living · Interactive prototype</small>
        </div>

        <div>
          <button
            onClick={() => go(0, "merchant")}
            className={mode === "merchant" ? "" : "secondary"}
          >
            Merchant
          </button>{" "}
          <button
            onClick={() => go(0, "shopper")}
            className={mode === "shopper" ? "" : "secondary"}
          >
            Shopper
          </button>
        </div>
      </header>

      <main>
        <nav>
          {pages.map((name, index) => (
            <button
              key={name}
              className={index === page ? "active" : "navButton"}
              onClick={() => go(index)}
            >
              {name}
            </button>
          ))}
        </nav>

        <article>
          <small>
            {mode.toUpperCase()} / {store}
          </small>
          <h1>{pages[page]}</h1>

          {mode === "merchant" ? (
            <>
              {page === 0 && (
                <section className="panel">
                  <h2>Help every customer find their space.</h2>
                  <p>
                    Connect your store, configure your assistant and launch
                    guided shopping.
                  </p>

                  <label>Store name</label>
                  <input
                    value={storeInput}
                    onChange={(event) => setStoreInput(event.target.value)}
                  />

                  <div className="actions">
                    <button
                      onClick={() => {
                        setStore(storeInput.trim() || "Casa Living");
                        go(1);
                      }}
                    >
                      Start setup →
                    </button>
                  </div>
                </section>
              )}

              {page === 1 && (
                <section className="panel">
                  <h2>Shopify integration</h2>
                  <label>Store domain</label>
                  <input defaultValue="casaliving.myshopify.com" />

                  <p>
                    Status:{" "}
                    {connected
                      ? "Connected · 4 demo products synced"
                      : "Not connected"}
                  </p>

                  <button
                    onClick={() => {
                      setConnected(true);
                      toast("Demo catalogue synced.");
                      go(2);
                    }}
                  >
                    {connected ? "Continue to dashboard" : "Connect demo store"}
                  </button>

                  <p className="muted">
                    This is a local demo connection only. Real Shopify OAuth
                    will be implemented in a later step.
                  </p>
                </section>
              )}

              {page === 2 && (
                <>
                  <div className="grid">
                    {stat("Store", connected ? "Connected" : "Not connected")}
                    {stat("Products", connected ? 4 : 0)}
                    {stat("Conversations", events.chat)}
                    {stat("Cart additions", events.cart)}
                  </div>

                  <section className="panel">
                    <h2>Setup checklist</h2>
                    <p>{connected ? "✓" : "○"} Store connection and catalogue</p>
                    <p>{enabled ? "✓" : "○"} Assistant enabled</p>

                    <div className="actions">
                      <button onClick={() => go(3)}>
                        Configure assistant
                      </button>
                      <button
                        className="secondary"
                        onClick={() => go(0, "shopper")}
                      >
                        Test shopper journey
                      </button>
                    </div>
                  </section>
                </>
              )}

              {page === 3 && (
                <section className="panel">
                  <label>Assistant name</label>
                  <input
                    value={brand}
                    onChange={(event) => setBrand(event.target.value)}
                  />

                  <label>Welcome message</label>
                  <input
                    value={welcome}
                    onChange={(event) => setWelcome(event.target.value)}
                  />

                  <label>Assistant status</label>
                  <select
                    value={enabled ? "yes" : "no"}
                    onChange={(event) =>
                      setEnabled(event.target.value === "yes")
                    }
                  >
                    <option value="yes">Enabled</option>
                    <option value="no">Disabled</option>
                  </select>

                  <div className="actions">
                    <button
                      onClick={() => {
                        toast("Settings saved in this browser session.");
                        go(2);
                      }}
                    >
                      Save configuration
                    </button>
                  </div>
                </section>
              )}

              {page === 4 &&
                (connected ? (
                  productCards([0, 1, 2, 3])
                ) : (
                  <section className="panel">
                    Connect your demo store to view the catalogue.{" "}
                    <button onClick={() => go(1)}>Connect</button>
                  </section>
                ))}

              {page === 5 && (
                <>
                  <div className="grid">
                    {stat("Messages", events.chat)}
                    {stat("Product clicks", events.click)}
                    {stat("Cart additions", events.cart)}
                    {stat("Checkout clicks", events.checkout)}
                  </div>
                  <p className="muted">
                    Counts reflect interactions in this browser session only.
                  </p>
                </>
              )}
            </>
          ) : (
            <>
              {!enabled ? (
                <section className="panel">
                  The merchant has disabled the assistant.
                </section>
              ) : (
                <>
                  {page === 0 && (
                    <section className="panel">
                      <h2>{brand} · Home styling assistant</h2>

                      <div className="chat" aria-live="polite">
                        <div className="bubble">{welcome}</div>

                        {messages.map((message, index) => (
                          <div
                            key={index}
                            className={`bubble ${
                              message.user ? "user" : ""
                            }`}
                          >
                            {message.text}
                          </div>
                        ))}
                      </div>

                      <div className="actions">
                        <button
                          className="secondary"
                          onClick={() => sendMessage("Sofa under ₹50,000")}
                        >
                          Sofa under ₹50,000
                        </button>

                        <button
                          className="secondary"
                          onClick={() => sendMessage("Small living room")}
                        >
                          Small living room
                        </button>

                        <button
                          className="secondary"
                          onClick={() => sendMessage("Lighting")}
                        >
                          Lighting
                        </button>
                      </div>

                      <form
                        className="compose"
                        onSubmit={(event: FormEvent<HTMLFormElement>) => {
                          event.preventDefault();

                          const form = event.currentTarget;
                          const input = form.elements.namedItem(
                            "message"
                          ) as HTMLInputElement;

                          sendMessage(input.value);
                          form.reset();
                        }}
                      >
                        <input
                          name="message"
                          placeholder="Describe your space…"
                          autoComplete="off"
                          required
                        />
                        <button type="submit">Send</button>
                      </form>

                      <div className="actions">
                        <button onClick={() => go(1)}>
                          Explore recommendations →
                        </button>
                      </div>
                    </section>
                  )}

                  {page === 1 && (
                    <>
                      <p className="muted">
                        {matches.length} matching products · Demo catalogue
                      </p>

                      {matches.length > 0 ? (
                        productCards(matches)
                      ) : (
                        <section className="panel">
                          No exact matches. Try changing your budget or
                          dimensions.
                        </section>
                      )}

                      <button onClick={() => go(2)}>
                        Compare selected →
                      </button>
                    </>
                  )}

                  {page === 2 && (
                    <section className="panel">
                      {compare.length < 2 ? (
                        <>
                          Select at least two products in discovery.{" "}
                          <button onClick={() => go(1)}>Discover</button>
                        </>
                      ) : (
                        <div className="tableWrap">
                          <table>
                            <thead>
                              <tr>
                                <th>Specification</th>
                                {compare.map((index) => (
                                  <th key={index}>{PRODUCTS[index].name}</th>
                                ))}
                              </tr>
                            </thead>

                            <tbody>
                              {(
                                [
                                  ["Price", "price"],
                                  ["Width", "width"],
                                  ["Material", "material"],
                                  ["Colour", "color"],
                                ] as const
                              ).map(([label, key]) => (
                                <tr key={key}>
                                  <td>{label}</td>
                                  {compare.map((index) => (
                                    <td key={index}>
                                      {key === "price"
                                        ? money(PRODUCTS[index].price)
                                        : `${PRODUCTS[index][key]}${
                                            key === "width" ? " cm" : ""
                                          }`}
                                    </td>
                                  ))}
                                </tr>
                              ))}

                              <tr>
                                <td />
                                {compare.map((index) => (
                                  <td key={index}>
                                    <button onClick={() => openDetail(index)}>
                                      Choose
                                    </button>
                                  </td>
                                ))}
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      )}
                    </section>
                  )}

                  {page === 3 && (
                    <div className="grid">
                      <section className="panel">
                        <FurnitureArt product={PRODUCTS[selected]} />
                        <h2>{PRODUCTS[selected].name}</h2>
                        <div className="big">
                          {money(PRODUCTS[selected].price)}
                        </div>
                        <p>
                          {PRODUCTS[selected].width} cm ·{" "}
                          {PRODUCTS[selected].material}
                        </p>
                      </section>

                      <section className="panel">
                        <h2>Configure product</h2>

                        <label>Finish</label>
                        <select
                          value={finish}
                          onChange={(event) => setFinish(event.target.value)}
                        >
                          {[
                            ...new Set([
                              PRODUCTS[selected].color,
                              "Grey",
                              "Beige",
                            ]),
                          ].map((color) => (
                            <option key={color}>{color}</option>
                          ))}
                        </select>

                        <label>Quantity</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={qty}
                          onChange={(event) =>
                            setQty(
                              Math.max(
                                1,
                                Math.min(10, Number(event.target.value) || 1)
                              )
                            )
                          }
                        />

                        <p className="muted">
                          Demo variants · Check doorway and delivery access
                          separately.
                        </p>

                        <button onClick={addToCart}>
                          Add to demo cart →
                        </button>
                      </section>
                    </div>
                  )}

                  {page === 4 && (
                    <section className="panel">
                      {cart.length > 0 ? (
                        <>
                          {cart.map((item, index) => (
                            <p key={index}>
                              <b>{PRODUCTS[item.productIndex].name}</b> ·{" "}
                              {item.finish} · Qty {item.qty} ·{" "}
                              {money(
                                PRODUCTS[item.productIndex].price * item.qty
                              )}{" "}
                              <button
                                className="secondary"
                                onClick={() => removeCart(index)}
                              >
                                Remove
                              </button>
                            </p>
                          ))}

                          <h2>Total {money(total)}</h2>
                          <button onClick={checkout}>
                            Proceed to demo checkout
                          </button>
                        </>
                      ) : (
                        "Your cart is empty."
                      )}
                    </section>
                  )}

                  <button
                    className="secondary"
                    onClick={() => go(1)}
                  >
                    Continue shopping
                  </button>
                </>
              )}
            </>
          )}
        </article>
      </main>

      <footer>
        Prototype only · Simulated catalogue, AI, Shopify and checkout · No
        payments
      </footer>

      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
