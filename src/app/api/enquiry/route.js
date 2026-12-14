import { submitEnquiry } from "@/lib/firestore";
import { sendEmail, notifyTo, isEmail, rows, layout, esc, p, button } from "@/lib/email";

// Contact form: save the enquiry, then alert the team and thank the sender.
export async function POST(req) {
  const body = await req.json().catch(() => null);
  const data = {
    fullName: String(body?.fullName ?? "").trim(),
    email: String(body?.email ?? "").trim(),
    phone: String(body?.phone ?? "").trim(),
    subject: String(body?.subject ?? "").trim(),
    message: String(body?.message ?? "").trim(),
  };
  if (!data.fullName || !isEmail(data.email) || !data.message) {
    return Response.json({ error: "Please fill in your name, a valid email and a message." }, { status: 400 });
  }

  try {
    await submitEnquiry(data); // Firestore rules enforce the field limits
  } catch (e) {
    console.error("Enquiry save failed", e);
    return Response.json({ error: "Could not send your enquiry." }, { status: 500 });
  }

  await Promise.all([
    sendEmail({
      to: notifyTo(),
      replyTo: data.email,
      subject: `New enquiry: ${data.subject || data.fullName}`,
      html: layout({
        eyebrow: "Website enquiry",
        title: `New enquiry from ${data.fullName}`,
        preheader: data.message.slice(0, 120),
        body: p("Reply to this email to answer them directly.") + rows([
          ["Name", data.fullName], ["Email", data.email], ["Phone", data.phone],
          ["Subject", data.subject], ["Message", data.message],
        ]),
      }),
    }),
    sendEmail({
      to: data.email,
      subject: "We received your enquiry | Decograph Interiors",
      html: layout({
        eyebrow: "Decograph Interiors",
        title: "Thank you for reaching out",
        preheader: "We have received your enquiry and will be in touch shortly.",
        body:
          p(`Dear ${esc(data.fullName)},`) +
          p("Thank you for contacting Decograph Interiors. We have received your enquiry, and a member of our team will get back to you shortly.") +
          p("For a copy of your records, here is what you sent us:") +
          rows([["Subject", data.subject], ["Message", data.message]]) +
          button("Explore our work", "https://www.decographinteriors.com/works"),
      }),
    }),
  ]);

  return Response.json({ ok: true });
}
