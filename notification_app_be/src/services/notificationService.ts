import axios from "axios";
import { sendMyLog } from "../middleware/logger";

const BASE_URL = "http://4.224.186.213";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwiZXhwIjoxNzgwNDgyNTQzLCJpYXQiOjE3ODA0ODE2NDMsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJkMzQyYWY3My00NGQ4LTQxNDQtYmQzMi0zNWI3YzgwMTAzMzEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJ2aWthc2gga3VtYXIiLCJzdWIiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkifSwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwibmFtZSI6InZpa2FzaCBrdW1hciIsInJvbGxObyI6IjI0MjAzNjciLCJhY2Nlc3NDb2RlIjoibnd3c0t4IiwiY2xpZW50SUQiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkiLCJjbGllbnRTZWNyZXQiOiJ5dWtmYlpURkZqVVBQaFdzIn0.Yb9lpN2WcNCAEhkTulMrCbXYyoGkNnX117g79aDUdW0";

export interface Notification {
  ID: string;
  Type: "Event" | "Result" | "Placement";
  Message: string;
  Timestamp: string;
}

export async function pullNotificationsFromAPI(
  limit?: number,
  page?: number,
  notification_type?: string
): Promise<Notification[]> {
  await sendMyLog("backend", "debug", "service", "Fetching notifications from AffordMed API");

  const queryPayload: any = {};
  if (limit) queryPayload.limit = limit;
  if (page) queryPayload.page = page;
  if (notification_type) queryPayload.notification_type = notification_type;

  const apiResponse = await axios.get(`${BASE_URL}/evaluation-service/notifications`, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    params: queryPayload,
    timeout: 5000,
  });

  await sendMyLog("backend", "info", "service", `Fetched ${apiResponse.data.notifications.length} notifications`);
  return apiResponse.data.notifications;
}
