import { createFileRoute, Link } from "@tanstack/react-router";
import { GRANT_AGE_TEXT, GRANT_AMOUNT_TEXT } from "@/lib/grant-terms";
import { ArrowRight, ClipboardCheck, Info, ShieldAlert } from "lucide-react";
import { InfoBanner, PageCta, PageIntro, SectionHeading } from "../components/site-content";

export const Route = createFileRoute("/eligibility")({
  head: () => ({ meta: [
    { title: "Eligibility Guide | Senior Taxpayers Grant" },
    { name: "description", content: "A practical checklist of the eligibility details to verify in the current Senior Taxpayers Grant program notice." },
    { property: "og:title", content: "Eligibility Guide | Senior Taxpayers Grant" },
    { property: "og:description", content: "Check the current program rules before applying or sharing personal information." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: EligibilityPage,
});

const questions = [
  { title: "Who is eligible to apply?", body: `Applicants must be ${GRANT_AGE_TEXT}. Grants are between ${GRANT_AMOUNT_TEXT}. Confirm any other requirements in the current official program notice.` },
  { title: "What documents are actually required?", body: "Nothing is needed to apply beyond the online form. If you are approved, we ask for your bank details and a copy of your ID, once, on your signed-in application page. Nobody should ask for them any other way." },
  { title: "When is the application period?", body: "Look for the opening and closing dates in a current, dated program announcement. A message that pressures you to act immediately should be verified before you respond." },
  { title: "How are decisions and awards handled?", body: "Review the stated review process, expected notification method, and award terms. Do not treat an informal message or verbal promise as confirmation of an award." },
];

function EligibilityPage() {
  return <main className="inner-page">
    <PageIntro eyebrow="Eligibility guide" title="Check the details that matter." description="The grant is open to people aged 30 to 84. Use this checklist to understand the rest of the terms and what to check before you share anything." />
    <div className="site-width page-body">
      <InfoBanner title="The confirmed terms">The Senior Taxpayers Grant is for applicants {GRANT_AGE_TEXT}. Awards range from {GRANT_AMOUNT_TEXT}. Confirm any other requirement, such as dates, in the current official guidance.</InfoBanner>
      <section className="eligibility-layout">
        <div className="eligibility-main">
          <SectionHeading eyebrow="Before you start an application" title="Can you find a clear answer to each of these?">If any answer is missing or unclear, pause and verify it before you submit information.</SectionHeading>
          <div className="eligibility-questions">{questions.map((item, index) => <article className="eligibility-question" key={item.title}><span className="eligibility-step">0{index + 1}</span><div><h3>{item.title}</h3><p>{item.body}</p></div><ClipboardCheck size={19} aria-hidden="true" /></article>)}</div>
        </div>
        <aside className="eligibility-aside"><div className="aside-icon"><Info size={22} aria-hidden="true" /></div><h3>Take your time</h3><p>A legitimate decision does not need to be rushed. Ask a trusted person to read the program notice with you if that would help.</p><div className="aside-rule" /><Link to="/questions" className="inline-link">Read common questions <ArrowRight size={15} aria-hidden="true" /></Link></aside>
      </section>
      <section className="caution-strip"><ShieldAlert size={21} aria-hidden="true" /><div><strong>Be careful with unexpected eligibility claims.</strong><p>A caller, text, or social post cannot establish eligibility on its own. Verify any claim through a program channel you confirm independently.</p></div></section>
      <PageCta title="Ready to understand the next step?" to="/apply" label="Read how to apply">The application guide explains what the application asks for and how to approach it safely.</PageCta>
    </div>
  </main>;
}