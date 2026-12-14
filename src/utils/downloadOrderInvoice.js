import { api } from "@/redux/baseApi";

export async function downloadOrderInvoice(orderId, invoiceNumber) {
  if (!/^\d+$/.test(String(orderId))) {
    throw new Error("Invoice is not available for this order yet.");
  }

  let response;
  try {
    response = await api.get(`/user/orders/${orderId}/invoice`, {
      headers: { Accept: "application/pdf" },
      responseType: "blob",
    });
  } catch (error) {
    if (error.response?.status === 401) {
      throw new Error("Please sign in again to download your invoice.");
    }
    if (error.response?.status === 404 || error.response?.status === 403) {
      throw new Error("Invoice is not available for this order.");
    }
    throw new Error("Could not download your invoice. Please try again.");
  }

  if (!response.headers["content-type"]?.toLowerCase().startsWith("application/pdf")) {
    throw new Error("Could not download your invoice. Please try again.");
  }

  const reference = String(invoiceNumber || orderId).replace(/[^A-Za-z0-9_-]+/g, "-");
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Invoice-${reference}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
