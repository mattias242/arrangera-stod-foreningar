// Allmänt paket för föreningsevenemang (marknad, fest, turnering).
// Utkast: uppgifterna är förslag (assumption: true) som varje förening anpassar.

const POLIS = { src: "https://polisen.se/tjanster-tillstand/tillstand-for-offentliga-tillstallningar-och-allmanna-sammankomster/", srcName: "Polisen: offentlig tillställning" };
const EGEN = { src: "", srcName: "Förslag från skalet" };
const a = (ph, days, text, src = EGEN, extra = {}) => ({ ph, days, text, assumption: true, ...src, ...extra });
const big = n => ev => (Number(ev.params.visitors) || 0) >= n;

export default {
  id: "allman",
  name: "Föreningsevenemang (allmänt)",
  description: "Marknad, fest eller turnering för vilken förening som helst.",
  defaultSrc: EGEN,
  words: { eventDay: "evenemangsdagen", participants: "besökare", event: "evenemang" },
  orgTypes: [{ id: "forening", name: "Förening" }],
  orgs: [],
  params: [
    { id: "visitors", label: "Antal besökare (uppskattning)", type: "number", default: 200 },
    { id: "public", label: "Öppet för allmänheten", type: "bool", default: true },
    { id: "indoor", label: "Inomhus", type: "bool", default: false },
  ],
  kinds: [
    { id: "marknad", name: "Marknad eller loppis" },
    { id: "fest", name: "Fest eller jubileum" },
    { id: "turnering", name: "Turnering eller cup" },
  ],
  roles: [
    { id: "pl", name: "Projektledare", desc: "Håller ihop planeringen och är kontaktperson." },
    { id: "eko", name: "Ekonomi", desc: "Budget, kassa och betalningar." },
    { id: "info", name: "Information", desc: "Inbjudan, affischer, sociala medier." },
    { id: "bygg", name: "Bygg och plats", desc: "Lokal eller plats, möblering, el och skyltning." },
    { id: "serv", name: "Servering", desc: "Mat och fika." },
    { id: "sak", name: "Säkerhetsansvarig", desc: "Utrymning, första hjälpen och kontakt med räddningstjänst.", when: big(300) },
    { id: "stad", name: "Städ och återställning", desc: "Städning och återlämning av lokal och material." },
    { id: "match", name: "Matchansvarig", kind: "turnering", desc: "Spelschema, domare och resultat." },
  ],
  tasks: {
    pl: [
      a("f", -120, "Boka lokal eller plats"),
      a("f", -90, "Sök tillstånd för offentlig tillställning hos Polisen", POLIS, { if: ev => ev.params.public }),
      a("f", -60, "Bemanna alla roller"),
      a("f", -7, "Håll genomgång med alla funktionärer"),
      a("u", 0, "Vara kontaktperson under dagen"),
      a("e", 14, "Samla in AAR och skicka tack till funktionärerna"),
    ],
    eko: [a("f", -90, "Gör budget"), a("u", 0, "Ha växelkassa och Swish redo"), a("e", 14, "Gör slutredovisning")],
    info: [a("f", -45, "Publicera inbjudan"), a("f", -7, "Påminn i sociala medier")],
    bygg: [a("f", -1, "Bygg upp och skylta"), a("u", 0, "Lösa praktiska problem på plats")],
    serv: [a("f", -14, "Planera meny och handla"), a("e", 1, "Redovisa servering")],
    sak: [
      a("f", -30, "Gör säkerhets- och utrymningsplan"),
      a("f", -30, "Kontakta räddningstjänsten om brandskydd", EGEN, { if: ev => ev.params.indoor }),
      a("u", 0, "Ha första hjälpen-utrustning och utsedd ansvarig"),
    ],
    stad: [a("e", 0, "Städa och återställ"), a("e", 2, "Lämna tillbaka lånat material")],
    match: [a("f", -14, "Gör spelschema"), a("u", 0, "Rapportera resultat")],
  },
  logKinds: [
    { id: "olycka", name: "Olycka eller tillbud", rep: "Tillbudsrapport" },
    { id: "klagomal", name: "Klagomål", rep: "Föreningen" },
  ],
  quick: ["Behöver hjälp vid ", "Slut på "],
  documents: [],
  aarQuestions: null,
};
