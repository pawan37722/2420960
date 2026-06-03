import axios from "axios";

const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";
const BEARER_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwiZXhwIjoxNzgwNDgyNTQzLCJpYXQiOjE3ODA0ODE2NDMsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJkMzQyYWY3My00NGQ4LTQxNDQtYmQzMi0zNWI3YzgwMTAzMzEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJ2aWthc2gga3VtYXIiLCJzdWIiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkifSwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwibmFtZSI6InZpa2FzaCBrdW1hciIsInJvbGxObyI6IjI0MjAzNjciLCJhY2Nlc3NDb2RlIjoibnd3c0t4IiwiY2xpZW50SUQiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkiLCJjbGllbnRTZWNyZXQiOiJ5dWtmYlpURkZqVVBQaFdzIn0.Yb9lpN2WcNCAEhkTulMrCbXYyoGkNnX117g79aDUdW0";


type Stack = "backend" | "frontend";
type Level = "debug" | "info" | "warn" | "error" | "fatal";
type BackendPackage = "cache" | "controller" | "cron_job" | "db" | "domain" | "handler" | "repository" | "route" | "service";
type SharedPackage = "auth" | "config" | "middleware" | "utils";
type Package = BackendPackage | SharedPackage;

export async function sendMyLog(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<void> {
  try {

    await axios.post(
      LOG_API_URL,
      {
        stack,
        level,
        package: pkg,
        message,
      },
      {
        headers: {
          Authorization: `Bearer ${BEARER_TOKEN}`,
          "Content-Type": "application/json",
        },
        timeout: 3000,
      }
    );
  } catch (_err) {

  }
}
