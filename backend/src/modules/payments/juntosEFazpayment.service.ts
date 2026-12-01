interface CreateGatewayPaymentData {
    amountCents: number;
    reference: string;
}

interface GatewayPaymentResponse {
    id: string;
    status: "pending" | "approved" | "declined" | "failed" | "cancelled" | "expired";
    environment: string;
    simulated: boolean;
    type?: string;
    amount?: number;
    currency?: string;
    reference?: string;
    method?: string;
    pix_code?: string;
    created_at?: string;
}

export function isPaymentSimulationEnabled(): boolean {
    return process.env.NODE_ENV !== "production" &&
        process.env.JUNTOS_SE_FAZ_SIMULATIONS_ENABLED === "true";
}

function getGatewayConfig() {
    const apiUrl = process.env.JUNTOS_SE_FAZ_API_URL;
    const apiToken = process.env.JUNTOS_SE_FAZ_API_TOKEN;
    if (!apiUrl || !apiToken) {
        throw new Error("Credenciais do Juntos e Faz não configuradas.");
    }
    return { apiUrl, headers: { Authorization: `Bearer ${apiToken}`, "Content-Type": "application/json" } };
}

async function readGatewayResponse(response: Response, errorPrefix: string): Promise<GatewayPaymentResponse> {
    const responseText = await response.text();
    let data: any;
    try {
        data = JSON.parse(responseText);
    } catch {
        throw new Error(`Gateway retornou uma resposta inválida. HTTP ${response.status}: ${responseText.slice(0, 300)}`);
    }
    if (!response.ok) {
        throw new Error(`${errorPrefix}: ${data?.error || data?.message || response.status}`);
    }
    if (!data || typeof data.id !== "string" || !data.id ||
        typeof data.simulated !== "boolean" ||
        !["pending", "approved", "declined", "failed", "cancelled", "expired"].includes(data.status)) {
        throw new Error("Resposta inválida do gateway.");
    }
    return data as GatewayPaymentResponse;
}

export async function createGatewayPixPayment(data: CreateGatewayPaymentData): Promise<GatewayPaymentResponse> {
    const { apiUrl, headers } = getGatewayConfig();
    if (!Number.isInteger(data.amountCents) || data.amountCents <= 0) {
        throw new Error("Valor do pagamento inválido.");
    }
    const response = await fetch(`${apiUrl}/payments`, {
        method: "POST", headers,
        body: JSON.stringify({ amount: data.amountCents / 100, currency: "BRL", reference: data.reference, method: "pix" })
    });
    return readGatewayResponse(response, "Erro no gateway Juntos e Faz");
}

export async function getGatewayPayment(paymentId: string): Promise<GatewayPaymentResponse> {
    const { apiUrl, headers } = getGatewayConfig();
    if (!paymentId.trim()) throw new Error("Identificador do pagamento inválido.");
    const response = await fetch(`${apiUrl}/payments/${encodeURIComponent(paymentId)}`, { method: "GET", headers });
    return readGatewayResponse(response, "Erro ao consultar pagamento");
}

export async function simulateGatewayPaymentAction(paymentId: string, action: "approve" | "decline" | "cancel" | "expire"): Promise<GatewayPaymentResponse> {
    const { apiUrl, headers } = getGatewayConfig();
    if (!paymentId.trim()) throw new Error("Identificador do pagamento inválido.");
    if (!isPaymentSimulationEnabled()) throw new Error("Simulações não estão habilitadas neste ambiente.");
    const response = await fetch(`${apiUrl}/payments/${encodeURIComponent(paymentId)}/${action}`, {
        method: "POST", headers,
        body: JSON.stringify({ reason: "Teste de integração do ProgammerStore" })
    });
    const data = await readGatewayResponse(response, "Erro ao simular pagamento");
    if (data.id !== paymentId || data.simulated !== true) throw new Error("Resposta inválida da simulação do gateway.");
    return data;
}
