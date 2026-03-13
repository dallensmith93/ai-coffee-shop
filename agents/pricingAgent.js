class PricingAgent {
  adjustMenuPrices(menu, context) {
    const multiplier = this.getRushMultiplier(context);

    return menu.map((item) => ({
      ...item,
      adjustedPrice: Number((item.basePrice * multiplier).toFixed(2)),
      pricingContext: {
        multiplier,
        rushHour: this.isRushHour(context.currentHour),
      },
    }));
  }

  getRushMultiplier(context) {
    const rushHour = this.isRushHour(context.currentHour);
    const queuePressure = context.pendingOrders >= 6 ? 0.1 : 0;
    const staffingPressure = context.availableBaristas <= 2 ? 0.08 : 0;

    if (!rushHour) {
      return Number((1 + queuePressure).toFixed(2));
    }

    return Number((1.15 + queuePressure + staffingPressure).toFixed(2));
  }

  isRushHour(hour) {
    return (hour >= 7 && hour <= 10) || (hour >= 12 && hour <= 14);
  }
}

module.exports = PricingAgent;
