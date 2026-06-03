import axios from "axios";
import { doKnapsackLogic, Vehicle } from "./knapsack";
import { sendMyLog } from "../logging_middleware/index";

interface Depot {
  ID: number;
  MechanicHours: number;
}

interface ProcessedResult {
  depotID: number;
  mechanicHoursBudget: number;
  totalDurationUsed: number;
  totalImpact: number;
  selectedVehicleCount: number;
  selectedVehicles: { TaskID: string; Duration: number; Impact: number }[];
}

const BASE_URL = "http://4.224.186.213";
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwiZXhwIjoxNzgwNDgyNTQzLCJpYXQiOjE3ODA0ODE2NDMsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiJkMzQyYWY3My00NGQ4LTQxNDQtYmQzMi0zNWI3YzgwMTAzMzEiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJ2aWthc2gga3VtYXIiLCJzdWIiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkifSwiZW1haWwiOiIyNDAxMTAxMDAyQGNnY2poYW5qZXJpLmluIiwibmFtZSI6InZpa2FzaCBrdW1hciIsInJvbGxObyI6IjI0MjAzNjciLCJhY2Nlc3NDb2RlIjoibnd3c0t4IiwiY2xpZW50SUQiOiI4ZmViNzFkNC0yZWJhLTQxZjItYjIwNi05YjI2ZWMyNWUzMzkiLCJjbGllbnRTZWNyZXQiOiJ5dWtmYlpURkZqVVBQaFdzIn0.Yb9lpN2WcNCAEhkTulMrCbXYyoGkNnX117g79aDUdW0";

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  "Content-Type": "application/json",
};

async function runScheduler() {

  process.stdout.write("\n🔄 Fetching data from AffordMed APIs...\n");

  await sendMyLog("backend", "info", "service", "Vehicle Maintenance Scheduler started");

  try {

    await sendMyLog("backend", "debug", "service", "Fetching depots from AffordMed API");
    const rawDepotData = await axios.get(`${BASE_URL}/evaluation-service/depots`, { headers, timeout: 5000 });
    const depots = rawDepotData.data.depots || [];
    
    if (depots.length === 0) {
      process.stdout.write("⚠️ WARNING: No depots received from the API.\n");
      await sendMyLog("backend", "warn", "service", "Depot list is empty");
    } else {
      await sendMyLog("backend", "info", "service", `Fetched ${depots.length} depots successfully`);
    }


    await sendMyLog("backend", "debug", "service", "Fetching vehicles from AffordMed API");
    const rawVehicleData = await axios.get(`${BASE_URL}/evaluation-service/vehicles`, { headers, timeout: 5000 });
    const vehicles: Vehicle[] = rawVehicleData.data.vehicles || [];

    if (vehicles.length === 0) {
      process.stdout.write("⚠️ WARNING: No vehicles received from the API.\n");
      await sendMyLog("backend", "warn", "service", "Vehicle list is empty");
    } else {
      await sendMyLog("backend", "info", "service", `Fetched ${vehicles.length} vehicles successfully`);
    }


    if (depots.length === 0 || vehicles.length === 0) {
      process.stdout.write("⏹️ Exiting: Insufficient data to perform optimization.\n");
      return;
    }


    process.stdout.write("⚡ Running Knapsack optimization...\n");
    await sendMyLog("backend", "info", "domain", "Starting knapsack optimization for all depots");

    const results: ProcessedResult[] = [];
    // TODO: maybe we can parallelize this later?
    for (const dpt of depots) {
      const result = doKnapsackLogic(vehicles, dpt.MechanicHours);

      results.push({
        depotID: dpt.ID,
        vehiclesProcessed: result.selectedVehicles.map(v => v.TaskID),
        totalImpact: result.totalImpact,
        mechanicHoursUsed: result.totalDurationUsed,
        mechanicHoursLeft: dpt.MechanicHours - result.totalDurationUsed,
      });
    }

    await sendMyLog("backend", "info", "domain", "Knapsack optimization completed for all depots");


    for (const r of results) {
      process.stdout.write(`Depot ID: ${r.depotID}\n`);
      process.stdout.write(`  Vehicles Processed: [${r.vehiclesProcessed.join(", ")}]\n`);
      process.stdout.write(`  Total Impact: ${r.totalImpact}\n`);
      process.stdout.write(`  Hours Used: ${r.mechanicHoursUsed} | Hours Left: ${r.mechanicHoursLeft}\n`);
    }

    process.stdout.write(`\n========================================\n`);
    process.stdout.write(`✅ All depots processed successfully.\n`);

    await sendMyLog("backend", "info", "service", "Vehicle Maintenance Scheduler completed successfully");

  } catch (err) {
    const errorMsg = `Oops, scheduler crashed: ${err instanceof Error ? err.message : String(err)}`;
    process.stdout.write(`\n❌ FATAL ERROR: ${errorMsg}\n`);
    await sendMyLog("backend", "fatal", "handler", errorMsg);
    process.exit(1);
  }
}


runScheduler();
