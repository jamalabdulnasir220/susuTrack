import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routes/authRoutes";
import groupRouter from "./routes/groupRoutes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("SusuTrack API is running");
});

app.use("/api/auth", authRouter);
app.use("/api/groups", groupRouter);

export default app;
