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

## 11. Current workflow & state (updated 2026-12-17)
This section records decisions and progress. It overrides earlier sections
where they conflict.

### Identity & accounts
- App name: WhereItWent. Android package: com.ishaq.whereitwent.
- Deep link scheme stays tracker (tracker://add?mic=1) per section 7.
- Expo account: ishaqzz. EAS project: @ishaqzz/whereitwent
  (projectId a5c8fdb1-de7a-450e-baa9-d4a162389eb2).
- Firebase project: whereitwent-16319.
- Git: https://github.com/Ishaqzz/WhereItWent.git, branch main.
  Commit after each phase; never commit keys, keystores or
  google-services.json.

### Build & secrets
- google-services.json is gitignored. It is given to EAS Build as the
  secret file env var GOOGLE_SERVICES_JSON (eas env:set --type file,
  environments preview + development). app.config.js overrides
  android.googleServicesFile with it, falling back to the local file.
- Firebase Android BoM is pinned to 34.19.0 by plugins/withFirebaseBom.js.
  Reason: RNFB v27 defaults to BoM 35.x whose firebase-auth 25 is Kotlin 2.4
  metadata; Expo SDK 58 builds with Kotlin 2.2 (RNFB issue #9418).
  Remove the pin once the Expo SDK uses Kotlin >= 2.4.
- eas-cli must NOT be a devDependency (its old @expo peers break
  npm ci lockfile sync on EAS). Always run it as npx eas-cli@latest.
- eas.json profiles: development (dev client), preview (APK, channel
  preview), production. runtimeVersion policy fingerprint.

### Tiles & permissions
- Android has no public API to add a Quick Settings tile programmatically
  (the spec's "requestAddTileService" does not exist). The user adds the
  tile manually: swipe down twice, edit, drag WhereItWent. The Settings
  screen explains this instead of a request button.
- Test installs use adb install -g, which pre-grants runtime permissions,
  so no mic prompt appears. That is expected, not a bug.

### Testing workflow
- UI iteration loop: one development build installed on the phone, then
  npx expo start serves JS over Metro and every UI change hot-reloads.
  Native changes (tile, Firebase, sign-in) are already in that build.
- Preview APK builds are for standalone phone tests and OTA (eas update).
- No emulator is used; the test device is the POCO M4 Pro over USB.

### Scope override (2026-12-17)
- One build pass delivers the full functional UI (Phase 2 + 3: Firestore
  data layer, parser + Jest tests, Home, Confirm sheet, History, Settings)
  together with the Phase 5 liquid-glass design (section 8), then features
  are tested one by one on the phone.

### Progress
- Phase 1 code complete; preview APK built, installed and verified on the
  phone: Google sign-in works and persists, tile opens the mic screen,
  speech recognition runs (en-IN), no crashes.
- Known issue fixed in the UI rewrite: the Home "Voice test" button did not
  render (Link asChild pattern); the new Home uses router.push instead.
- SHA-1 fingerprints registered in Firebase: debug keystore (9F:2B:D3:...:4C:49).
  EAS keystore SHA-1 must be confirmed added (sign-in succeeded on the
  EAS-signed APK, so it is likely present).
- Jest tooling installed: jest-expo + jest (devDependencies).