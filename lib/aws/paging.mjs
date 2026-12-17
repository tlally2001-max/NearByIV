// Read a complete, deterministic, paged inventory through the public Data API.
// Never put provider data, credentials, or service-role access in the source.
export async function readAllRows({ backend, key, select, order = "id.asc", filters = {}, pageSize = 500, maxRows = 50000 }, fetcher = fetch) {
  if (!select || !key || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000 || !Number.isInteger(maxRows) || maxRows < pageSize) {
    throw new Error("Invalid directory pagination parameters");
  }
  const result = [];
  const stableOrder = order.split(",").some(part => part.trim().startsWith("id.")) ? order : order + ",id.asc";
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const url = new URL(backend.replace(/\/+$/, "") + "/rest/providers");
    for (const [name, value] of Object.entries(filters)) url.searchParams.set(name, String(value));
    url.searchParams.set("select", select);
    url.searchParams.set("order", stableOrder);
    url.searchParams.set("limit", String(pageSize));
    url.searchParams.set("offset", String(offset));
    const response = await fetcher(url.href, { headers: { apikey: key, Accept: "application/json" }, cache: "no-store" });
    if (!response.ok) throw new Error("Directory data request failed: HTTP " + response.status);
    const page = await response.json();
    if (!Array.isArray(page) || page.length > pageSize) throw new Error("Invalid directory response");
    result.push(...page);
    if (page.length < pageSize) return result;
  }
  throw new Error("Directory pagination safety limit reached");
}
