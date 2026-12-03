import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";
import {
  createHmac,
  randomBytes,
  randomInt,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import dns from "node:dns";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { promisify } from "node:util";
import EmailVerification from "./Models/emailVerification.js";
import MenuSection from "./Models/menu.js";
import MenuItem, { menuCategoryKeys } from "./Models/menuItem.js";
import Order from "./Models/order.js";
import OrderHeading from "./Models/orderHeading.js";
import Reservation from "./Models/reservation.js";
import User from "./Models/user.js";
import {
  getEmailSetupError,
  getOtpSecretSetupError,
  sendVerificationCode,
} from "./Utils/email.js";
import legacyMenuCatalog from "./Utils/menuCatalog.js";

const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGO_URI;
const authSecret = process.env.AUTH_SECRET;
const scrypt = promisify(scryptCallback);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const adminUsername = "Admin";
const defaultAdminEmail = "admin@restaurant.invalid";
const verificationLifetimeMs = 10 * 60 * 1000;
const resendCooldownMs = 60 * 1000;
const maximumVerificationAttempts = 5;
const authCookieName = "restaurant_session";
const authTokenLifetimeSeconds = 7 * 24 * 60 * 60;
const frontendOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const dnsServers = process.env.MONGO_DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  dns.setServers(dnsServers);
}

if (!mongoUri) {
  throw new Error("MONGO_URI is required. Set it in Backend/.env.");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid port number between 1 and 65535.");
}

const app = express();
app.use(
  cors({
    origin: (origin, callback) => callback(null, !origin || frontendOrigins.includes(origin)),
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "6mb" }));

function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: authTokenLifetimeSeconds * 1000,
    path: "/",
  };
}

function clearAuthCookie(response) {
  const { maxAge, ...options } = authCookieOptions();
  response.clearCookie(authCookieName, options);
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

async function ensureCustomerRoles() {
  await User.updateMany(
    { $or: [{ role: { $exists: false } }, { role: null }] },
    { $set: { role: "customer" } },
  );
}

function adminSetupError() {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD || "";
  if (
    (configuredEmail && !emailPattern.test(configuredEmail)) ||
    password.length < 8 ||
    password.length > 128
  ) {
    return "Admin login is not configured. Set ADMIN_PASSWORD to 8 to 128 characters in Backend/.env; ADMIN_EMAIL is optional.";
  }
  return null;
}

async function ensureAdminAccount() {
  const setupError = adminSetupError();
  if (setupError) {
    console.warn(setupError);
    return;
  }

  const email = (process.env.ADMIN_EMAIL?.trim() || defaultAdminEmail).toLowerCase();
  const passwordHash = await hashPassword(process.env.ADMIN_PASSWORD);
  const configuredAccount = await User.findOne({ email }).select("_id role").lean();
  if (configuredAccount && configuredAccount.role !== "admin") {
    throw new Error(
      "ADMIN_EMAIL is already assigned to a non-admin account. Choose a different email address.",
    );
  }

  const currentAdmin =
    configuredAccount ||
    (await User.findOne({ role: "admin" }).sort({ createdAt: 1 }).select("_id").lean());
  let adminId;
  const adminData = {
    name: adminUsername,
    email,
    passwordHash,
    emailVerified: true,
    role: "admin",
  };
  if (currentAdmin) {
    await User.findByIdAndUpdate(
      currentAdmin._id,
      { $set: adminData },
      { runValidators: true },
    );
    adminId = currentAdmin._id;
  } else {
    const newAdmin = await User.create(adminData);
    adminId = newAdmin._id;
  }
  await User.updateMany(
    { role: "admin", _id: { $ne: adminId } },
    { $set: { role: "customer" } },
  );
  console.log("Admin account is ready.");
}

async function authenticateUser(request, response, next) {
  if (!authSecret || authSecret.length < 32) {
    response.status(503).json({ error: "Login is not configured. Set AUTH_SECRET in Backend/.env." });
    return;
  }

  const token = request.cookies?.[authCookieName];
  if (!token) {
    response.status(401).json({ error: "Sign in to continue." });
    return;
  }

  try {
    const payload = jwt.verify(token, authSecret, {
      issuer: "restaurant-api",
      audience: "restaurant-web",
    });
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      clearAuthCookie(response);
      response.status(401).json({ error: "Your session is invalid. Sign in again." });
      return;
    }

    const user = await User.findById(payload.sub)
      .select("_id name email emailVerified role")
      .lean();
    if (!user?.emailVerified) {
      clearAuthCookie(response);
      response.status(401).json({ error: "Your session is invalid. Sign in again." });
      return;
    }

    request.authUser = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      clearAuthCookie(response);
      response.status(401).json({ error: "Your session has expired. Sign in again." });
      return;
    }
    console.error("Failed to authenticate request:", error);
    response.status(500).json({ error: "Could not authenticate the request." });
  }
}

