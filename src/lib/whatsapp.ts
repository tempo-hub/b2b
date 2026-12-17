function normalizeIndianPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

export async function sendWhatsAppText({
  to,
  userName = "Partner",
  message,
}: {
  to: string;
  userName?: string;
  message: string;
}): Promise<boolean> {
  const authkey = process.env.MSG91_AUTH_KEY;
  const integratedNumber = process.env.MSG91_WHATSAPP_NUMBER;
  const templateName = process.env.MSG91_WHATSAPP_TEMPLATE || "b2bcab_alert";
  const namespace = process.env.MSG91_TEMPLATE_NAMESPACE;
  const formattedTo = normalizeIndianPhone(to);

  if (!authkey || !integratedNumber || !formattedTo) {
    console.warn("MSG91 WhatsApp skipped: missing config or invalid phone", {
      to,
      hasAuthKey: Boolean(authkey),
      hasNumber: Boolean(integratedNumber),
    });
    return false;
  }

  try {
    const res = await fetch(
      "https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/",
      {
        method: "POST",
        headers: {
          authkey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          integrated_number: integratedNumber,
          content_type: "template",
          payload: {
            messaging_product: "whatsapp",
            type: "template",
            template: {
              name: templateName,
              language: {
                code: "en",
                policy: "deterministic",
              },
              ...(namespace ? { namespace } : {}),
              to_and_components: [
                {
                  to: [formattedTo],
                  components: {
                    body_1: {
                      type: "text",
                      value: userName,
                    },
                    body_2: {
                      type: "text",
                      value: message,
                    },
                  },
                },
              ],
            },
          },
        }),
      },
    );

    const responseText = await res.text();
    if (!res.ok) {
      console.error("MSG91 WhatsApp API error:", res.status, responseText);
      return false;
    }

    console.log("MSG91 WhatsApp queued:", formattedTo, responseText);
    return true;
  } catch (error) {
    console.error("MSG91 WhatsApp send failed:", error);
    return false;
  }
}