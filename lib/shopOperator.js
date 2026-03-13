const fs = require("fs");
const path = require("path");
const ManagerAgent = require("../agents/managerAgent");

function loadJson(relativePath) {
  const fullPath = path.join(__dirname, "..", relativePath);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function runOperator(currentHour = 8) {
  const menu = loadJson("data/menu.json");
  const orders = loadJson("data/orders.json");
  const staff = loadJson("data/staff.json");

  const manager = new ManagerAgent();
  return manager.runShift({ menu, orders, staff, currentHour });
}

module.exports = {
  runOperator,
};