function requireAdmin(request, response, next) {
  if (request.authUser?.role !== "admin") {
    response.status(403).json({ error: "Administrator access is required." });
    return;
  }
  next();
}

function requireKitchen(request, response, next) {
  if (request.authUser?.role !== "kitchen") {
    response.status(403).json({ error: "Kitchen access is required." });
    return;
  }
  next();
}

function requireMenuStaff(request, response, next) {
  if (!["admin", "kitchen"].includes(request.authUser?.role)) {
    response.status(403).json({ error: "Admin or kitchen access is required." });
    return;
  }
  next();
}

function formatReservation(reservation) {
  return {
    id: reservation._id.toString(),
    name: reservation.name,
    phone: reservation.phone,
    email: reservation.email,
    date: reservation.date,
    time: reservation.time,
    guests: reservation.guests,
    seating: reservation.seating,
    specialRequest: reservation.specialRequest,
    status: reservation.status,
    createdAt: reservation.createdAt,
  };
}

function formatOrder(order) {
  return {
    id: order._id.toString(),
    customer: order.customer,
    address: order.address,
    items: order.items.map((item) => ({
      name: item.name,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      subtotal: item.subtotal,
    })),
    total: order.total,
    paymentMethod: order.paymentMethod,
    status: order.status,
    createdAt: order.createdAt,
  };
}

function getPakistanDayRange(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }
  const utcDay = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(utcDay.getTime()) || utcDay.toISOString().slice(0, 10) !== date) {
    return null;
  }

  const start = new Date(utcDay.getTime() - 5 * 60 * 60 * 1000);
  return { start, end: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
}

app.get("/health", (_request, response) => {
  const isConnected = mongoose.connection.readyState === 1;
  response.status(isConnected ? 200 : 503).json({
    status: isConnected ? "ok" : "database unavailable",
  });
});

app.post("/api/auth/login", async (request, response) => {
  const email =
    typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const password = typeof request.body?.password === "string" ? request.body.password : "";

  if (!emailPattern.test(email) || email.length > 254 || !password || password.length > 128) {
    response.status(400).json({ error: "Enter a valid email address and password." });
    return;
  }

  if (!authSecret || authSecret.length < 32) {
    response.status(503).json({
      error: "Login is not configured. Set AUTH_SECRET to a random secret of at least 32 characters.",
    });
    return;
  }

  try {
    const user = await User.findOne({
      email,
      emailVerified: true,
    })
      .select("_id name email passwordHash role")
      .lean();
    const [saltHex, hashHex] = user?.passwordHash?.split(":") ?? [];
    const hasValidPasswordHash =
      typeof saltHex === "string" &&
      /^[a-f\d]{32}$/i.test(saltHex) &&
      typeof hashHex === "string" &&
      /^[a-f\d]{128}$/i.test(hashHex);
    const salt = hasValidPasswordHash ? Buffer.from(saltHex, "hex") : Buffer.alloc(16);
    const expectedHash = hasValidPasswordHash ? Buffer.from(hashHex, "hex") : Buffer.alloc(64);
    const actualHash = await scrypt(password, salt, 64);
    const isPasswordValid = hasValidPasswordHash && timingSafeEqual(actualHash, expectedHash);

    if (!user || !isPasswordValid) {
      response.status(401).json({ error: "Email or password is incorrect." });
      return;
    }

    const token = jwt.sign({ sub: user._id.toString() }, authSecret, {
      expiresIn: authTokenLifetimeSeconds,
      issuer: "restaurant-api",
      audience: "restaurant-web",
    });
    response.cookie(authCookieName, token, authCookieOptions());
    response.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Failed to log in:", error);
    response.status(500).json({ error: "Could not log in." });
  }
});

