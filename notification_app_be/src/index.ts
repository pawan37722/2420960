import express from "express";
import cors from "cors";
import notificationRoutes from "./routes/notifications";
import { sendMyLog } from "./middleware/logger";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());


app.use("/api/notifications", notificationRoutes);


app.get("/health", async (_req, res) => {
  await sendMyLog("backend", "info", "route", "Health check called");
  res.status(200).json({ status: "ok" });
});

app.listen(PORT, async () => {
  process.stdout.write(`\n🚀 Notification Backend Server started on port ${PORT}\n`);
  await sendMyLog("backend", "info", "config", `Backend server started on port ${PORT}`);
});
