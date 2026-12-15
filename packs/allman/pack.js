// GENERERAD från packs/allman/pack.yaml av `npm run packs`. Ändra i YAML-filen, inte här.
export default {
  "id": "allman",
  "name": "Föreningsevenemang (allmänt)",
  "description": "Marknad, fest eller turnering för vilken förening som helst.",
  "words": {
    "eventDay": "evenemangsdagen",
    "participants": "besökare",
    "event": "evenemang"
  },
  "orgTypes": [
    {
      "id": "forening",
      "name": "Förening"
    }
  ],
  "orgs": [],
  "params": [
    {
      "id": "visitors",
      "label": "Antal besökare (uppskattning)",
      "type": "number",
      "default": 200
    },
    {
      "id": "public",
      "label": "Öppet för allmänheten",
      "type": "bool",
      "default": true
    },
    {
      "id": "indoor",
      "label": "Inomhus",
      "type": "bool",
      "default": false
    }
  ],
  "kinds": [
    {
      "id": "marknad",
      "name": "Marknad eller loppis"
    },
    {
      "id": "fest",
      "name": "Fest eller jubileum"
    },
    {
      "id": "turnering",
      "name": "Turnering eller cup"
    }
  ],
  "roles": [
    {
      "id": "pl",
      "name": "Projektledare",
      "desc": "Håller ihop planeringen och är kontaktperson."
    },
    {
      "id": "eko",
      "name": "Ekonomi",
      "desc": "Budget, kassa och betalningar."
    },
    {
      "id": "info",
      "name": "Information",
      "desc": "Inbjudan, affischer, sociala medier."
    },
    {
      "id": "bygg",
      "name": "Bygg och plats",
      "desc": "Lokal eller plats, möblering, el och skyltning."
    },
    {
      "id": "serv",
      "name": "Servering",
      "desc": "Mat och fika."
    },
    {
      "id": "sak",
      "name": "Säkerhetsansvarig",
      "desc": "Utrymning, första hjälpen och kontakt med räddningstjänst.",
      "when": {
        "param": "visitors",
        "gte": 300
      }
    },
    {
      "id": "stad",
      "name": "Städ och återställning",
      "desc": "Städning och återlämning av lokal och material."
    },
    {
      "id": "match",
      "name": "Matchansvarig",
      "desc": "Spelschema, domare och resultat.",
      "kind": "turnering"
    }
  ],
  "tasks": {
    "pl": [
      {
        "ph": "f",
        "days": -120,
        "text": "Boka lokal eller plats",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -90,
        "text": "Sök tillstånd för offentlig tillställning hos Polisen",
        "src": "https://polisen.se/tjanster-tillstand/tillstand-for-offentliga-tillstallningar-och-allmanna-sammankomster/",
        "srcName": "Polisen: offentlig tillställning",
        "assumption": true,
        "if": {
          "param": "public",
          "is": true
        }
      },
      {
        "ph": "f",
        "days": -60,
        "text": "Bemanna alla roller",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -7,
        "text": "Håll genomgång med alla funktionärer",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Vara kontaktperson under dagen",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 14,
        "text": "Samla in AAR och skicka tack till funktionärerna",
        "assumption": true
      }
    ],
    "eko": [
      {
        "ph": "f",
        "days": -90,
        "text": "Gör budget",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Ha växelkassa och Swish redo",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 14,
        "text": "Gör slutredovisning",
        "assumption": true
      }
    ],
    "info": [
      {
        "ph": "f",
        "days": -45,
        "text": "Publicera inbjudan",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -7,
        "text": "Påminn i sociala medier",
        "assumption": true
      }
    ],
    "bygg": [
      {
        "ph": "f",
        "days": -1,
        "text": "Bygg upp och skylta",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Lösa praktiska problem på plats",
        "assumption": true
      }
    ],
    "serv": [
      {
        "ph": "f",
        "days": -14,
        "text": "Planera meny och handla",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 1,
        "text": "Redovisa servering",
        "assumption": true
      }
    ],
    "sak": [
      {
        "ph": "f",
        "days": -30,
        "text": "Gör säkerhets- och utrymningsplan",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -30,
        "text": "Kontakta räddningstjänsten om brandskydd",
        "assumption": true,
        "if": {
          "param": "indoor",
          "is": true
        }
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Ha första hjälpen-utrustning och utsedd ansvarig",
        "assumption": true
      }
    ],
    "stad": [
      {
        "ph": "e",
        "days": 0,
        "text": "Städa och återställ",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 2,
        "text": "Lämna tillbaka lånat material",
        "assumption": true
      }
    ],
    "match": [
      {
        "ph": "f",
        "days": -14,
        "text": "Gör spelschema",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Rapportera resultat",
        "assumption": true
      }
    ]
  },
  "logKinds": [
    {
      "id": "olycka",
      "name": "Olycka eller tillbud",
      "rep": "Tillbudsrapport"
    },
    {
      "id": "klagomal",
      "name": "Klagomål",
      "rep": "Föreningen"
    }
  ],
  "quick": [
    "Behöver hjälp vid ",
    "Slut på "
  ],
  "documents": [
    {
      "id": "tillbud",
      "name": "Tillbudsrapport",
      "to": "Föreningens styrelse",
      "template": "# Tillbudsrapport: {{ev.name}}\n\n{{ev.org}}, {{ev.date}}, {{ev.place}}.\n\n{{#log.Tillbudsrapport}}\n- {{text}} ({{byName}})\n{{/log.Tillbudsrapport}}\n{{^log.Tillbudsrapport}}\nInga olyckor eller tillbud noterades.\n{{/log.Tillbudsrapport}}\n"
    }
  ],
  "aarQuestions": null
};
