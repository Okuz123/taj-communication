(function () {
  "use strict";

  const originalAdd = window.Store && window.Store.add;

  if (!window.Store || typeof originalAdd !== "function") {
    console.error("TAJ: Existing order store was not found.");
    return;
  }

  window.Store.add = function (order) {
    const account = window.TajAccounts &&
      typeof window.TajAccounts.current === "function"
      ? window.TajAccounts.current()
      : null;

    if (!window.TAJ_ORDERS || !window.TAJ_DB) {
      throw new Error("Online ordering is unavailable. Please try again later.");
    }

    if (!account) {
      throw new Error("Please sign in before submitting your order.");
    }

    const customer = order.customer || {};
    const items = Array.isArray(order.items) ? order.items : [];

    const summary = items.map(function (item) {
      return String(item.label || "Item") +
        " x" + Number(item.qty || 1);
    }).join(", ");

    const amount = Number(order.amount || 0);

    const payload = {
      order_type: order.type,
      item_summary: summary || "Shop request",
      customer_name: customer.name || account.name || "",
      customer_phone: customer.phone || account.phone || "",
      amount: amount
    };

    const pending = window.TAJ_ORDERS.create(payload);

    window.TAJ_LAST_ORDER_PROMISE = pending.then(function (saved) {
      window.dispatchEvent(new CustomEvent("taj:order-created", {
        detail: saved
      }));
      return saved;
    });

    return order;
  };

  console.info("TAJ: Online order bridge installed.");
})();
