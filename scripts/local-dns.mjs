// Opt-in local verification helper for machines whose resolver refuses Neon.
// Does not ship with the app. TLS still verifies the original hostname.
import dns from "node:dns";
if (process.env.PGOPTIONS?.includes("techillion_verify")) {
  process.env.DATABASE_URL = process.env.DATABASE_URL.replace("-pooler.", ".");
}
const original = dns.lookup;
const hostname = new URL(process.env.DATABASE_URL).hostname;
const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(hostname)}&type=A`);
if (!response.ok) throw new Error("DNS lookup failed");
const record = await response.json();
const addresses = record.Answer?.filter((answer) => answer.type === 1).map((answer) => ({ address: answer.data, family: 4 }));
if (!addresses?.length) throw new Error("No database DNS records");
dns.lookup = function (name, options, callback) {
  if (name !== hostname) return original.call(this, name, options, callback);
  if (typeof options === "function") { callback = options; options = {}; }
  if (options?.all) callback(null, addresses);
  else callback(null, addresses[0].address, 4);
};
