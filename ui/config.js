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
//
// Utseende (valfritt, se docs/TEMA.md): namn, logga, färger och typsnitt, t.ex.
//   theme: { name: "Stenungsunds OK", logo: "sok.svg", colors: { brand: "#1f6f43", "brand-deep": "#0f3d24" } },
// och egna delar av gränssnittet (brand, header, hero, footer):
//   components: { footer: ({ h }) => h("footer", { class: "foot muted" }, "Vi ses i skogen!") },
export default { api: "" };
