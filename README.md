# For Tanvi

A romantic, mobile-friendly surprise page with a five-tap rose shortcut to a
PIN-protected private replies inbox.

## Connect the private inbox

1. Open [script.new](https://script.new), create a project, and paste in
   `apps-script/Code.gs`.
2. In **Project Settings → Script properties**, add `ADMIN_PIN` with a private
   value at least 8 characters long. Do not share or put this PIN in the page.
3. Run `setup()` once from the Apps Script editor and approve the requested
   Google Sheets access. This creates a private spreadsheet in your Drive.
4. Choose **Deploy → New deployment → Web app**, set **Execute as** to yourself
   and access to **Anyone**, then deploy.
5. Send the resulting Web app URL (not the PIN) so it can be added to
   `APPS_SCRIPT_URL` in `index.html`.

Until that URL is connected, replies are not stored. After setup, five taps on
the rose prompt for the PIN and open the newest replies in a separate tab.
