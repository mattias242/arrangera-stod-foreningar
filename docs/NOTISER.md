# Webbnotiser (iPhone och Android)

Funktionärer kan få en notis i telefonen när ett meddelande når dem, även när appen är stängd. Det bygger på Web Push, en webbstandard: ingen app-butik, inga konton och ingen tjänst från tredje part utöver telefonens egen push-tjänst (Apple, Google, Mozilla eller Microsoft).

## Så fungerar det för funktionären

- **Android:** öppna inbjudningslänken i Chrome (eller Firefox, Samsung Internet), gå till **Meddelanden** och tryck **Slå på notiser**. Gärna även "Lägg till på startskärmen", men det krävs inte.
- **iPhone och iPad (iOS 16.4 eller senare):** Apple tillåter bara notiser i webbappar som ligger på hemskärmen. Öppna länken i Safari, gå till **Meddelanden**, tryck på Dela-knappen och välj **Lägg till på hemskärmen**. Öppna Arrangera från hemskärmen och tryck **Slå på notiser**.

En hemskärmsapp på iPhone delar inte lagring med Safari. Därför lägger appen in klubbrummets nyckel (`?k=`) och funktionärens nyckel (`?p=`) i adressen innan den läggs till, så att hemskärmsappen öppnar samma klubbrum och samma person. Manifestet saknar `start_url` med flit, så att den adressen sparas.

Notisen visar arrangemanget, avsändaren och texten. Brådskande meddelanden ligger kvar tills de trycks bort. Ett tryck öppnar meddelandena i arrangemanget. Den som skickar får ingen notis om sitt eget meddelande, och en ändring av ett meddelande (t.ex. när en Ja/Nej-fråga låses) skickar ingen ny notis.

## Så fungerar det tekniskt

- `ui/sw.js` (service worker) visar notisen och öppnar rätt sida. `ui/manifest.json` och ikonerna gör appen installerbar.
- Appen hämtar serverns publika nyckel från `GET /api/push/key`. Svarar servern 404 visas inget notisval.
- `PUT /api/push { person, subscription }` sparar enhetens prenumeration kopplad till funktionärens nyckel; `DELETE /api/push { endpoint }` tar bort den. Appen skickar prenumerationen igen vid varje start.
- När ett nytt meddelande sparas (`events/<id>/msgs/<id>`) räknar servern ut mottagarna med samma regel som appen (`recipients` i `core/core.js`) och skickar en krypterad notis till deras enheter (`worker/webpush.js`, RFC 8291 och 8292, bara WebCrypto).
- Bara kända push-tjänster godtas som adress, så att servern inte kan användas för att anropa andra adresser. Prenumerationer som push-tjänsten svarar 404/410 på tas bort.
- Innehållet är krypterat hela vägen till enheten; push-tjänsten ser bara att en notis skickas.

## Slå på notiser på servern

Notiser kräver ett VAPID-nyckelpar på servern. Skapa det en gång:

```sh
npm run vapid
```

och ge servern de tre värdena:

| Variant | Så här |
|---|---|
| Cloudflare | `npx wrangler secret put VAPID_PRIVATE_KEY` (och `VAPID_PUBLIC_KEY`, `VAPID_SUBJECT`), samt `npx wrangler d1 execute arrangera-klubbrum --remote --file=schema.sql` för tabellen `push_subs` |
| Node/Docker | miljövariablerna `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` |
| PHP, Supabase | stöds inte ännu; appen visar då inget notisval |

`VAPID_SUBJECT` är en kontakt till den som driver servern, t.ex. `mailto:kansli@klubben.se`. Byt inte nyckelparet i onödan: då måste alla slå på notiserna igen.

## Personuppgifter

Servern sparar per enhet: push-adressen, enhetens publika nyckel och funktionärens nyckel i klubbrummet. Inga namn eller telefonnummer. Raderas när funktionären stänger av notiserna eller när push-tjänsten säger att enheten inte finns längre.
