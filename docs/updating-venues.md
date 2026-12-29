# Updating venue details
1. Open `admin.html` on the live site.
2. Choose a venue or package and edit it. Leave a price blank if you don't know it. Never enter 0 for unknown.
3. Set the status. "Venue confirmed" and "Checked on official source" need a verified date.
4. Fix anything listed under "Check and publish", then download `venues.json`.
5. Upload it to the `data` folder on GitHub (branch `app`) and commit.
6. Check that the "Checks" run is green under the Actions tab. If it fails, restore the previous version from the file's history.

GitHub's file history is the audit trail. Keep original brochures somewhere private, not here.

Not editable in the admin page yet (edit the JSON by hand): activities, photos, adult-entry rules, socks and discounts.

Only add venue photos you have permission to use: put them in `photos/` and list them as `{"src":"photos/name.jpg","alt":"..."}`.
