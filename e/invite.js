  // The event travels in the part of the link after "#", which browsers never send to a
  // server. It's read and shown right here on the device; nothing is stored or tracked.
  // Everything is shown with textContent, never as HTML.
  const APP_STORE_URL = ""; // Set once Planna is on the App Store.

  function decode(fragment) {
    let base64 = fragment.replace(/-/g, "+").replace(/_/g, "/");
    base64 += "=".repeat((4 - base64.length % 4) % 4);
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function show(id, text) {
    const el = document.getElementById(id);
    el.textContent = text;
    return el;
  }

  try {
    const fragment = location.hash.slice(1);
    const e = decode(fragment);
    if (typeof e.t !== "string" || typeof e.s !== "number" || typeof e.e !== "number") throw new Error("bad invite");
    const start = new Date(e.s * 1000), end = new Date(e.e * 1000);

    if (typeof e.f === "string") show("from", e.f + " invited you to this on Planna.");
    show("title", e.t);
    show("date", start.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }));
    const time = { hour: "numeric", minute: "2-digit" };
    show("time", start.toLocaleTimeString(undefined, time) + " – " + end.toLocaleTimeString(undefined, time));
    if (typeof e.l === "string") {
      show("place", [e.l, e.la].filter(x => typeof x === "string").join("\n"));
      document.getElementById("placeRow").hidden = false;
      const directions = document.getElementById("directions");
      directions.href = (typeof e.lat === "number" && typeof e.lon === "number")
        ? "https://maps.apple.com/?daddr=" + e.lat + "," + e.lon
        : "https://maps.apple.com/?daddr=" + encodeURIComponent([e.l, e.la].filter(Boolean).join(", "));
      directions.hidden = false;
    }
    if (typeof e.n === "string") {
      show("note", e.n);
      document.getElementById("noteRow").hidden = false;
    }
    if (Array.isArray(e.a) && e.a.length) {
      const list = document.getElementById("actionables");
      e.a.filter(x => typeof x === "string").forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
      });
      document.getElementById("actionablesBox").hidden = false;
    }
    // Links to the same site don't open apps, so this uses Planna's own link instead.
    document.getElementById("open").href = "planna://invite#" + fragment;
    if (APP_STORE_URL) {
      const store = document.getElementById("store");
      store.href = APP_STORE_URL;
      store.textContent = "Get Planna on the App Store";
    }
    document.getElementById("invite").hidden = false;
  } catch (_) {
    document.getElementById("broken").hidden = false;
  }
