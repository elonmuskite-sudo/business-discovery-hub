import { createFileRoute, Link } from "@tanstack/react-router";
import { GRANT_AGE_TEXT, GRANT_AMOUNT_TEXT } from "@/lib/grant-terms";
import { ArrowRight, ChevronDown, CircleHelp } from "lucide-react";
import { PageCta, PageIntro } from "../components/site-content";

export const Route = createFileRoute("/questions")({
  head: () => ({ meta: [
    { title: "Frequently Asked Questions | Senior Taxpayers Grant" },
    { name: "description", content: "Answers to common questions about the independent Senior Taxpayers Grant, eligibility, applications, and online safety." },
    { property: "og:title", content: "Frequently Asked Questions | Senior Taxpayers Grant" },
    { property: "og:description", content: "Clear answers about the program, current requirements, and protecting your information." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: QuestionsPage,
});

const faqs = [
  { question: "Is the Senior Taxpayers Grant a government program?", answer: "No. It is distributed by an independent non-governmental organization. It is not a tax refund, pension, government benefit, or tax authority service." },
  { question: "How much is the grant?", answer: `Awards range from ${GRANT_AMOUNT_TEXT}. The amount for each approved applicant is confirmed in writing in their signed-in application page, not by message or phone.` },
  { question: "Who is eligible?", answer: `Applicants must be ${GRANT_AGE_TEXT}. Confirm any other requirements in the current official guidance.` },
  { question: "Can I apply on this website?", answer: "Yes. Sign in and fill in the application form. It asks for your name, contact details, age range, postal address and a short note about your situation. The form itself never asks for bank details or ID. Only if your application is approved, we ask for your bank details and a copy of your ID, once, on your signed-in application page. We never ask for passwords, one-time codes or any payment." },
  { question: "Is there an application fee?", answer: "No. Applying and receiving a grant are free. We never ask for a fee, gift cards, cryptocurrency, passwords or one-time security codes. If anyone asks you to pay to release a grant, it is not us." },
  { question: "When will I be asked for bank details or ID?", answer: "Only after your application is approved, and only on the signed-in Your application page of this website. We never ask by phone, email, text message or social media. If someone does, do not reply and see the safety guide." },
  { question: "What should I do if someone contacts me unexpectedly?", answer: "Do not reply with personal documents or security details. Pause, avoid using links or phone numbers in the message, and verify the organization and program through a source you find independently." },
  { question: "Where can I get tax or government-benefit advice?", answer: "This program is separate from government services. For tax filings, refunds, pensions, or public benefits, contact the relevant official government agency directly." },
];

function QuestionsPage() {
  return <main className="inner-page">
    <PageIntro eyebrow="Frequently asked questions" title="Good questions deserve clear answers." description="Here are straightforward answers about the grant, the application process, and what to check before you respond to a message." />
    <div className="site-width page-body questions-layout">
      <div className="faq-list">{faqs.map((faq, index) => <details className="faq-item" key={faq.question} open={index === 0}><summary><span>{faq.question}</span><span className="faq-chevron"><ChevronDown size={18} aria-hidden="true" /></span></summary><div className="faq-answer"><p>{faq.answer}</p></div></details>)}</div>
      <aside className="faq-aside"><div className="aside-icon"><CircleHelp size={22} aria-hidden="true" /></div><p className="eyebrow">Still unsure?</p><h2>Take a moment to verify.</h2><p>Eligibility, award amounts, dates, and documents should all come from current, official program instructions.</p><Link to="/eligibility" className="inline-link">Eligibility checklist <ArrowRight size={15} aria-hidden="true" /></Link><div className="faq-aside-rule"/><Link to="/safety" className="text-action">Open the safety guide <span aria-hidden="true">↗</span></Link></aside>
      <PageCta title="Keep your information safe." to="/safety" label="Read the safety guide">Know what to verify before sharing personal or financial details.</PageCta>
    </div>
  </main>;
}