app.get("/api/auth/me", async (request, response) => {
  if (!authSecret || authSecret.length < 32) {
    response.status(503).json({ error: "Login is not configured. Set AUTH_SECRET in Backend/.env." });
    return;
  }

  const token = request.cookies?.[authCookieName];
  if (!token) {
    response.json({ user: null });
    return;
  }

  try {
    let payload;
    try {
      payload = jwt.verify(token, authSecret, {
        issuer: "restaurant-api",
        audience: "restaurant-web",
      });
    } catch (error) {
      if (!(error instanceof jwt.JsonWebTokenError)) {
        throw error;
      }
      clearAuthCookie(response);
      response.json({ user: null });
      return;
    }

    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      clearAuthCookie(response);
      response.json({ user: null });
      return;
    }

    const user = await User.findOne({ _id: payload.sub, emailVerified: true })
      .select("_id name email role")
      .lean();
    if (!user) {
      clearAuthCookie(response);
      response.json({ user: null });
      return;
    }

    response.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Failed to load signed-in user:", error);
    response.status(500).json({ error: "Could not load the signed-in account." });
  }
});

app.post("/api/auth/logout", (_request, response) => {
  clearAuthCookie(response);
  response.json({ message: "Logged out." });
});

app.post("/api/reservations", async (request, response) => {
  const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const phone = typeof request.body?.phone === "string" ? request.body.phone.trim() : "";
  const email =
    typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const date = typeof request.body?.date === "string" ? request.body.date : "";
  const time = typeof request.body?.time === "string" ? request.body.time : "";
  const guests = Number(request.body?.guests);
  const seating = request.body?.seating;
  const specialRequest =
    typeof request.body?.specialRequest === "string" ? request.body.specialRequest.trim() : "";
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : null;
  const hasValidDate =
    parsedDate !== null &&
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date;
  const timeParts = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  const timeMinutes = timeParts ? Number(timeParts[1]) * 60 + Number(timeParts[2]) : -1;
  const isValidReservationTime =
    timeParts !== null &&
    (timeMinutes >= 12 * 60 || timeMinutes <= 2 * 60) &&
    Number(timeParts[2]) % 10 === 0;

  if (!isValidReservationTime) {
    response.status(400).json({
      error: "Choose a time between 12 PM and 2 AM in 10-minute increments.",
    });
    return;
  }

  if (
    !name ||
    name.length > 100 ||
    !/^[+()\d\s-]{7,30}$/.test(phone) ||
    !emailPattern.test(email) ||
    email.length > 254 ||
    !hasValidDate ||
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > 10 ||
    !["Indoor", "Outdoor", "Family area"].includes(seating) ||
    specialRequest.length > 1000
  ) {
    response.status(400).json({ error: "Enter valid reservation details." });
    return;
  }

  try {
    const reservation = await Reservation.create({
      name,
      phone,
      email,
      date,
      time,
      guests,
      seating,
      specialRequest,
    });
    response.status(201).json({
      reservation: formatReservation(reservation),
      message: "Reservation request submitted. We will contact you to confirm.",
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      response.status(400).json({ error: "Enter valid reservation details." });
      return;
    }
    console.error("Failed to create reservation:", error);
    response.status(500).json({ error: "Could not submit the reservation." });
  }
});

app.post("/api/orders", authenticateUser, async (request, response) => {
  if (request.authUser.role !== "customer") {
    response.status(403).json({ error: "Customer access is required to place an order." });
    return;
  }

  const customerInput = request.body?.customer ?? {};
  const addressInput = request.body?.address ?? {};
  const customer = {
    firstName: typeof customerInput.firstName === "string" ? customerInput.firstName.trim() : "",
    lastName: typeof customerInput.lastName === "string" ? customerInput.lastName.trim() : "",
    email:
      typeof customerInput.email === "string"
        ? customerInput.email.trim().toLowerCase()
        : "",
    phone: typeof customerInput.phone === "string" ? customerInput.phone.trim() : "",
  };
  const address = {
    house: typeof addressInput.house === "string" ? addressInput.house.trim() : "",
    street: typeof addressInput.street === "string" ? addressInput.street.trim() : "",
    area: typeof addressInput.area === "string" ? addressInput.area.trim() : "",
    city: typeof addressInput.city === "string" ? addressInput.city.trim() : "",
  };
  const paymentMethod = request.body?.paymentMethod;
  const requestedItems = Array.isArray(request.body?.items) ? request.body.items : [];
  const items = requestedItems.map((item) => ({
    menuItemId: typeof item?.menuItemId === "string" ? item.menuItemId : "",
    categoryKey: typeof item?.categoryKey === "string" ? item.categoryKey : "",
    legacyKey: typeof item?.legacyKey === "string" ? item.legacyKey : "",
    quantity: Number(item?.quantity),
  }));

  if (
    !customer.firstName ||
    customer.firstName.length > 50 ||
    customer.lastName.length > 50 ||
    !emailPattern.test(customer.email) ||
    customer.email.length > 254 ||
    !/^[+()\d\s-]{7,30}$/.test(customer.phone) ||
    !address.house ||
    address.house.length > 100 ||
    !address.street ||
    address.street.length > 150 ||
    !address.area ||
    address.area.length > 100 ||
    !address.city ||
    address.city.length > 100 ||
    !["cash_on_delivery", "card_on_delivery"].includes(paymentMethod) ||
    items.length === 0 ||
    items.length > 50 ||
    items.some(
      (item) =>
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99 ||
        (!item.menuItemId && (!item.categoryKey || !item.legacyKey)) ||
        (item.menuItemId && !mongoose.isValidObjectId(item.menuItemId)),
    )
  ) {
    response.status(400).json({ error: "Enter valid delivery details and choose at least one item." });
    return;
  }

  try {
    const menuItemIds = [...new Set(items.filter((item) => item.menuItemId).map((item) => item.menuItemId))];
    const databaseMenuItems = await MenuItem.find({
      _id: { $in: menuItemIds },
      isHidden: { $ne: true },
    })
      .select("_id name price")
      .lean();
    const databaseMenuById = new Map(
      databaseMenuItems.map((item) => [item._id.toString(), item]),
    );
    const orderItems = [];

    for (const item of items) {
      if (item.menuItemId) {
        const menuItem = databaseMenuById.get(item.menuItemId);
        if (!menuItem) {
          response.status(400).json({ error: "A cart item is no longer available." });
          return;
        }
        orderItems.push({
          menuItemId: menuItem._id,
          name: menuItem.name,
          unitPrice: menuItem.price,
          quantity: item.quantity,
          subtotal: Math.round(menuItem.price * item.quantity * 100) / 100,
        });
      } else {
        const menuItem = legacyMenuCatalog.get(`${item.categoryKey}:${item.legacyKey}`);
        if (!menuItem) {
          response.status(400).json({ error: "A cart item is no longer available." });
          return;
        }
        orderItems.push({
          name: menuItem.name,
          unitPrice: menuItem.unitPrice,
          quantity: item.quantity,
          subtotal: Math.round(menuItem.unitPrice * item.quantity * 100) / 100,
        });
      }
    }

    const total = Math.round(
      orderItems.reduce((sum, item) => sum + item.subtotal, 0) * 100,
    ) / 100;
    const order = await Order.create({
      customerId: request.authUser._id,
      customer,
      address,
      items: orderItems,
      total,
      paymentMethod,
    });

    response.status(201).json({
      order: { id: order._id.toString(), total: order.total, status: order.status },
      message: "Order confirmed.",
    });
  } catch (error) {
    if (error?.name === "ValidationError") {
      response.status(400).json({ error: "Enter valid order details." });
      return;
    }
    console.error("Failed to place order:", error);
    response.status(500).json({ error: "Could not place the order." });
  }
});

app.get("/api/kitchen/orders", authenticateUser, requireKitchen, async (_request, response) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    response.json({ orders: orders.map(formatOrder) });
  } catch (error) {
    console.error("Failed to load orders for kitchen:", error);
    response.status(500).json({ error: "Could not load kitchen orders." });
  }
});

