import { setDefaultAutoSelectFamilyAttemptTimeout } from "node:net";

/**
 * When a database host has both IPv4 and IPv6 addresses (Neon, Supabase, RDS…),
 * Node tries them in turn and gives each only 250 ms to connect. A distant
 * region is often slower than that, so every attempt "times out" (ETIMEDOUT)
 * even though the server is reachable. Give each address a realistic window.
 */
setDefaultAutoSelectFamilyAttemptTimeout(2000);
