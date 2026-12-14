import { submitSubscriptionForm } from "@/lib/firestore";
import { sendEmail, notifyTo, isEmail, rows, layout, esc, p, button } from "@/lib/email";

const clean = (v) => String(v ?? "").trim();

// Newsletter form: save the subscriber, then alert the team and welcome them.
export async function POST(req) {
  const body = await req.json().catch(() => null);
  const data = {
    fullName: clean(body?.fullName),
    jobTitle: clean(body?.jobTitle),
    company: clean(body?.company),
    // The form's dropdowns send their placeholder when nothing was picked
    industry: clean(body?.industry) === "Industry" ? "" : clean(body?.industry),
    country: clean(body?.country) === "Country" ? "" : clean(body?.country),
    email: clean(body?.email),
  };
  if (!data.fullName || !isEmail(data.email)) {
    return Response.json({ error: "Please fill in your name and a valid email." }, { status: 400 });
  }

  try {
    await submitSubscriptionForm(data);
  } catch (e) {
    if (e.message === "Email already subscribed") {
      return Response.json({ error: e.message }, { status: 409 });
    }
    console.error("Subscribe save failed", e);
    return Response.json({ error: "Could not subscribe." }, { status: 500 });
  }

  await Promise.all([
    sendEmail({
      to: notifyTo(),
      replyTo: data.email,
      subject: `New newsletter subscriber: ${data.fullName}`,
      html: layout({
        eyebrow: "Newsletter",
        title: `${data.fullName} subscribed`,
        preheader: `${data.email} joined the newsletter.`,
        body: rows([
          ["Name", data.fullName], ["Email", data.email], ["Job title", data.jobTitle],
          ["Company", data.company], ["Industry", data.industry], ["Country", data.country],
        ]),
      }),
    }),
    sendEmail({
      to: data.email,
      subject: "Welcome to Decograph Interiors",
      html: layout({
        eyebrow: "Newsletter",
        title: "Thanks for subscribing",
        preheader: "You'll hear from us about our latest projects and design insights.",
        body:
          p(`Dear ${esc(data.fullName)},`) +
          p("Thank you for subscribing to the Decograph Interiors newsletter. You'll be the first to see our latest projects, from residential interiors to commercial fit-outs, along with design insights from our studio.") +
          button("Explore our work", "https://www.decographinteriors.com/works"),
      }),
    }),
  ]);

  return Response.json({ ok: true });
}