app.patch(
  "/api/kitchen/orders/:id/status",
  authenticateUser,
  requireKitchen,
  async (request, response) => {
    const { id } = request.params;
    const requestedStatus = request.body?.status;
    const allowedTransitions = {
      pending: "accepted",
      accepted: "preparing",
      preparing: "completed",
    };
    if (!mongoose.isValidObjectId(id)) {
      response.status(400).json({ error: "Choose a valid order." });
      return;
    }

    try {
      const order = await Order.findById(id);
      if (!order) {
        response.status(404).json({ error: "Order not found." });
        return;
      }
      if (allowedTransitions[order.status] !== requestedStatus) {
        response.status(400).json({ error: "This order cannot move to that status." });
        return;
      }

      const updatedOrder = await Order.findOneAndUpdate(
        { _id: id, status: order.status },
        { $set: { status: requestedStatus } },
        { new: true, runValidators: true },
      ).lean();
      if (!updatedOrder) {
        response.status(409).json({ error: "This order was updated by another kitchen user. Refresh and try again." });
        return;
      }
      response.json({ order: formatOrder(updatedOrder) });
    } catch (error) {
      console.error("Failed to update order status:", error);
      response.status(500).json({ error: "Could not update this order." });
    }
  },
);

app.get("/api/admin/orders", authenticateUser, requireAdmin, async (request, response) => {
  const range = getPakistanDayRange(request.query.date);
  if (!range) {
    response.status(400).json({ error: "Choose a valid day to view orders." });
    return;
  }

  try {
    const orders = await Order.find({
      createdAt: { $gte: range.start, $lt: range.end },
    })
      .sort({ createdAt: -1 })
      .lean();
    const dailyTotal = Math.round(
      orders
        .filter((order) => order.status !== "cancelled")
        .reduce((total, order) => total + order.total, 0) * 100,
    ) / 100;
    response.json({ orders: orders.map(formatOrder), dailyTotal });
  } catch (error) {
    console.error("Failed to load orders for sales:", error);
    response.status(500).json({ error: "Could not load sales orders." });
  }
});

