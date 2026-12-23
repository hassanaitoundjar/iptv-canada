import { pricingData } from "@/constants/pricing";

export interface PricingPlan {
  duration: string;
  price: string;
  features: string[];
}

export const sanitize = (v: string) => v.replace(/<[^>]*>/g, "").trim();

export function getValidatedPlan(searchParams: { get: (key: string) => string | null }) {
  const validDevices = Object.keys(pricingData);
  const validPlans = Array.from(
    new Set(Object.values(pricingData).flat().map((p) => p.duration))
  );

  const rawPlan = searchParams.get("plan") ?? "12 Month";
  const rawDevices = searchParams.get("devices") ?? "1 Device";

  const planName = validPlans.includes(rawPlan) ? rawPlan : "12 Month";
  const devicesName = validDevices.includes(rawDevices) ? rawDevices : "1 Device";

  const pricingMap = pricingData as Record<string, PricingPlan[]>;
  const devicesData = pricingMap[devicesName] || pricingMap["1 Device"];
  const selectedPlan = devicesData.find((p) => p.duration === planName) || devicesData[0];

  return { planName, devicesName, selectedPlan };
}
