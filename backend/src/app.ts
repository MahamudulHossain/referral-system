import express from "express";
import cors from "cors";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Health Check
app.get("/", (_, res) => {
    res.json({
        message: "Referral Queue API Running",
    });
});
app.use(errorHandler);

export default app;