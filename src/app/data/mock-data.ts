export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  unit: string;
  channel: "google" | "ifood" | "playstore";
  status: "none" | "draft" | "approved" | "posted" | "failed";
  date: string;
  sentiment: "positive" | "negative" | "neutral";
  themes: string[];
  riskLevel: "low" | "medium" | "high";
  draftResponse?: string;
}

export interface Unit {
  id: string;
  name: string;
  address: string;
  connected: boolean;
  lastSync: string;
  reviewCount: number;
}

export const units: Unit[] = [
  { id: "u1", name: "Clinica Saude Plena - Centro", address: "Rua Augusta, 1200 - Centro, Sao Paulo", connected: true, lastSync: "2026-03-02T10:30:00", reviewCount: 142 },
  { id: "u2", name: "Clinica Saude Plena - Jardins", address: "Al. Santos, 800 - Jardins, Sao Paulo", connected: true, lastSync: "2026-03-02T10:28:00", reviewCount: 98 },
  { id: "u3", name: "Clinica Saude Plena - Moema", address: "Av. Ibirapuera, 2500 - Moema, Sao Paulo", connected: true, lastSync: "2026-03-02T09:45:00", reviewCount: 67 },
];

export const reviews: Review[] = [
  {
    id: "r1", author: "Maria Silva", rating: 5, text: "Excelente atendimento! A Dra. Ana foi muito atenciosa e explicou tudo com calma. Recomendo muito!", unit: "Clinica Saude Plena - Centro", channel: "google", status: "posted", date: "2026-03-01", sentiment: "positive", themes: ["atendimento", "profissional"], riskLevel: "low",
    draftResponse: "Obrigado pelo carinho, Maria! Ficamos felizes que a Dra. Ana tenha proporcionado uma otima experiencia. Esperamos ve-la novamente! -- Equipe Saude Plena"
  },
  {
    id: "r2", author: "Joao Santos", rating: 1, text: "Pessimo! Esperei mais de 2 horas para ser atendido. Recepcao desorganizada e ar condicionado quebrado. Nunca mais volto.", unit: "Clinica Saude Plena - Jardins", channel: "google", status: "none", date: "2026-03-02", sentiment: "negative", themes: ["espera", "infraestrutura", "recepcao"], riskLevel: "high"
  },
  {
    id: "r3", author: "Ana Oliveira", rating: 4, text: "Bom atendimento no geral. O consultorio e limpo e bem organizado. So achei o estacionamento um pouco apertado.", unit: "Clinica Saude Plena - Centro", channel: "google", status: "approved", date: "2026-03-01", sentiment: "positive", themes: ["atendimento", "infraestrutura"], riskLevel: "low",
    draftResponse: "Agradecemos seu feedback, Ana! Estamos trabalhando para melhorar o estacionamento. Obrigado por escolher a Saude Plena! -- Equipe Saude Plena"
  },
  {
    id: "r4", author: "Carlos Mendes", rating: 2, text: "O medico foi bom mas o preco e absurdo. Cobraram taxa extra sem avisar. Falta transparencia.", unit: "Clinica Saude Plena - Moema", channel: "google", status: "draft", date: "2026-02-28", sentiment: "negative", themes: ["preco", "transparencia"], riskLevel: "high",
    draftResponse: "Carlos, lamentamos pela experiencia. Transparencia e fundamental para nos. Vamos revisar nosso processo de comunicacao de valores. Entre em contato pelo WhatsApp para resolvermos: wa.me/5511999999999 -- Equipe Saude Plena"
  },
  {
    id: "r5", author: "Fernanda Lima", rating: 5, text: "Maravilhoso! Ambiente acolhedor, equipe super simpatica. Minha filha adorou a pediatra.", unit: "Clinica Saude Plena - Centro", channel: "google", status: "posted", date: "2026-02-27", sentiment: "positive", themes: ["atendimento", "ambiente", "pediatria"], riskLevel: "low",
    draftResponse: "Que alegria, Fernanda! Ficamos encantados que sua filha tenha gostado. Cuidar com carinho e a nossa missao! -- Equipe Saude Plena"
  },
  {
    id: "r6", author: "Roberto Alves", rating: 3, text: "Atendimento ok, nada excepcional. Achei caro para o que oferece. O cafe da recepcao estava frio.", unit: "Clinica Saude Plena - Jardins", channel: "google", status: "none", date: "2026-03-02", sentiment: "neutral", themes: ["preco", "atendimento"], riskLevel: "medium"
  },
  {
    id: "r7", author: "Patricia Costa", rating: 5, text: "Sempre fui muito bem atendida aqui. A equipe toda e muito profissional e carinhosa.", unit: "Clinica Saude Plena - Moema", channel: "google", status: "posted", date: "2026-02-26", sentiment: "positive", themes: ["atendimento", "profissional"], riskLevel: "low"
  },
  {
    id: "r8", author: "Lucas Ferreira", rating: 2, text: "Agendei para as 14h e so fui atendido as 15:30. Falta de respeito com o tempo do paciente.", unit: "Clinica Saude Plena - Centro", channel: "google", status: "none", date: "2026-03-01", sentiment: "negative", themes: ["espera", "agendamento"], riskLevel: "high"
  },
  {
    id: "r9", author: "Camila Rocha", rating: 4, text: "Gostei muito do atendimento. A clinica e moderna e bem equipada. Voltarei com certeza.", unit: "Clinica Saude Plena - Jardins", channel: "google", status: "approved", date: "2026-02-25", sentiment: "positive", themes: ["atendimento", "infraestrutura"], riskLevel: "low"
  },
  {
    id: "r10", author: "Diego Martins", rating: 1, text: "Horrivel. Medico grosseiro, nao olhou na minha cara. Receita errada. Vou procurar outro medico.", unit: "Clinica Saude Plena - Moema", channel: "google", status: "none", date: "2026-03-02", sentiment: "negative", themes: ["atendimento", "profissional", "erro medico"], riskLevel: "high"
  },
  {
    id: "r11", author: "Juliana Pires", rating: 4, text: "Otima experiencia com o dermatologista. Resultado do tratamento foi excelente.", unit: "Clinica Saude Plena - Centro", channel: "google", status: "draft", date: "2026-02-28", sentiment: "positive", themes: ["tratamento", "resultado"], riskLevel: "low"
  },
  {
    id: "r12", author: "Marcos Souza", rating: 3, text: "Mais ou menos. O atendimento foi ok mas o sistema de agendamento online e horrivel.", unit: "Clinica Saude Plena - Jardins", channel: "google", status: "none", date: "2026-03-01", sentiment: "neutral", themes: ["agendamento", "tecnologia"], riskLevel: "medium"
  },
];

