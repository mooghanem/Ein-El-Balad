# عين البلد (Ein El-Balad)

Citizens report street, drainage and other local problems with a photo and map pin. No citizen login.
Town leaders handle their own city. The Ministry of Local Development sees everything and verifies.

**Student prototype. Not an official government website. Use fake data only.**

## 1. Set up the database (Supabase)
1. supabase.com → New project.
2. SQL Editor → paste all of `supabase.sql` → Run (once).
3. Authentication → Users → Add user, twice (one ministry, one town). Tick "Auto Confirm User".
4. SQL Editor → run the two `insert into public.staff` lines at the bottom of `supabase.sql`
   (remove the `--` and put your two emails).
5. Copy the Project URL and the anon / publishable key into `js/config.js`.
   Never put the `service_role` or secret key in the site.
6. In the Authentication settings, turn off "Allow new users to sign up".

## 2. Put it online
GitHub Pages: upload these files to a public repository → Settings → Pages → deploy from branch `main`.
Location and photo upload need an `https` address.

## 3. Test the whole story
1. From a phone, send a drainage report in طنطا. Keep the code.
2. Log in as the town supervisor → "بدأنا التنفيذ" → add an after photo → "اتحلت".
3. On the public page, track with code + phone → "لأ لسه". The report reopens.
4. Resolve again, then confirm "أيوه اتحلت".
5. Log in as ministry → "اتأكدنا من الحل".
6. Send a complaint about an official. The town account must not see it; the ministry must.

## What each file does
| File | Job |
|---|---|
| `index.html`, `js/app.js` | Public page: report, track, confirm |
| `login.html` | Supervisor login |
| `dashboard.html`, `js/dashboard.js` | Reports, late flags, map, verification, CSV |
| `js/data.js` | Built-in problems, governorates and cities |
| `js/ui.js` | Shared helpers, photo compression, sky illustration |
| `css/style.css` | Design |
| `supabase.sql` | Tables, permissions (Row Level Security), checks |

Deadlines: each problem type has its own number of hours (`problem_types.sla_hours`). Change them freely.

## Limits (be ready for these questions)
- The national ID is checked for shape only. The site cannot prove who the person is.
- The 5-reports-a-day limit can be bypassed with made-up data. A real service would need SMS verification.
- Photo uploads are open to anyone (3 MB, JPEG only), as citizens have no login.
- The city list should be checked against an official list.

## For the competition
- The government already has «صوتك مسموع» (WhatsApp, 15330, email). Name it yourself and say what you add:
  structured reports with a map pin, routing to the town, tracking code, deadlines, after photo,
  citizen confirmation, ministry verification, and complaints the town cannot see.
  Try صوتك مسموع first, and do not claim it lacks a feature you have not checked.
- The rules say the work must be yours and AI tools must be declared. AI (Claude) wrote this first version.
  Say so, then change and extend it until you can explain every file.
- Put the two demo supervisor logins inside your Word/PDF so judges can open the dashboard.
- A free Supabase project pauses after a quiet week. Open the site every few days until results are out.
