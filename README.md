# Ascend

A private, local-first daily quest game. No build step or accounts required.

## GitHub Pages

1. Unzip the release. Create a new GitHub repository called ascend. Upload the extracted files directly to the root of the main branch. Check that index.html is at the top level.
2. Keep your private starting file and exported backups out of GitHub. Pages content can be public.
3. Under Settings → Pages, select Deploy from a branch, main, /(root), then Save.
4. When the deployment finishes, open https://YOUR-USERNAME.github.io/ascend/ in Safari on iPhone.
5. Choose Share → Add to Home Screen. Enable Open as Web App if available and tap Add. Launch the icon online once before going offline.
6. Save the separate starting JSON to Files. Inside the installed app choose Paths → Wealth → Import private balances. Do this once. Importing again resets the account amounts.
7. In Settings add your name and turn on reward sounds if you like. To set a daily cue, download the calendar event and import it in a compatible calendar. If your iPhone only previews it, use a computer to import it into a synced calendar, or create a repeating Reminders item with the site URL. The app does not send push notifications.

## Play

Start with one quest. Any completion keeps a streak. Complete the three main quests before local midnight and open the chest for a collectible. Optional quests add XP. Earn a level every 200 XP. You keep levels after a missed day. A chest locks the three main completions. Use Short on time for a smaller day. The timer runs while the quest dialog stays open.

Paths lets you choose your current milestones, record workouts, meals, weight and lab values, track accounts, and journal technical or spiritual practice. Logs are separate from XP. Goals are manually selected. Progress contains the searchable-by-category journal and collection. The 16 AZ-140 questions are a starter review deck, not a full exam course. Missed answers return on the next review. Scripture links require internet.

## Data and updates

Local storage is device, app and origin specific. Safari and the installed app may have separate data. Export regularly in Settings and before reinstalling or moving devices. Restore replaces local data. Backups are unencrypted. Keep them in a private location. Other pages under the same web origin could access local storage. Use a dedicated trusted hosting origin if you host other untrusted apps. No bank, Apple Health or cloud sync. Payments subtract the amount logged. Set the statement balance to reconcile interest, fees and new charges. Lab values are journal entries only.

For development serve this folder with python3 -m http.server 8000 and visit http://localhost:8000/. Increment the cache suffix in sw.js for each release. Reopen online to update.

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Apple Home Screen guide](https://support.apple.com/guide/iphone/iphea86e5236/ios) · [AVD study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-140)
