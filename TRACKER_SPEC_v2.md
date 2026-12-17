# Tracker: Voice-First Expense App (Build Spec v2)

This replaces all earlier specs and add-ons.

## 0. Rules for the agent
- Build one phase at a time. Then stop, list what to test on the phone, and wait for approval.
- Read the current Expo docs before installing. Use `npx expo install`.
- TypeScript strict mode. No backend, login, ads or analytics.
- Do not add features outside this spec. Keep solutions simple.
- Commit after each phase. Never commit keys or keystores.

## 1. Goal
A personal Android app: tap Quick Settings tile → speak → confirm, in under 5 seconds.
Test device: POCO M4 Pro (HyperOS, Android 13).

## 2. Stack
| Area | Choice |
|---|---|
| App | Expo (latest stable SDK), Expo Router, development build |
| Database | `expo-sqlite` |
| Voice | `expo-speech-recognition`, `en-IN` |
| Glass | `expo-blur` |
| Tile | Local Expo module in Kotlin (`modules/quick-tile`) |
| Updates | `expo-updates` + EAS Update, `runtimeVersion` policy `fingerprint` |
| Export | `expo-file-system`, `expo-sharing` |
| Extras | `expo-haptics`, Jest (`jest-expo`) |

## 3. Data model
```sql
CREATE TABLE entries (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  type           TEXT NOT NULL CHECK (type IN ('expense','income')),
  amount         INTEGER NOT NULL CHECK (amount > 0), -- paise
  category       TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'upi' CHECK (payment_method IN ('upi','cash')),
  note           TEXT,
  raw_text       TEXT,   -- exact words typed or spoken
  source         TEXT NOT NULL CHECK (source IN ('voice','text')),
  occurred_at    TEXT NOT NULL,
  created_at     TEXT NOT NULL
);
CREATE INDEX idx_entries_date ON entries(occurred_at);
```
Use `PRAGMA user_version` for migrations so updates never erase data.

- Expense categories: Food, Travel, Shopping, Bills, Education, Personal Care, Fun, Health, Other
- Income categories: Parents, Family, Freelance, Gift, Other

## 4. Parser (`src/parser/parse.ts`)
Pure function: `parse(text, now) => { type, amount, category, paymentMethod, note, occurredAt }`.

- Income words: got, received, earned, kuduthanga, vandhuchu, kedachuthu.
- Expense words: spent, paid, vaangunen, kuduthen, pay panninen. Default is expense.
- "kuduthen" (I gave) is expense. "kuduthanga" (they gave) is income.
- amma, appa → Parents. Other relatives → Family (income only).
- Amounts: `120`, `₹1,200`, `rs 50`, `2k`, `1.5k`.
- Dates: today, yesterday, nethu.
- "cash" sets cash. Otherwise UPI.
- Keywords in `keywords.ts`: tea, snacks, Swiggy → Food; bus, metro, Rapido, train → Travel; shampoo, haircut → Personal Care.
- No amount or several amounts: `amount: null`. Never guess.

Required tests:
| Input | Result |
|---|---|
| spent 120 on lunch | expense, 120, Food |
| tea 15 cash | expense, 15, Food, cash |
| rapido ku 60 pay panninen | expense, 60, Travel |
| amma 500 kuduthanga | income, 500, Parents |
| friend ku 200 kuduthen | expense, 200, Other |
| got 5000 freelance | income, 5000, Freelance |
| nethu recharge 299 | expense, 299, Bills, yesterday |
| 2 tea 30 | amount null, user picks |

## 5. Screens
1. **Home:** balance card, today's spend, recent entries, floating mic button, text box.
2. **Confirm sheet:** edit amount, type, category, payment, note, date. Nothing saves without Save.
3. **History:** grouped by day, month filter, edit, delete with Undo.
4. **Settings:** theme, export CSV, add tile, version, check for update.

## 6. Voice
- Check that a recognition service exists, then ask for mic permission.
- Show the live transcript. On the final result, parse and open the Confirm sheet.
- On denial, silence or error: short message, then focus the text box.
- If Tanglish recognition is poor with `en-IN`, report real examples before changing the approach.

## 7. Quick Settings tile
- `TileService` labelled "Tracker", declared in the module manifest with `BIND_QUICK_SETTINGS_TILE` permission and the `QS_TILE` intent filter.
- Tap opens `tracker://add?mic=1`.
- Android 14+: `startActivityAndCollapse(PendingIntent)`; older: `Intent`.
- Locked phone: `unlockAndRun`.
- Android 13+: `requestAddTileService` button in Settings.
- Must work with the app closed, open or in Recents. Each tap starts one fresh mic session.

## 8. Design: iOS-style liquid glass
- Follows system light/dark, with a manual switch. Design dark mode first.
- Background: deep gradient with two soft colour blobs, so the blur has something to show.
- Glass surfaces: blur, translucent tint, 1px light border, soft shadow.
- Curves: cards radius 28, buttons fully rounded.
- Accent: mint. Balance is the largest text. Indian number format (₹1,20,000).
- Spring animations, pulsing mic, light haptic on save.
- On Android, `expo-blur` needs `BlurTargetView` and a `blurMethod`; follow the docs for the installed SDK.
- Use glass only on the balance card, sheet and mic bar. Keep list rows plain for speed.
- If blur lags, fall back to a translucent fill. Text contrast must stay readable.

## 9. Phases
| Phase | Build | Done when |
|---|---|---|
| 1 | Setup, native packages, tile, EAS `preview` APK and channel, voice test screen | Tile opens the app; speech is transcribed |
| 2 | Database, parser, tests | All tests pass |
| 3 | Text entry, Confirm sheet, Home, History | Entries survive restart |
| 4 | Voice and tile-to-mic flow | Tile → speak → save works from closed app |
| 5 | Glass design, dark/light, CSV export, README | Smooth on the phone; an OTA update arrives |

## 10. Later (do not build now)
Safe-to-spend per day, multiple entries per sentence, Tamil script, UPI notification capture, "ask your money", money buddy face, LLM fallback.
Database change (overrides the spec)
- Replace expo-sqlite with Cloud Firestore using @react-native-firebase
  (app, auth, firestore). This needs a development build.
- Sign in with Google once. This replaces the "no login" rule.
- Path: users/{uid}/entries/{entryId}, same fields as the spec,
  amount stored as integer paise. No SQL or PRAGMA migrations.
- Security rules: a user can read and write only their own path.
- Offline first: update the UI from snapshot listeners and never
  wait for the server before closing the Confirm sheet.
- Tile to mic must work with no internet after the first sign-in.
- Phase 1 includes Firebase setup and Google sign-in.