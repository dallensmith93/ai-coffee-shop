class QueueAgent {
  prioritizeOrders(orders, menu) {
    const menuById = new Map(menu.map((item) => [item.id, item]));

    return [...orders]
      .map((order) => {
        const menuItem = menuById.get(order.drinkId);
        const score = this.calculatePriorityScore(order, menuItem);

        return {
          ...order,
          menuItem,
          priorityScore: score,
        };
      })
      .sort((left, right) => {
        if (right.priorityScore !== left.priorityScore) {
          return right.priorityScore - left.priorityScore;
        }

        return new Date(left.placedAt) - new Date(right.placedAt);
      });
  }

  calculatePriorityScore(order, menuItem) {
    const vipWeight = order.customerTier === "vip" ? 40 : 0;
    const mobileWeight = order.channel === "mobile" ? 8 : 0;
    const waitMinutes = this.minutesWaiting(order.placedAt);
    const complexityPenalty = menuItem ? menuItem.prepComplexity * -2 : 0;
    const sizeWeight = order.size === "large" ? 3 : order.size === "medium" ? 2 : 1;
    const categoryWeight =
      menuItem?.category === "espresso" ? 18 : menuItem?.category === "tea" ? 10 : 12;

    return 50 + vipWeight + mobileWeight + waitMinutes + sizeWeight + categoryWeight + complexityPenalty;
  }

  minutesWaiting(placedAt) {
    const now = Date.now();
    const placedTime = new Date(placedAt).getTime();
    return Math.max(0, Math.round((now - placedTime) / 60000));
  }
}

module.exports = QueueAgent;
