import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";
import referralRoutes from "./routes/referral.routes";
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

app.use("/api/referrals", referralRoutes);

app.use(errorHandler);

export default app;