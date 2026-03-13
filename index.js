const { runOperator } = require("./lib/shopOperator");

function main() {
  const result = runOperator(8);

  console.log("AI Coffee Shop Operator");
  console.log(JSON.stringify(result, null, 2));
}

main();
