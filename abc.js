const bcrypt = require("bcryptjs");

bcrypt.hash("Admin123", 12).then((hash) => {
  console.log("NEW HASH:");
  console.log(hash);
});