app.get("/api/admin/users", authenticateUser, requireAdmin, async (_request, response) => {
  try {
    const users = await User.find({ role: { $in: ["customer", "kitchen"] } })
      .select("_id name email role createdAt")
      .sort({ name: 1 })
      .lean();
    response.json({
      users: users.map((user) => ({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      })),
    });
  } catch (error) {
    console.error("Failed to load users for admin:", error);
    response.status(500).json({ error: "Could not load users." });
  }
});

app.get("/api/admin/reservations", authenticateUser, requireAdmin, async (_request, response) => {
  try {
    const reservations = await Reservation.find().sort({ createdAt: -1 }).lean();
    response.json({ reservations: reservations.map(formatReservation) });
  } catch (error) {
    console.error("Failed to load reservations for admin:", error);
    response.status(500).json({ error: "Could not load reservations." });
  }
});

app.patch(
  "/api/admin/reservations/:id/status",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    const { id } = request.params;
    const { status } = request.body ?? {};
    if (!mongoose.isValidObjectId(id) || !["approved", "cancelled"].includes(status)) {
      response.status(400).json({ error: "Choose a valid reservation and status." });
      return;
    }

    try {
      const reservation = await Reservation.findByIdAndUpdate(
        id,
        { $set: { status } },
        { new: true, runValidators: true },
      ).lean();
      if (!reservation) {
        response.status(404).json({ error: "Reservation not found." });
        return;
      }
      response.json({ reservation: formatReservation(reservation) });
    } catch (error) {
      console.error("Failed to update reservation status:", error);
      response.status(500).json({ error: "Could not update the reservation." });
    }
  },
);

