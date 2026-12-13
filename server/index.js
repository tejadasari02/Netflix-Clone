
const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

const envResult = dotenv.config({
  path: path.join(__dirname, ".env"),
  override: true,
});

if (envResult.error) {
  console.error("Environment file error:", envResult.error);
} else {
  console.log("Loaded environment keys:", Object.keys(envResult.parsed || {}));
}

const Dbtoconnect = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    console.log("Content-Type:", req.headers["content-type"]);
    console.log("Request Method:", req.method);
    console.log("Request Body:", req.body);
    next();
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Netflix Clone Running",
  });
});

Dbtoconnect();

const AdminRoutes=require("./routes/AdminRoutes")
const UserRoutes = require("./routes/UserRoutes");
const CategoryRoutes = require("./routes/categoryRoutes");

const MovieRoutes = require("./routes/moviesRoutes");
const couponRoutes = require("./routes/couponsRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const userSubscriptionRoutes = require("./routes/userSubscriptionRoutes");
const paymentRoutes = require("./routes/paymentRoutes");






app.use("/api/payments", paymentRoutes);
app.use("/api/user-subscriptions", userSubscriptionRoutes);

app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/coupons", couponRoutes);

app.use("/api/movies", MovieRoutes);
app.use("/api/categories", CategoryRoutes);

app.use("/api/users", UserRoutes);


app.use("/api/admin", AdminRoutes);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});