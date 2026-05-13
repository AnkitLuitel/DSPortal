if (process.env.NODE_EV === "production") {
  module.exports = require("./configureStore.prod");
} else if (process.env.NODE_EV === "test") {
  module.exports = require("./configureStore.test");
} else {
  module.exports = require("./configureStore.dev");
}
