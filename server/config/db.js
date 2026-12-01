const mongoose = require("mongoose");

const Dbtoconnect = async () => {
  try {
    console.log("Mongo URI available:", Boolean(process.env.MONGO_URI));

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = Dbtoconnect;