export const auditLogs = [
  { id: "a1", event: "Resposta gerada por IA", user: "Sistema", review: "Maria Silva - 5 estrelas", date: "2026-03-01 14:30", type: "generate" as const },
  { id: "a2", event: "Resposta aprovada", user: "Dr. Paulo (Owner)", review: "Ana Oliveira - 4 estrelas", date: "2026-03-01 15:00", type: "approve" as const },
  { id: "a3", event: "Resposta publicada", user: "Sistema (auto)", review: "Maria Silva - 5 estrelas", date: "2026-03-01 14:35", type: "publish" as const },
  { id: "a4", event: "Publicacao falhou", user: "Sistema", review: "Roberto Alves - 3 estrelas", date: "2026-03-02 08:00", type: "failed" as const },
  { id: "a5", event: "Sync realizado", user: "Sistema", review: "3 unidades sincronizadas", date: "2026-03-02 10:30", type: "sync" as const },
  { id: "a6", event: "Resposta editada", user: "Ana (Admin)", review: "Carlos Mendes - 2 estrelas", date: "2026-02-28 16:00", type: "edit" as const },
  { id: "a7", event: "Brand Voice atualizado", user: "Dr. Paulo (Owner)", review: "-", date: "2026-02-27 09:00", type: "settings" as const },
];

export const freemiumPlan = {
  free: {
    name: "Free",
    price: 0,
    features: [
      "1 unidade/local",
      "50 respostas IA/mes",
      "Google Business Profile",
      "Brand Voice basico",
      "Dashboard basico",
    ],
    limitations: [
      "Sem auto-publicacao",
      "Sem analytics avancado",
      "Sem audit logs",
      "Sem suporte prioritario",
    ],
  },
  pro: {
    name: "Pro",
    price: 97,
    pricePerUnit: 47,
    features: [
      "Ate 5 unidades/locais",
      "500 respostas IA/mes",
      "Google Business Profile",
      "Auto-publicacao 4-5 estrelas",
      "Brand Voice completo",
      "Dashboard + Analytics",
      "Audit Logs",
      "Suporte por email",
    ],
  },
  business: {
    name: "Business",
    price: 247,
    pricePerUnit: 37,
    features: [
      "Unidades ilimitadas",
      "Respostas IA ilimitadas",
      "Todos os canais",
      "Auto-publicacao avancada",
      "Brand Voice + Playbooks",
      "Analytics completo + Export CSV",
      "Audit Logs + Compliance",
      "Suporte prioritario",
      "API Access (em breve)",
    ],
  },
};
