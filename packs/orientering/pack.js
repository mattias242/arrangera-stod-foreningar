// GENERERAD från packs/orientering/pack.yaml av `npm run packs`. Ändra i YAML-filen, inte här.
export default {
  "id": "orientering",
  "name": "Orientering",
  "description": "Utkast för orienteringstävlingar. Uppgifterna är förslag att verifiera mot SOFT:s anvisningar.",
  "words": {
    "eventDay": "tävlingsdagen",
    "participants": "startande",
    "event": "tävling"
  },
  "orgTypes": [
    {
      "id": "klubb",
      "name": "Klubb"
    },
    {
      "id": "distrikt",
      "name": "Distrikt"
    }
  ],
  "orgs": [],
  "params": [
    {
      "id": "starters",
      "label": "Antal startande (uppskattning)",
      "type": "number",
      "default": 200
    },
    {
      "id": "level",
      "label": "Tävlingsklass",
      "type": "select",
      "options": [
        {
          "id": "nar",
          "name": "Närtävling"
        },
        {
          "id": "distrikt",
          "name": "Distriktstävling"
        },
        {
          "id": "nationell",
          "name": "Nationell tävling"
        }
      ],
      "default": "distrikt"
    },
    {
      "id": "arena",
      "label": "Arenatyp",
      "type": "select",
      "options": [
        {
          "id": "skog",
          "name": "Skog/terräng"
        },
        {
          "id": "stad",
          "name": "Stad/park"
        }
      ],
      "default": "skog"
    },
    {
      "id": "kartprogram",
      "label": "Kartprogram",
      "type": "select",
      "options": [
        {
          "id": "ocad",
          "name": "OCAD"
        },
        {
          "id": "oomapper",
          "name": "OpenOrienteering Mapper"
        },
        {
          "id": "annat",
          "name": "Annat eller inte bestämt"
        }
      ],
      "default": "annat"
    },
    {
      "id": "banprogram",
      "label": "Banläggningsprogram",
      "type": "select",
      "options": [
        {
          "id": "condes",
          "name": "Condes"
        },
        {
          "id": "purplepen",
          "name": "Purple Pen"
        },
        {
          "id": "ocad",
          "name": "OCAD"
        },
        {
          "id": "annat",
          "name": "Annat eller inte bestämt"
        }
      ],
      "default": "annat"
    },
    {
      "id": "tavlingsadmin",
      "label": "Tävlingsadministration",
      "type": "select",
      "options": [
        {
          "id": "meos",
          "name": "MeOS"
        },
        {
          "id": "ola",
          "name": "OLA"
        },
        {
          "id": "annat",
          "name": "Annat eller inte bestämt"
        }
      ],
      "default": "annat"
    }
  ],
  "kinds": [
    {
      "id": "sprint",
      "name": "Sprint",
      "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
      "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
      "srcRef": "soft/anvisningar-ol",
      "srcVersion": "2025"
    },
    {
      "id": "medel",
      "name": "Medeldistans",
      "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
      "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
      "srcRef": "soft/anvisningar-ol",
      "srcVersion": "2025"
    },
    {
      "id": "lang",
      "name": "Långdistans",
      "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
      "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
      "srcRef": "soft/anvisningar-ol",
      "srcVersion": "2025"
    },
    {
      "id": "stafett",
      "name": "Stafett",
      "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
      "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
      "srcRef": "soft/anvisningar-ol",
      "srcVersion": "2025"
    },
    {
      "id": "natt",
      "name": "Nattorientering",
      "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
      "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
      "srcRef": "soft/anvisningar-ol",
      "srcVersion": "2025"
    }
  ],
  "roles": [
    {
      "id": "tl",
      "name": "Tävlingsledare",
      "desc": "Leder och ansvarar för hela tävlingen."
    },
    {
      "id": "btl",
      "name": "Biträdande tävlingsledare",
      "desc": "Avlastar och ersätter tävlingsledaren.",
      "when": {
        "param": "starters",
        "gte": 300
      }
    },
    {
      "id": "bl",
      "name": "Banläggare",
      "desc": "Lägger banorna och ansvarar för kontrollerna i terrängen."
    },
    {
      "id": "bk",
      "name": "Bankontrollant",
      "desc": "Förbundets/distriktets kontrollant av banorna.",
      "when": {
        "param": "level",
        "not": "nar"
      }
    },
    {
      "id": "tk",
      "name": "Tävlingskontrollant",
      "desc": "Kontrollerar att tävlingen genomförs enligt reglerna.",
      "when": {
        "param": "level",
        "is": "nationell"
      }
    },
    {
      "id": "sek",
      "name": "Sekretariat och anmälan",
      "desc": "Anmälningar, efteranmälningar, hyrbrickor och frågor."
    },
    {
      "id": "start",
      "name": "Start",
      "desc": "Startlistor, upprop och startfållan."
    },
    {
      "id": "mal",
      "name": "Mål och tidtagning",
      "desc": "Elektronisk stämpling, utläsning och kontroll att alla är i mål."
    },
    {
      "id": "res",
      "name": "Resultat och speaker",
      "desc": "Resultatlistor, Eventor och speakning på arenan.",
      "when": {
        "param": "starters",
        "gte": 100
      }
    },
    {
      "id": "arena",
      "name": "Arena och bygg",
      "desc": "Bygger arenan, skyltning, el och toaletter."
    },
    {
      "id": "park",
      "name": "Parkering",
      "desc": "Parkeringsplats och trafik.",
      "when": {
        "any": [
          {
            "param": "arena",
            "is": "skog"
          },
          {
            "param": "starters",
            "gte": 300
          }
        ]
      }
    },
    {
      "id": "serv",
      "name": "Servering",
      "desc": "Försäljning av mat och fika."
    },
    {
      "id": "sjuk",
      "name": "Sjukvård",
      "desc": "Första hjälpen på arenan och vid behov i terrängen."
    },
    {
      "id": "mark",
      "name": "Markägar- och myndighetskontakt",
      "desc": "Markägare, jakträttshavare, kommun och länsstyrelse."
    },
    {
      "id": "miljo",
      "name": "Miljö och vilt",
      "desc": "Hänsyn till natur, vilt och känsliga områden.",
      "when": {
        "param": "arena",
        "is": "skog"
      }
    },
    {
      "id": "vx",
      "name": "Växlingsansvarig",
      "desc": "Växlingsfållan och kontroll av lagens växlingar.",
      "kind": "stafett"
    }
  ],
  "tasks": {
    "tl": [
      {
        "ph": "f",
        "days": -365,
        "text": "Ansök om tävlingen hos distriktet och lägg upp den i Eventor",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -180,
        "text": "Utse funktionärer till alla roller och fördela ansvaret",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -120,
        "text": "Gör budget och sätt avgifter",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -90,
        "text": "Publicera inbjudan i Eventor",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -30,
        "text": "Håll funktionärsmöte och gå igenom checklistorna",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -7,
        "text": "Publicera PM till de tävlande",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Leda tävlingen och fatta beslut vid störningar",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Hantera protester enligt tävlingsreglerna",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 7,
        "text": "Skriv tävlingsledarrapport",
        "src": "https://www.orientering.se/media/kvykqgdi/tävlingsledarrapport.docx",
        "srcName": "SOFT: Tävlingsledarrapport (mall)",
        "srcRef": "soft/tavlingsledarrapport",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 14,
        "text": "Samla in AAR och skicka tack till funktionärerna",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 30,
        "text": "Gör ekonomisk slutredovisning",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "btl": [
      {
        "ph": "f",
        "days": -60,
        "text": "Gå igenom tävlingsledarens checklista och ta över delar",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Vara kontaktperson på arenan när tävlingsledaren är upptagen",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      }
    ],
    "bl": [
      {
        "ph": "f",
        "days": -180,
        "text": "Rekognosera terrängen och välj tävlingsområde",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -90,
        "text": "Lägg banskisser och stäm av med bankontrollanten",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -30,
        "text": "Beställ kartor",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -14,
        "text": "Kontrollera banor i terrängen",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -1,
        "text": "Placera ut kontroller",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Vara tillgänglig vid frågor om kontroller",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 1,
        "text": "Ta in alla kontroller och sätt tillbaka märkning",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -1,
        "text": "Tänd och kontrollera reflexer på nattkontroller",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true,
        "kind": "natt"
      },
      {
        "ph": "f",
        "days": -10,
        "text": "Exportera banorna som IOF XML och lämna dem till tävlingsadministrationen",
        "src": "https://www.orientering.se/media/ar3azwqh/banläggar-pm.pdf",
        "srcName": "SOFT: Banläggar-PM",
        "srcRef": "soft/banlaggar-pm",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "bk": [
      {
        "ph": "f",
        "days": -90,
        "text": "Granska banskisserna",
        "src": "https://www.orientering.se/media/x0basjjq/bankontrollant-pm.pdf",
        "srcName": "SOFT: Bankontrollant-PM",
        "srcRef": "soft/bankontrollant-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -14,
        "text": "Kontrollera kontrollpunkterna i terrängen",
        "src": "https://www.orientering.se/media/x0basjjq/bankontrollant-pm.pdf",
        "srcName": "SOFT: Bankontrollant-PM",
        "srcRef": "soft/bankontrollant-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -1,
        "text": "Kontrollera utplacerade kontroller",
        "src": "https://www.orientering.se/media/x0basjjq/bankontrollant-pm.pdf",
        "srcName": "SOFT: Bankontrollant-PM",
        "srcRef": "soft/bankontrollant-pm",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 7,
        "text": "Lämna bankontrollantens rapport",
        "src": "https://www.orientering.se/media/x0basjjq/bankontrollant-pm.pdf",
        "srcName": "SOFT: Bankontrollant-PM",
        "srcRef": "soft/bankontrollant-pm",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "tk": [
      {
        "ph": "f",
        "days": -30,
        "text": "Gå igenom tävlingens förberedelser med tävlingsledaren",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Kontrollera genomförandet på tävlingsdagen",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 7,
        "text": "Skriv tävlingskontrollantens rapport",
        "src": "https://orientering.se/media/g45g5tir/checklista-fo-r-ta-vlingsledare-ta-vlingskontrollant-20240228.docx",
        "srcName": "SOFT: Checklista för tävlingsledare/tävlingskontrollant (2024-02-28)",
        "srcRef": "soft/checklista-tl",
        "srcVersion": "2024-02-28",
        "assumption": true
      }
    ],
    "sek": [
      {
        "ph": "f",
        "days": -60,
        "text": "Öppna anmälan i Eventor",
        "src": "https://eventor.orientering.se/Documents/Guide_Eventor_-_Get_data_via_API.pdf",
        "srcName": "SOFT: Eventor, hämta data via API",
        "srcRef": "soft/eventor-api",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -5,
        "text": "Stäng ordinarie anmälan och exportera anmälningslista",
        "src": "https://eventor.orientering.se/Documents/Guide_Eventor_-_Get_data_via_API.pdf",
        "srcName": "SOFT: Eventor, hämta data via API",
        "srcRef": "soft/eventor-api",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Ta emot efteranmälningar och lämna ut hyrbrickor",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 3,
        "text": "Fakturera klubbar och följ upp saknade hyrbrickor",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      }
    ],
    "start": [
      {
        "ph": "f",
        "days": -3,
        "text": "Skriv ut startlistor",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Bygg startfållan och synka startklockan",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Rapportera ej startande till mål och sekretariat",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      }
    ],
    "mal": [
      {
        "ph": "f",
        "days": -7,
        "text": "Testa stämplingsutrustning och utläsning",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Läs ut brickor och kontrollera felstämplingar",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Kontrollera att alla startade löpare är i mål (alla ute ur skogen)",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -7,
        "text": "Lägg upp tävlingen i MeOS: importera anmälningar från Eventor och banor från banläggningsprogrammet",
        "src": "https://www.melin.nu/meos/",
        "srcName": "MeOS",
        "assumption": true,
        "if": {
          "param": "tavlingsadmin",
          "is": "meos"
        }
      },
      {
        "ph": "f",
        "days": -7,
        "text": "Lägg upp tävlingen i OLA: importera anmälningar från Eventor och banor från banläggningsprogrammet",
        "src": "https://eventor.orientering.se/Documents/Guide_Eventor_-_Lagga_till_och_administrera_en_tavling.pdf",
        "srcName": "Eventor: lägga till och administrera en tävling",
        "assumption": true,
        "if": {
          "param": "tavlingsadmin",
          "is": "ola"
        }
      }
    ],
    "res": [
      {
        "ph": "u",
        "days": 0,
        "text": "Publicera preliminära resultat på arenan",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 1,
        "text": "Ladda upp resultat till Eventor",
        "src": "https://eventor.orientering.se/Documents/Guide_Eventor_-_Get_data_via_API.pdf",
        "srcName": "SOFT: Eventor, hämta data via API",
        "srcRef": "soft/eventor-api",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "arena": [
      {
        "ph": "f",
        "days": -30,
        "text": "Planera arenan: start, mål, toaletter, el och skyltning",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -1,
        "text": "Bygg arenan och sätt upp vägvisning",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 0,
        "text": "Riva arenan och städa",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "park": [
      {
        "ph": "f",
        "days": -60,
        "text": "Ordna parkeringsplats och eventuellt tillstånd",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Dirigera parkering",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "serv": [
      {
        "ph": "f",
        "days": -14,
        "text": "Planera meny och handla",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 1,
        "text": "Redovisa kassan",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "sjuk": [
      {
        "ph": "f",
        "days": -30,
        "text": "Bemanna sjukvården och ta fram larmplan",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Ha första hjälpen-utrustning på arenan",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 3,
        "text": "Rapportera olyckor och tillbud",
        "src": "https://www.orientering.se/media/wkcbax52/tl-pass4-planering-av-tavlingen.pdf",
        "srcName": "SOFT: TL-utbildning, planering av tävlingen",
        "srcRef": "soft/tl-planering",
        "srcVersion": "odaterad",
        "assumption": true
      }
    ],
    "mark": [
      {
        "ph": "f",
        "days": -270,
        "text": "Inhämta markägarnas tillstånd",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -180,
        "text": "Kontakta jakträttshavare om tidpunkten",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "f",
        "days": -90,
        "text": "Samråd med kommun/länsstyrelse vid behov",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true,
        "if": {
          "param": "starters",
          "gte": 500
        }
      },
      {
        "ph": "e",
        "days": 14,
        "text": "Skicka rapport och tack till markägarna",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      }
    ],
    "miljo": [
      {
        "ph": "f",
        "days": -180,
        "text": "Kontrollera skyddade områden och viltvård",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "e",
        "days": 3,
        "text": "Följ upp eventuella markskador",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      }
    ],
    "vx": [
      {
        "ph": "f",
        "days": -14,
        "text": "Planera växlingsfållan",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      },
      {
        "ph": "u",
        "days": 0,
        "text": "Bemanna växlingen och kontrollera lagens växlingar",
        "src": "https://orientering.se/media/111bixvq/anvisningar-ol-tävlingar-2025-250401.pdf",
        "srcName": "SOFT: Anvisningar OL-tävlingar (2025)",
        "srcRef": "soft/anvisningar-ol",
        "srcVersion": "2025",
        "assumption": true
      }
    ]
  },
  "logKinds": [
    {
      "id": "protest",
      "name": "Protest",
      "rep": "Tävlingsledarrapport"
    },
    {
      "id": "skada",
      "name": "Skadad löpare",
      "rep": "Olycks- och tillbudsrapport"
    },
    {
      "id": "saknad",
      "name": "Saknad löpare",
      "rep": "Olycks- och tillbudsrapport"
    },
    {
      "id": "kontroll",
      "name": "Felaktig eller saknad kontroll",
      "rep": "Tävlingsledarrapport"
    },
    {
      "id": "tid",
      "name": "Tidtagningsfel",
      "rep": "Tävlingsledarrapport"
    },
    {
      "id": "mark",
      "name": "Markskada eller klagomål från markägare",
      "rep": "Markägarrapport"
    }
  ],
  "quick": [
    "Saknas kontroll ",
    "Skadad löpare vid ",
    "Är alla löpare i mål?",
    "Kontroll på plats? Nr "
  ],
  "documents": [
    {
      "id": "tlrapport",
      "name": "Tävlingsledarrapport (utkast)",
      "to": [
        {
          "when": {
            "param": "level",
            "is": "nationell"
          },
          "text": "Förbundet och distriktet"
        },
        {
          "text": "Distriktet"
        }
      ],
      "template": "# Tävlingsledarrapport: {{ev.name}}\n\nArrangör: {{ev.org}}. Datum: {{ev.date}}. Plats: {{ev.place}}.\nAntal startande (uppskattning): {{ev.params.starters}}.\n\nUtkast byggt från appen. Använd SOFT:s mall för den rapport som skickas in.\n\n## Händelser\n\n{{#log.Tävlingsledarrapport}}\n- {{kindName}}: {{text}}\n{{/log.Tävlingsledarrapport}}\n{{^log.Tävlingsledarrapport}}\nInga noterade händelser.\n{{/log.Tävlingsledarrapport}}\n\n## Olyckor och tillbud\n\n{{#log.Olycks- och tillbudsrapport}}\n- {{kindName}}: {{text}}\n{{/log.Olycks- och tillbudsrapport}}\n{{^log.Olycks- och tillbudsrapport}}\nInga noterade olyckor eller tillbud.\n{{/log.Olycks- och tillbudsrapport}}\n\n## Lärdomar\n\n{{#aar.n}}Snittbetyg från funktionärerna: {{aar.avg}} av 5 ({{aar.n}} svar).{{/aar.n}}\n{{^aar.n}}Inga AAR-svar ännu.{{/aar.n}}\n"
    },
    {
      "id": "markagare",
      "name": "Rapport och tack till markägare",
      "to": "Markägare och jakträttshavare",
      "template": "# Tack för att vi fick vara på er mark\n\n{{ev.org}} genomförde {{ev.name}} den {{ev.date}} med cirka {{ev.params.starters}} startande.\n\n## Noteringar om marken\n\n{{#log.Markägarrapport}}\n- {{text}}\n{{/log.Markägarrapport}}\n{{^log.Markägarrapport}}\nInga markskador har noterats.\n{{/log.Markägarrapport}}\n"
    }
  ],
  "aarQuestions": null
};