app.patch("/api/admin/users/:id/role", authenticateUser, requireAdmin, async (request, response) => {
  const { id } = request.params;
  const { role } = request.body ?? {};
  if (!mongoose.isValidObjectId(id) || !["customer", "kitchen"].includes(role)) {
    response.status(400).json({ error: "Choose a valid user and role." });
    return;
  }

  try {
    const user = await User.findOneAndUpdate(
      { _id: id, role: { $in: ["customer", "kitchen"] } },
      { $set: { role } },
      { new: true, runValidators: true },
    )
      .select("_id name email role")
      .lean();
    if (!user) {
      response.status(404).json({ error: "Customer or kitchen user not found." });
      return;
    }
    response.json({
      user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("Failed to change user role:", error);
    response.status(500).json({ error: "Could not update the user's role." });
  }
});

app.patch("/api/admin/users/:id", authenticateUser, requireAdmin, async (request, response) => {
  const { id } = request.params;
  const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const email =
    typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const { role } = request.body ?? {};

  if (
    !mongoose.isValidObjectId(id) ||
    !name ||
    name.length > 100 ||
    !emailPattern.test(email) ||
    email.length > 254 ||
    !["customer", "kitchen"].includes(role)
  ) {
    response.status(400).json({ error: "Enter a valid name, email, and customer or kitchen role." });
    return;
  }

  try {
    const user = await User.findOneAndUpdate(
      { _id: id, role: { $in: ["customer", "kitchen"] } },
      { $set: { name, email, role } },
      { returnDocument: "after", runValidators: true },
    )
      .select("_id name email role")
      .lean();

    if (!user) {
      response.status(404).json({ error: "Customer or kitchen account not found." });
      return;
    }

    response.json({
      user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    if (error?.code === 11000) {
      response.status(409).json({ error: "That email is already used by another account." });
      return;
    }
    if (error?.name === "ValidationError") {
      response.status(400).json({ error: "Enter valid account details." });
      return;
    }
    console.error("Failed to edit account:", error);
    response.status(500).json({ error: "Could not edit this account." });
  }
});

app.delete("/api/admin/users/:id", authenticateUser, requireAdmin, async (request, response) => {
  const { id } = request.params;
  if (!mongoose.isValidObjectId(id)) {
    response.status(400).json({ error: "Choose a valid account." });
    return;
  }

  try {
    const result = await User.deleteOne({
      _id: id,
      role: { $in: ["customer", "kitchen"] },
    });
    if (result.deletedCount !== 1) {
      response.status(404).json({ error: "Customer or kitchen account not found." });
      return;
    }
    response.json({ id, message: "Account deleted." });
  } catch (error) {
    console.error("Failed to delete account:", error);
    response.status(500).json({ error: "Could not delete this account." });
  }
});

app.post("/api/auth/signup", async (request, response) => {
  const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const email =
    typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const password = typeof request.body?.password === "string" ? request.body.password : "";

  if (
    !name ||
    name.length > 100 ||
    email.length > 254 ||
    !emailPattern.test(email) ||
    password.length < 8 ||
    password.length > 128
  ) {
    response.status(400).json({
      error: "Enter a valid name and email, and a password between 8 and 128 characters.",
    });
    return;
  }

  const setupError = getEmailSetupError();
  if (setupError) {
    response.status(503).json({ error: setupError });
    return;
  }

  try {
    const existingUser = await User.exists({ email, emailVerified: true });
    if (existingUser) {
      response.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const pending = await EmailVerification.findOne({ email }).lean();
    if (pending && Date.now() - pending.lastSentAt.getTime() < resendCooldownMs) {
      response.status(429).json({ error: "Wait 60 seconds before requesting another code." });
      return;
    }

    const passwordHash = await hashPassword(password);
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

    await sendVerificationCode(email, code);
    await EmailVerification.findOneAndUpdate(
      { email },
      {
        $set: {
          name,
          passwordHash,
          codeHash: createHmac("sha256", process.env.OTP_SECRET)
            .update(`${email}:${code}`)
            .digest("hex"),
          attempts: 0,
          expiresAt: new Date(Date.now() + verificationLifetimeMs),
          lastSentAt: new Date(),
        },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );

    response.status(202).json({ message: "A verification code has been sent to your email." });
  } catch (error) {
    console.error("Failed to start email verification:", error);
    response.status(500).json({ error: "Could not send the verification code." });
  }
});

app.post("/api/auth/resend-code", async (request, response) => {
  const email =
    typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  if (!emailPattern.test(email) || email.length > 254) {
    response.status(400).json({ error: "Enter a valid email address." });
    return;
  }

  const setupError = getEmailSetupError();
  if (setupError) {
    response.status(503).json({ error: setupError });
    return;
  }

  try {
    const pending = await EmailVerification.findOne({ email });
    if (!pending) {
      response.json({ message: "If signup is pending, a new code will be sent." });
      return;
    }

    if (Date.now() - pending.lastSentAt.getTime() < resendCooldownMs) {
      response.status(429).json({ error: "Wait 60 seconds before requesting another code." });
      return;
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await sendVerificationCode(email, code);
    pending.codeHash = createHmac("sha256", process.env.OTP_SECRET)
      .update(`${email}:${code}`)
      .digest("hex");
    pending.attempts = 0;
    pending.expiresAt = new Date(Date.now() + verificationLifetimeMs);
    pending.lastSentAt = new Date();
    await pending.save();

    response.json({ message: "A new verification code has been sent." });
  } catch (error) {
    console.error("Failed to resend email verification code:", error);
    response.status(500).json({ error: "Could not resend the verification code." });
  }
});

app.post("/api/auth/verify-email", async (request, response) => {
  const email =
    typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const code = typeof request.body?.code === "string" ? request.body.code.trim() : "";
  if (!emailPattern.test(email) || email.length > 254 || !/^\d{6}$/.test(code)) {
    response.status(400).json({ error: "Enter a valid email address and 6-digit code." });
    return;
  }

  const setupError = getOtpSecretSetupError();
  if (setupError) {
    response.status(503).json({ error: setupError });
    return;
  }

  try {
    const pending = await EmailVerification.findOne({ email });
    if (!pending || pending.expiresAt.getTime() <= Date.now()) {
      if (pending) {
        await EmailVerification.deleteOne({ _id: pending._id });
      }
      response.status(400).json({ error: "The code is invalid or has expired. Request a new one." });
      return;
    }

    if (pending.attempts >= maximumVerificationAttempts) {
      response.status(429).json({ error: "Too many incorrect codes. Request a new code." });
      return;
    }

    const expectedHash = createHmac("sha256", process.env.OTP_SECRET)
      .update(`${email}:${code}`)
      .digest();
    const storedHash = /^[a-f\d]{64}$/i.test(pending.codeHash)
      ? Buffer.from(pending.codeHash, "hex")
      : Buffer.alloc(0);
    const isValid =
      storedHash.length === expectedHash.length && timingSafeEqual(storedHash, expectedHash);

    if (!isValid) {
      await EmailVerification.updateOne(
        { _id: pending._id, attempts: { $lt: maximumVerificationAttempts } },
        { $inc: { attempts: 1 } },
      );
      response.status(400).json({ error: "The verification code is incorrect." });
      return;
    }

    await User.create({
      name: pending.name,
      email,
      passwordHash: pending.passwordHash,
      emailVerified: true,
      role: "customer",
    });
    await EmailVerification.deleteOne({ _id: pending._id });
    response.status(201).json({ message: "Your email is verified and your account is ready." });
  } catch (error) {
    if (error?.code === 11000) {
      response.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    console.error("Failed to verify email:", error);
    response.status(500).json({ error: "Could not verify the email address." });
  }
});

app.get("/api/order-heading", async (_request, response) => {
  try {
    const heading = await OrderHeading.findOne({ key: "order" }).lean();
    response.json({ title: heading?.title ?? "Order" });
  } catch (error) {
    console.error("Failed to load Order heading:", error);
    response.status(500).json({ error: "Could not load the Order heading." });
  }
});

app.put("/api/order-heading", authenticateUser, requireAdmin, async (request, response) => {
  const title = typeof request.body?.title === "string" ? request.body.title.trim() : "";
  if (!title || title.length > 80) {
    response.status(400).json({ error: "Title must be between 1 and 80 characters." });
    return;
  }

  try {
    const heading = await OrderHeading.findOneAndUpdate(
      { key: "order" },
      { $set: { title } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean();
    response.json({ title: heading.title });
  } catch (error) {
    console.error("Failed to save Order heading:", error);
    response.status(500).json({ error: "Could not save the Order heading." });
  }
});

app.get("/api/menu-items", async (_request, response) => {
  try {
    const records = await MenuItem.find({
      $or: [{ isHidden: true }, { legacyKey: { $exists: false } }],
    })
      .select("_id categoryKey name description price image legacyKey isHidden")
      .lean();
    response.json({
      items: records
        .filter((item) => !item.isHidden)
        .map((item) => ({
          id: item._id.toString(),
          categoryKey: item.categoryKey,
          name: item.name,
          description: item.description,
          price: item.price,
          image: item.image,
        })),
      hiddenItems: records
        .filter((item) => item.isHidden && item.legacyKey)
        .map((item) => ({ categoryKey: item.categoryKey, legacyKey: item.legacyKey })),
    });
  } catch (error) {
    console.error("Failed to load menu items:", error);
    response.status(500).json({ error: "Could not load menu items." });
  }
});

app.post("/api/menu-items", authenticateUser, requireMenuStaff, async (request, response) => {
  const { categoryKey } = request.body ?? {};
  const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const description =
    typeof request.body?.description === "string" ? request.body.description.trim() : "";
  const price = Number(request.body?.price);
  const image = typeof request.body?.image === "string" ? request.body.image : "";
  const imagePattern = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

  if (
    !menuCategoryKeys.includes(categoryKey) ||
    !name ||
    name.length > 80 ||
    !description ||
    description.length > 180 ||
    !Number.isFinite(price) ||
    price < 0.01 ||
    price > 100000000 ||
    !imagePattern.test(image) ||
    Buffer.byteLength(image.slice(image.indexOf(",") + 1), "base64") > 4 * 1024 * 1024
  ) {
    response.status(400).json({ error: "Enter a valid title, description, price, and image." });
    return;
  }

  try {
    const item = await MenuItem.create({ categoryKey, name, description, price, image });
    response.status(201).json({
      item: {
        id: item._id.toString(),
        categoryKey: item.categoryKey,
        name: item.name,
        description: item.description,
        price: item.price,
        image: item.image,
      },
    });
  } catch (error) {
    console.error("Failed to create menu item:", error);
    response.status(500).json({ error: "Could not create the menu item." });
  }
});

app.delete(
  "/api/menu-items/legacy",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    const { categoryKey, legacyKey } = request.body ?? {};
    if (
      !menuCategoryKeys.includes(categoryKey) ||
      typeof legacyKey !== "string" ||
      !legacyKey ||
      legacyKey.length > 120
    ) {
      response.status(400).json({ error: "Choose a valid menu item." });
      return;
    }

    try {
      const filter = { categoryKey, legacyKey };
      const existing = await MenuItem.findOne(filter);
      if (existing) {
        existing.isHidden = true;
        await existing.save();
      } else {
        await MenuItem.create({ ...filter, isHidden: true });
      }
      response.json({ categoryKey, legacyKey });
    } catch (error) {
      console.error("Failed to hide menu item:", error);
      response.status(500).json({ error: "Could not delete the menu item." });
    }
  },
);

app.delete(
  "/api/menu-items/:id",
  authenticateUser,
  requireAdmin,
  async (request, response) => {
    if (!mongoose.isValidObjectId(request.params.id)) {
      response.status(400).json({ error: "Choose a valid menu item." });
      return;
    }

    try {
      const result = await MenuItem.deleteOne({
        _id: request.params.id,
        legacyKey: { $exists: false },
        isHidden: false,
      });
      if (result.deletedCount !== 1) {
        response.status(404).json({ error: "Menu item not found." });
        return;
      }
      response.json({ id: request.params.id });
    } catch (error) {
      console.error("Failed to delete menu item:", error);
      response.status(500).json({ error: "Could not delete the menu item." });
    }
  },
);

app.get("/api/sections", async (_request, response) => {
  try {
    const sections = await MenuSection.find();
    response.json(sections);
  } catch (error) {
    console.error("Failed to load menu sections:", error);
    response.status(500).json({ error: "Could not load menu sections." });
  }
});

app.post("/api/sections", authenticateUser, requireAdmin, async (request, response) => {
  try {
    const { title, bannerImg } = request.body ?? {};
    const section = await MenuSection.create({ title, bannerImg, items: [] });
    response.status(201).json(section);
  } catch (error) {
    console.error("Failed to create menu section:", error);
    response.status(400).json({ error: "Could not create the menu section." });
  }
});

app.put("/api/sections/:id", authenticateUser, requireAdmin, async (request, response) => {
  try {
    const { title } = request.body ?? {};
    const section = await MenuSection.findByIdAndUpdate(
      request.params.id,
      { title },
      { new: true, runValidators: true },
    );
    if (!section) {
      response.status(404).json({ error: "Section not found." });
      return;
    }
    response.json(section);
  } catch (error) {
    console.error("Failed to update menu section:", error);
    response.status(400).json({ error: "Could not update the menu section." });
  }
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// If your folder is Backend/frontend/dist, change this line to: path.join(__dirname, "frontend", "dist")
const frontendPath = path.join(__dirname, "dist");

app.use(express.static(frontendPath));

app.get("*", (_request, response) => {
  response.sendFile(path.join(frontendPath, "index.html"));
});

async function startServer() {
  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB.");
    await ensureCustomerRoles();
    await ensureAdminAccount();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}.`);
    });
  } catch (error) {
    console.error(
      "Server startup failed:",
      error instanceof Error ? error.message.replace(mongoUri, "[REDACTED]") : "Unknown error",
    );
    process.exitCode = 1;
  }
}

startServer();