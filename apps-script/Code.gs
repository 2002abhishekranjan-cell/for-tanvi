const SCRIPT_PROPERTIES = PropertiesService.getScriptProperties();

function setup() {
  const adminPin = SCRIPT_PROPERTIES.getProperty("ADMIN_PIN") || "";
  if (adminPin.length < 8) {
    throw new Error("Set an ADMIN_PIN of at least 8 characters in Script Properties first.");
  }

  let spreadsheetId = SCRIPT_PROPERTIES.getProperty("SPREADSHEET_ID");
  if (!spreadsheetId) {
    const spreadsheet = SpreadsheetApp.create("For Tanvi - Private Replies");
    const sheet = spreadsheet.getSheets()[0];
    sheet.setName("Replies");
    sheet.appendRow(["Submitted at", "Answer", "Message"]);
    spreadsheetId = spreadsheet.getId();
    SCRIPT_PROPERTIES.setProperty("SPREADSHEET_ID", spreadsheetId);
  }

  return "Private replies sheet is ready.";
}

function doGet(event) {
  const params = event && event.parameter ? event.parameter : {};
  if (params.action === "submit") {
    return saveReply_(params);
  }
  if (params.action === "admin") {
    return showReplies_(params.pin || "");
  }
  return page_("Private inbox endpoint", "<p>The response endpoint is ready.</p>");
}

function doPost(event) {
  const params = event && event.parameter ? event.parameter : {};
  if (params.action === "submit") {
    return saveReply_(params);
  }
  if (params.action === "admin") {
    return showReplies_(params.pin || "");
  }
  return page_("Request not recognized", "<p>Please return to the surprise page.</p>");
}

function saveReply_(params) {
  const answer = String(params.answer || "").trim().slice(0, 100);
  const message = String(params.thoughts || "").trim().slice(0, 2000);
  if (!answer) {
    return page_("No answer received", "<p>Please return to the surprise page and try again.</p>");
  }

  const spreadsheetId = SCRIPT_PROPERTIES.getProperty("SPREADSHEET_ID");
  if (!spreadsheetId) {
    return page_("Inbox setup incomplete", "<p>The owner must run setup() before responses can be saved.</p>");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName("Replies");
    sheet.appendRow([new Date(), safeCell_(answer), safeCell_(message)]);
  } finally {
    lock.releaseLock();
  }

  return page_("Response saved", "<p>Your answer was saved. You can close this tab.</p>");
}

function showReplies_(pin) {
  const configuredPin = SCRIPT_PROPERTIES.getProperty("ADMIN_PIN") || "";
  if (!configuredPin || pin !== configuredPin) {
    return page_("Inbox locked", "<p>Incorrect PIN. Close this tab and try again.</p>");
  }

  const spreadsheetId = SCRIPT_PROPERTIES.getProperty("SPREADSHEET_ID");
  if (!spreadsheetId) {
    return page_("Inbox setup incomplete", "<p>The owner must run setup() first.</p>");
  }

  const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName("Replies");
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return page_("Private replies", "<p>No replies yet.</p>");
  }

  const firstRow = Math.max(2, lastRow - 99);
  const records = sheet.getRange(firstRow, 1, lastRow - firstRow + 1, 3)
    .getDisplayValues()
    .reverse();
  const cards = records.map(([submittedAt, answer, message]) => `
    <article>
      <p class="time">${escapeHtml_(submittedAt)}</p>
      <h2>${escapeHtml_(answer)}</h2>
      <p>${escapeHtml_(message || "(No message)")}</p>
    </article>
  `).join("");

  return page_("Private replies", `<p>Showing newest first (up to 100 replies).</p>${cards}`);
}

function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function escapeHtml_(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function page_(title, body) {
  const html = `<!doctype html>
    <html><head><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml_(title)}</title>
    <style>
      body{margin:0;padding:20px;background:#fff7f8;color:#302728;font:16px Arial,sans-serif}
      main{max-width:640px;margin:20px auto;padding:24px;background:white;border:1px solid #ffd1dc;border-radius:20px}
      h1{color:#be123c;font-size:24px}h2{font-size:18px;color:#7f1236}
      article{padding:14px 0;border-top:1px solid #f3d9df;overflow-wrap:anywhere}
      .time{font-size:12px;color:#8b6b70}
    </style></head><body><main><h1>${escapeHtml_(title)}</h1>${body}</main></body></html>`;
  return HtmlService.createHtmlOutput(html).setTitle(title);
}
