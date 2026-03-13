const summaryGrid = document.getElementById("summaryGrid");
const ordersTable = document.getElementById("ordersTable");
const baristaAssignments = document.getElementById("baristaAssignments");
const menuPricing = document.getElementById("menuPricing");
const rushStatus = document.getElementById("rushStatus");
const hourRange = document.getElementById("hourRange");
const hourValue = document.getElementById("hourValue");
const refreshButton = document.getElementById("refreshButton");

function formatHour(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function formatMoney(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function renderSummary(summary) {
  const cards = [
    {
      label: "Simulated Hour",
      value: formatHour(summary.currentHour),
      subtle: summary.rushHour ? "Rush hour active" : "Normal demand",
    },
    {
      label: "Orders in Queue",
      value: String(summary.totalOrders),
      subtle: `${summary.assignedOrders} assigned`,
    },
    {
      label: "Top Priority",
      value: summary.topPriorityOrder?.id || "None",
      subtle: summary.topPriorityOrder
        ? `${summary.topPriorityOrder.drinkId} scored ${summary.topPriorityOrder.priorityScore}`
        : "No active orders",
    },
    {
      label: "Lead Barista",
      value: summary.topPriorityOrder?.assignedBarista || "Unassigned",
      subtle: `${summary.unassignedOrders} orders waiting`,
    },
  ];

  summaryGrid.innerHTML = cards
    .map(
      (card) => `
        <article class="metric-card">
          <p class="metric-label">${card.label}</p>
          <p class="metric-value">${card.value}</p>
          <p class="metric-subtle">${card.subtle}</p>
        </article>
      `,
    )
    .join("");
}

function renderOrders(orders) {
  ordersTable.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Order</th>
          <th>Drink</th>
          <th>Priority</th>
          <th>Customer</th>
          <th>Channel</th>
          <th>Barista</th>
        </tr>
      </thead>
      <tbody>
        ${orders
          .map(
            (order) => `
              <tr>
                <td>${order.id}</td>
                <td>${order.menuItem.name}</td>
                <td>${order.priorityScore}</td>
                <td>${order.customerTier === "vip" ? '<span class="vip-badge">VIP</span>' : "Standard"}</td>
                <td><span class="channel-badge">${order.channel}</span></td>
                <td>${order.assignedBarista?.name || "Unassigned"}</td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;
}

function renderAssignments(orders) {
  baristaAssignments.innerHTML = orders
    .map(
      (order) => `
        <article class="list-card">
          <strong>${order.assignedBarista?.name || "Unassigned"} takes ${order.menuItem.name}</strong>
          <span>${order.id} | ${order.size} | ${order.menuItem.category} | priority ${order.priorityScore}</span>
        </article>
      `,
    )
    .join("");
}

function renderPricing(menu) {
  menuPricing.innerHTML = menu
    .map((item) => {
      const delta = item.adjustedPrice - item.basePrice;
      return `
        <article class="list-card">
          <div class="price-row">
            <strong>${item.name}</strong>
            <span class="price-delta">${formatMoney(item.adjustedPrice)}</span>
          </div>
          <span>${formatMoney(item.basePrice)} base | +${formatMoney(delta)} surge | x${item.pricingContext.multiplier}</span>
        </article>
      `;
    })
    .join("");
}

async function loadOperator() {
  refreshButton.disabled = true;
  refreshButton.textContent = "Refreshing...";

  try {
    const response = await fetch(`/api/operator?hour=${hourRange.value}`);
    const payload = await response.json();

    renderSummary(payload.summary);
    renderOrders(payload.orders);
    renderAssignments(payload.orders);
    renderPricing(payload.menu);

    rushStatus.textContent = payload.summary.rushHour ? "Rush pricing enabled" : "Normal pricing";
    rushStatus.className = `status-pill ${payload.summary.rushHour ? "rush" : "off"}`;
  } catch (error) {
    ordersTable.innerHTML = "<p>Failed to load operator data.</p>";
    baristaAssignments.innerHTML = "";
    menuPricing.innerHTML = "";
    rushStatus.textContent = "Error";
    rushStatus.className = "status-pill off";
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh Operator";
  }
}

hourRange.addEventListener("input", () => {
  hourValue.textContent = formatHour(Number(hourRange.value));
});

refreshButton.addEventListener("click", loadOperator);

hourValue.textContent = formatHour(Number(hourRange.value));
loadOperator();
