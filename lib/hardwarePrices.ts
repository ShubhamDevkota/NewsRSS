export type HardwarePriceItem = {
  component: string;
  segment: string;
  trackingQuery: string;
  notes: string;
};

export const hardwarePriceTracker: HardwarePriceItem[] = [
  {
    component: "RTX 3050",
    segment: "Budget gaming laptops / entry GPU",
    trackingQuery: "RTX 3050 laptop price deal discount",
    notes: "Track price drops, clearance deals, and used-market pressure.",
  },
  {
    component: "RTX 3060",
    segment: "Older mid-range gaming laptops / GPU",
    trackingQuery: "RTX 3060 laptop graphics card price drop",
    notes: "Track availability and price movement against newer RTX 4050/4060 laptops.",
  },
  {
    component: "RTX 3070",
    segment: "Upper mid-range older gaming laptops / GPU",
    trackingQuery: "RTX 3070 laptop graphics card price fluctuation",
    notes: "Track discounts, refurbished pricing, and stock clearance.",
  },
  {
    component: "SSD / NVMe",
    segment: "PC storage",
    trackingQuery: "SSD NVMe price drop increase fluctuation",
    notes: "Track NAND price movement and retail SSD deal news.",
  },
];
