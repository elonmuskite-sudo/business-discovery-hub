import { createFileRoute, Link } from "@tanstack/react-router";
import { GRANT_AGE_TEXT, GRANT_AMOUNT_TEXT } from "@/lib/grant-terms";
import { ArrowRight, Check, FileCheck2, LockKeyhole, SearchCheck } from "lucide-react";
import { InfoBanner, PageCta, PageIntro, SectionHeading } from "../components/site-content";

export const Route = createFileRoute("/apply")({
  head: () => ({ meta: [
    { title: "How to Apply | Senior Taxpayers Grant" },
    { name: "description", content: "Learn how to prepare for the Senior Taxpayers Grant using current official guidance and a verified application channel." },
    { property: "og:title", content: "How to Apply | Senior Taxpayers Grant" },
    { property: "og:description", content: "A careful, step-by-step guide to approaching the grant application process." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ApplyPage,
});

const steps = [
  { icon: SearchCheck, number: "01", title: "Find the current program notice", body: "Use a source you can verify and confirm the notice applies to the current application period. Check that the organization name and contact details match independently confirmed information." },
  { icon: FileCheck2, number: "02", title: "Read every requirement", body: "Review eligibility, dates, required documents, review steps, award terms, and how you will be contacted. Keep a copy of the instructions for your records." },
  { icon: LockKeyhole, number: "03", title: "Submit through the stated channel", body: "Only send the information the official instructions request, using the application method named in that notice. Do not reply to unexpected messages with sensitive documents." },
];

function ApplyPage() {
  return <main className="inner-page">
    <PageIntro eyebrow="Application guide" title="A careful application starts with clear instructions." description="Read the current program notice first, then apply here when you are ready. The application asks only for basic details and a postal address. Bank details and a copy of your ID come later, only if you are approved." />
    <div className="site-width page-body">
      <InfoBanner title="What the application asks for">You apply by signing in on this website. The form asks for your name, contact details, age range, postal address and a short note about your situation. Applicants must be {GRANT_AGE_TEXT}. If your application is approved, we then ask for your bank details and a copy of your ID, once, on the same signed-in page. We never ask for passwords, one-time codes or any payment.</InfoBanner>
      <section className="apply-steps-section">
        <SectionHeading eyebrow="Three careful steps" title="Know what happens before you share anything.">You should be able to understand the process and keep a copy of what you submit.</SectionHeading>
        <div className="apply-steps">{steps.map((step) => <article className="apply-step" key={step.number}><div className="apply-step-top"><span className="apply-step-number">{step.number}</span><span className="apply-step-icon"><step.icon size={22} aria-hidden="true" /></span></div><h3>{step.title}</h3><p>{step.body}</p><div className="apply-step-bottom"><Check size={15} aria-hidden="true" /><span>Take your time</span></div></article>)}</div>
      </section>
      <section className="notice-card"><div className="notice-card-icon"><LockKeyhole size={23} aria-hidden="true" /></div><div><p className="eyebrow">Keep control of your information</p><h2>Never share a password or a one-time security code.</h2><p>Bank details and ID are requested only after approval, and only on the signed-in Your application page of this website, never by phone, email, text or social media. If you feel pressured, stop and verify independently.</p><Link to="/safety" className="inline-link">See more safety guidance <ArrowRight size={16} aria-hidden="true" /></Link></div></section>
      <section className="application-ready"><div className="ready-icon"><Check size={23} aria-hidden="true" /></div><div><h2>Before you press submit</h2><p>Confirm that you understand the requirements, know how your information will be used, and are using the application channel named in the current official notice.</p></div></section>
      <PageCta title="Ready to apply?" to="/application" label="Go to your application">Sign in to fill in the form. You can return later to review or update it.</PageCta>
    </div>
  </main>;
}