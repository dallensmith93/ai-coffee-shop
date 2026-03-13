const QueueAgent = require("./queueAgent");
const PricingAgent = require("./pricingAgent");
const BaristaAgent = require("./baristaAgent");

class ManagerAgent {
  constructor() {
    this.queueAgent = new QueueAgent();
    this.pricingAgent = new PricingAgent();
    this.baristaAgent = new BaristaAgent();
  }

  runShift({ menu, orders, staff, currentHour }) {
    const pricedMenu = this.pricingAgent.adjustMenuPrices(menu, {
      currentHour,
      pendingOrders: orders.length,
      availableBaristas: staff.filter((member) => member.role === "barista" && member.onShift).length,
    });

    const prioritizedOrders = this.queueAgent.prioritizeOrders(orders, pricedMenu);
    const staffedOrders = this.baristaAgent.assignBaristas(prioritizedOrders, staff, pricedMenu);

    return {
      summary: this.buildSummary(staffedOrders, pricedMenu, currentHour),
      menu: pricedMenu,
      orders: staffedOrders,
    };
  }

  buildSummary(orders, menu, currentHour) {
    const rushHour = menu[0]?.pricingContext?.rushHour || false;
    const assignedCount = orders.filter((order) => order.assignedBarista).length;

    return {
      currentHour,
      rushHour,
      totalOrders: orders.length,
      assignedOrders: assignedCount,
      unassignedOrders: orders.length - assignedCount,
      topPriorityOrder: orders[0]
        ? {
            id: orders[0].id,
            drinkId: orders[0].drinkId,
            priorityScore: orders[0].priorityScore,
            assignedBarista: orders[0].assignedBarista?.name || null,
          }
        : null,
    };
  }
}

module.exports = ManagerAgent;
