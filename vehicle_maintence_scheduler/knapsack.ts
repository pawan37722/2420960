
export interface Vehicle {
  TaskID: string;
  Duration: number;
  Impact: number;
}

export interface KnapsackResult {
  selectedVehicles: Vehicle[];
  totalImpact: number;
  totalDurationUsed: number;
}

export function doKnapsackLogic(vehicles: Vehicle[], capacity: number): KnapsackResult {
  const n = vehicles.length;


  const memoTable: number[][] = [];
  for (let idx = 0; idx <= n; idx++) {
    const row = [];
    for (let j = 0; j <= capacity; j++) {
      row.push(0);
    }
    memoTable.push(row);
  }


  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      if (vehicles[i - 1].Duration <= w) {
        memoTable[i][w] = Math.max(
          vehicles[i - 1].Impact + memoTable[i - 1][w - vehicles[i - 1].Duration],
          memoTable[i - 1][w]
        );
      } else {
        memoTable[i][w] = memoTable[i - 1][w];
      }
    }
  }


  const selected: Vehicle[] = [];
  let res = memoTable[n][capacity];
  let currentCap = capacity;
  for (let i = n; i > 0; i--) {
    if (res <= 0) break;

    if (res === memoTable[i - 1][currentCap]) {
      continue;
    } else {
      selected.push(vehicles[i - 1]);
      res = res - vehicles[i - 1].Impact;
      currentCap = currentCap - vehicles[i - 1].Duration;
    }
  }

  const totalDurationUsed = selected.reduce((sum, v) => sum + v.Duration, 0);

  return {
    selectedVehicles: selected,
    totalImpact: memoTable[n][capacity],
    totalDurationUsed,
  };
}
