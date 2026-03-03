import { useEffect, useState } from "react";
import { orgDb } from "./database";

export type PlanKey = "free" | "pro" | "business";

export const planConfig: Record<
  PlanKey,
  {
    name: string;
    price: number;
    pricePerUnit?: number;
    features: string[];
    limits: {
      maxUnits: number;
      maxResponsesPerMonth: number;
      autoPublish: boolean;
      advancedAutomation: boolean;
      analytics: "basic" | "full";
    };
  }
> = {
  free: {
    name: "Free",
    price: 0,
    features: [
      "1 unidade",
      "50 respostas IA/mes",
      "Inbox e respostas manuais",
      "Analytics basico",
    ],
    limits: {
      maxUnits: 1,
      maxResponsesPerMonth: 50,
      autoPublish: false,
      advancedAutomation: false,
      analytics: "basic",
    },
  },
  pro: {
    name: "Pro",
    price: 49,
    pricePerUnit: 15,
    features: [
      "Ate 5 unidades",
      "1.000 respostas IA/mes",
      "Auto-publicacao 4-5 estrelas",
      "Automacoes avancadas",
      "Analytics completo",
    ],
    limits: {
      maxUnits: 5,
      maxResponsesPerMonth: 1000,
      autoPublish: true,
      advancedAutomation: true,
      analytics: "full",
    },
  },
  business: {
    name: "Business",
    price: 149,
    pricePerUnit: 0,
    features: [
      "Unidades ilimitadas",
      "Respostas IA ilimitadas",
      "Auto-publicacao + regras avancadas",
      "SLA e suporte prioritario",
      "Analytics completo",
    ],
    limits: {
      maxUnits: Number.POSITIVE_INFINITY,
      maxResponsesPerMonth: Number.POSITIVE_INFINITY,
      autoPublish: true,
      advancedAutomation: true,
      analytics: "full",
    },
  },
};

export function getPlanLimits(plan: PlanKey) {
  return planConfig[plan]?.limits ?? planConfig.free.limits;
}

export function useOrgPlan() {
  const [plan, setPlan] = useState<PlanKey>("free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await orgDb.get();
      if (error) {
        setError(String(error));
        setLoading(false);
        return;
      }
      const planKey = (data?.plan as PlanKey) || "free";
      setPlan(planKey);
      setLoading(false);
    };
    load();
  }, []);

  return { plan, limits: getPlanLimits(plan), loading, error };
}
