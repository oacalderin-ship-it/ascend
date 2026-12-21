# Ascend 2.0

## Upgrade an existing installation

1. In your existing installed app, use Settings → Export backup. Save it privately. Avoid clearing browser data or deleting your Home Screen icon.
2. In the existing GitHub repository open the folder containing index.html on the published branch, usually main at the root. Choose Add file → Upload files. Drag in the four extracted update files (app.js, style.css, sw.js, README.md). Commit the changes together to the publishing branch. If using a pull request, merge it.
3. Keep index.html, art.js, manifest.webmanifest, 180.png, 192.png and 512.png unchanged. Do not delete anything. Never commit your JSON files, a backup or either ZIP. No changes to Pages settings are necessary.
4. Wait for GitHub Pages to finish publishing. Launch the same installed app online for a minute. Close it fully and reopen it online. If the old copy appears, revisit after deployment and reopen it again. Verify ASCEND 2.0 in the header and check your balances before logging anything. Use Settings → Restore backup only if data is missing. This replaces local data. Importing the initial balances again will reset them.

## New installation

Use the full release instead of the update. Upload all ten extracted files beside one another to the published folder. Select Settings → Pages → Deploy from a branch → main → /(root) if using the repository root. Open the published address in iPhone Safari, choose Share → Add to Home Screen and enable Open as Web App. Launch from the icon online first. Import your original private JSON once under Paths → Wealth or enter accounts by hand.

## First week

Tap Road to Boston on Today. The first day defaults to your first launch of v2. Set a later start in Paths → Health → Start date & safety. You can preview all 52 weeks. The projected date moves if you repeat a week. The plan is a general template for a first marathon. It is not a medical evaluation or a Boston race registration. Get medical clearance before exercise if you have had unexplained chest pressure. Stop for pain, dizziness or unusual breathlessness. Call 911 for possible heart attack symptoms.

Open the session from the weekly schedule on its day and record your actual results there. Timed sessions use elapsed time. Keep the screen open for optional spoken transitions with sounds enabled. Distance sessions need your own route or watch. There is no GPS, Apple Health or background coaching. Partial sessions and ordinary journal entries do not earn key session credit. Recovery and short quests earn daily XP. Rest if uncertain.

After day seven open Road to Boston and review the week. Three diamond sessions and a positive readiness check are required to advance. Missed sessions or an absence of a week past review hold progression for a repeat. No automatic pace changes. For a long interruption step back under training settings. Review long runs, hydration, fueling and race readiness with a qualified coach. Boston 2028 is a separate goal.

## Other paths

- Health includes manual weight and lab logs. Use identical test names and units for comparisons. Review lab results with a clinician.
- Wealth includes a 28-card AZ-140 starter deck with review intervals, practice tests and ten career tasks. It is not full exam coverage. After entering balances, add real APRs and minimums for payoff estimates. The calculation uses fixed monthly APR/12 interest and a constant payment budget. Reconcile balances with statements. Payday cues use the configured schedule.
- Faith uses 52 weekly topics, each with seven exercises, then a final discernment day. Study days advance when completed. Scripture and Catechism links need internet. Sunday Mass and parish service logs are self-reported.
- Progress has character attributes, weekly challenges, badges, monthly check-ins and the journal. Settings includes backup, sounds and a downloadable calendar reminder. No push service is installed.

## Privacy and development

Data stays in local storage under the existing ascend.v1 key for continuity. All scripts on the same origin can access it. Use a trusted dedicated origin and avoid identifying health, financial or client information. Backups are unencrypted. Export regularly. There is no cloud sync. Moving to a new origin, another browser or another device may require a manual restore.

Use python3 -m http.server 8000 from the full release for localhost testing. Increment the cache suffix in sw.js with each release.

## References

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Apple installation](https://support.apple.com/guide/iphone/iphea86e5236/ios) · [NHS beginner running](https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/) · [Marathon training context](https://www.halhigdon.com/training-programs/marathon-training/novice-1-marathon/) · [CFPB debt reduction](https://files.consumerfinance.gov/f/documents/cfpb_ymyg-toolkit_reducing-debt-worksheet.pdf) · [AZ-140 objectives](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-140) · [Catechism](https://www.vatican.va/archive/ENG0015/_INDEX.HTM)
