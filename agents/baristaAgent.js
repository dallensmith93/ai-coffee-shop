class BaristaAgent {
  assignBaristas(orders, staff, menu) {
    const menuById = new Map(menu.map((item) => [item.id, item]));
    const baristas = staff
      .filter((member) => member.role === "barista" && member.onShift)
      .map((member) => ({
        ...member,
        currentLoad: member.currentLoad || 0,
      }));

    return orders.map((order) => {
      const menuItem = order.menuItem || menuById.get(order.drinkId);
      const assignedBarista = this.findBestBarista(baristas, menuItem);

      if (assignedBarista) {
        assignedBarista.currentLoad += menuItem?.prepComplexity || 1;
      }

      return {
        ...order,
        assignedBarista: assignedBarista
          ? {
              id: assignedBarista.id,
              name: assignedBarista.name,
              specialties: assignedBarista.specialties,
            }
          : null,
      };
    });
  }

  findBestBarista(baristas, menuItem) {
    if (!baristas.length) {
      return null;
    }

    const ranked = [...baristas].sort((left, right) => {
      const leftScore = this.baristaScore(left, menuItem);
      const rightScore = this.baristaScore(right, menuItem);

      if (rightScore !== leftScore) {
        return rightScore - leftScore;
      }

      return left.currentLoad - right.currentLoad;
    });

    return ranked[0];
  }

  baristaScore(barista, menuItem) {
    const specialtyMatch = barista.specialties.includes(menuItem?.category) ? 30 : 0;
    const experienceWeight = barista.experienceLevel === "senior" ? 12 : 6;
    const loadPenalty = barista.currentLoad * 4;

    return specialtyMatch + experienceWeight - loadPenalty;
  }
}

module.exports = BaristaAgent;
