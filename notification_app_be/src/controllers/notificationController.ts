import { Request, Response } from "express";
import { pullNotificationsFromAPI } from "../services/notificationService";
import { sendMyLog } from "../middleware/logger";

export async function getAllTheData(req: Request, res: Response): Promise<void> {
  await sendMyLog("backend", "info", "controller", "GET /notifications called");

  try {
    const { limit, page, notification_type } = req.query;

    const notifications = await pullNotificationsFromAPI(
      limit ? Number(limit) : undefined,
      page ? Number(page) : undefined,
      notification_type as string | undefined
    );

    await sendMyLog("backend", "info", "controller", `Returning ${notifications.length} notifications`);
    res.status(200).json({ success: true, notifications });
  } catch (err) {
    await sendMyLog("backend", "error", "handler", `getAllTheData failed: ${String(err)}`);
    res.status(500).json({ success: false, message: "my bad, server error" });
  }
}

export async function fetchImportantOnes(req: Request, res: Response): Promise<void> {
  await sendMyLog("backend", "info", "controller", "GET /notifications/priority called");

  try {
    const limit = req.query.limit ? Number(req.query.limit) : 10;

    const rawNotifs = await pullNotificationsFromAPI();


    const weightMap: Record<string, number> = {
      Placement: 3,
      Result: 2,
      Event: 1,
    };

    // TODO: this sorting is kinda slow, need to fix it later if data gets huge
    const sorted = rawNotifs.sort((a, b) => {
      const weightDiff = (weightMap[b.Type] || 0) - (weightMap[a.Type] || 0);
      if (weightDiff !== 0) return weightDiff;
      return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
    });

    const top = sorted.slice(0, limit);

    await sendMyLog("backend", "info", "controller", `Returning top ${top.length} priority notifications`);
    res.status(200).json({ success: true, notifications: top });
  } catch (err) {
    // console.log(err);
    await sendMyLog("backend", "error", "handler", `fetchImportantOnes failed: ${String(err)}`);
    res.status(500).json({ success: false, message: 'something broke internally' });
  }
}
