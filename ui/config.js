// Driftinställning för webbappen. Välj EN lagring:
//
// 1. Eget klubbrum-API på samma adress som appen (Cloudflare Worker, Node-server eller PHP):
//      export default { api: "" };
// 2. Klubbrum-API på en annan adress:
//      export default { api: "https://klubbrum.example.se" };
// 3. Supabase (kör först supabase/klubbrum.sql i projektet):
//      export default { supabase: { url: "https://<projekt>.supabase.co", anonKey: "<publik anon-nyckel>" } };
//
// Se docs/DRIFT.md.
export default { api: "" };
