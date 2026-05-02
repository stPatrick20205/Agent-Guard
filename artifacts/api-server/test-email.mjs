import nodemailer from "nodemailer";

const user = process.env.GMAIL_USER;
const pass = process.env.GMAIL_APP_PASSWORD;

if (!user || !pass) {
  console.error("Missing GMAIL_USER or GMAIL_APP_PASSWORD");
  process.exit(1);
}

console.log(`[test] Sending test email as ${user} -> ${user}`);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: { user, pass: pass.replace(/\s+/g, "") },
});

try {
  await transporter.verify();
  console.log("[test] SMTP credentials verified OK");
} catch (err) {
  console.error("[test] SMTP verify FAILED:", err.message);
  process.exit(2);
}

try {
  const info = await transporter.sendMail({
    from: `AgentGuard Alerts <${user}>`,
    to: user,
    subject: "[AgentGuard] Test alert — Gmail SMTP wired up ✅",
    text: "This is an end-to-end test from the AgentGuard server confirming Gmail SMTP delivery works.\n\nIf you received this, the firewall will now email you whenever it blocks or flags an action (with email alerts enabled in Settings).",
    html: "<div style=\"font-family:sans-serif;padding:20px;\"><h2>AgentGuard Gmail SMTP test ✅</h2><p>This is an end-to-end test from the AgentGuard server confirming Gmail SMTP delivery works.</p><p>If you received this, the firewall will now email you whenever it blocks or flags an action (with email alerts enabled in Settings).</p></div>",
  });
  console.log(`[test] Sent ✅ messageId=${info.messageId} accepted=${JSON.stringify(info.accepted)} rejected=${JSON.stringify(info.rejected)}`);
} catch (err) {
  console.error("[test] sendMail FAILED:", err.message);
  process.exit(3);
}
