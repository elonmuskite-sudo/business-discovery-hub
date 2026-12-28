import { useState, type FormEvent } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SignInButton, SignUpButton } from "@lovable.dev/lovable-auth-js";
import { CircleCheck, LockKeyhole } from "lucide-react";

import { InfoBanner, PageIntro } from "../components/site-content";
import { lovable } from "@/integrations/lovable-client";
import { getMyApplication, saveMyApplication } from "@/lib/application.functions";
import { AGE_RANGES, applicationSchema, type ApplicationInput, type SavedApplication } from "@/lib/application-schema";

export const Route = createFileRoute("/application")({
  validateSearch: (s: Record<string, unknown>): { error?: string; error_description?: string } => {
    const error = s["error"];
    const description = s["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof description === "string" ? { error_description: description } : {}),
    };
  },
  head: () => ({ meta: [
    { title: "Your Application | Senior Taxpayers Grant" },
    { name: "description", content: "Sign in to fill in, save and review your Senior Taxpayers Grant application." },
    { property: "og:title", content: "Your Application | Senior Taxpayers Grant" },
    { property: "og:description", content: "Sign in to fill in, save and review your grant application." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ApplicationPage,
});

function ApplicationPage() {
  const { data: session, isPending } = lovable.auth.useSession();
  const search = Route.useSearch();

  return <main className="inner-page">
    <PageIntro eyebrow="Your application" title="Apply in your own time." description="Sign in to fill in your application. You can come back later to review or update what you sent." />
    <div className="site-width page-body">
      <InfoBanner title="What we ask for — and what we never ask for">The application asks for your name, contact details, age range, postal address and a short note about your situation. We never ask for a taxpayer ID, bank details, passwords, one-time codes, identity documents or any payment.</InfoBanner>
      {search.error ? <div className="form-alert" role="alert"><strong>Sign-in did not complete.</strong> {search.error_description ?? "Please try again."}</div> : null}
      {isPending ? <p className="form-status">Checking whether you are signed in…</p> : session ? <SignedInApplication email={session.user.email ?? ""} name={session.user.name ?? ""} /> : <SignedOutPanel />}
    </div>
  </main>;
}

function SignedOutPanel() {
  const router = useRouter();
  const refresh = () => { void router.invalidate(); };
  return <section className="signin-panel">
    <div className="notice-card-icon"><LockKeyhole size={23} aria-hidden="true" /></div>
    <div>
      <h2>Sign in to start or continue</h2>
      <p>Your application is saved to your account, so only you can see it.</p>
      <div className="signin-actions">
        <SignInButton client={lovable.auth} callbackURL="/application" errorCallbackURL="/application" locale="en" onSignedIn={refresh} render={(props, { error }) => <>
          <button type="button" {...props} className="button button-primary">Sign in</button>
          {error ? <p className="field-error" role="alert">{error.message}</p> : null}
        </>} />
        <SignUpButton client={lovable.auth} callbackURL="/application" errorCallbackURL="/application" locale="en" onSignedIn={refresh} render={(props, { error }) => <>
          <button type="button" {...props} className="button button-outline">Create account</button>
          {error ? <p className="field-error" role="alert">{error.message}</p> : null}
        </>} />
      </div>
    </div>
  </section>;
}

const EMPTY: ApplicationInput = { fullName: "", email: "", phone: "", ageRange: AGE_RANGES[0], country: "", addressLine1: "", addressLine2: "", city: "", region: "", postalCode: "", situation: "" };

function SignedInApplication({ email, name }: { email: string; name: string }) {
  const load = useServerFn(getMyApplication);
  const query = useQuery({ queryKey: ["my-application"], queryFn: () => load() });

  if (query.isPending) return <p className="form-status">Loading your application…</p>;
  if (query.isError) return <div className="form-alert" role="alert">{query.error instanceof Error ? query.error.message : "We could not load your application."} <button type="button" className="inline-link" onClick={() => { void query.refetch(); }}>Try again</button></div>;
  return <ApplicationForm saved={query.data} initial={query.data ?? { ...EMPTY, email, fullName: name }} />;
}

type FieldErrors = Partial<Record<keyof ApplicationInput, string>>;

function ApplicationForm({ saved, initial }: { saved: SavedApplication | null; initial: ApplicationInput }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveMyApplication);
  const [values, setValues] = useState<ApplicationInput>({
    fullName: initial.fullName, email: initial.email, phone: initial.phone, ageRange: initial.ageRange, country: initial.country,
    addressLine1: initial.addressLine1, addressLine2: initial.addressLine2, city: initial.city, region: initial.region,
    postalCode: initial.postalCode, situation: initial.situation,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [justSaved, setJustSaved] = useState(false);
  const mutation = useMutation({
    mutationFn: (data: ApplicationInput) => save({ data }),
    onSuccess: async () => { setJustSaved(true); await queryClient.invalidateQueries({ queryKey: ["my-application"] }); },
  });

  const set = (key: keyof ApplicationInput) => (event: { target: { value: string } }) => {
    setJustSaved(false);
    setValues((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = applicationSchema.safeParse(values);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !(key in next)) next[key as keyof ApplicationInput] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  const field = (key: keyof ApplicationInput, label: string, props: { type?: string; autoComplete?: string; optional?: boolean } = {}) => (
    <div className="form-field">
      <label htmlFor={`app-${key}`}>{label}{props.optional ? <span className="optional"> (optional)</span> : null}</label>
      <input id={`app-${key}`} type={props.type ?? "text"} autoComplete={props.autoComplete} value={values[key]} onChange={set(key)} aria-invalid={errors[key] ? true : undefined} />
      {errors[key] ? <p className="field-error">{errors[key]}</p> : null}
    </div>
  );

  return <form className="application-form" onSubmit={onSubmit} noValidate>
    {saved ? <div className="form-saved-note"><CircleCheck size={19} aria-hidden="true" /><span>We have your application, last updated {new Date(saved.updatedAt).toLocaleDateString("en", { dateStyle: "long" })}. You can change it below.</span></div> : null}
    <fieldset>
      <legend>About you</legend>
      <div className="form-grid">
        {field("fullName", "Full name", { autoComplete: "name" })}
        <div className="form-field">
          <label htmlFor="app-ageRange">Age range</label>
          <select id="app-ageRange" value={values.ageRange} onChange={set("ageRange")}>{AGE_RANGES.map((range) => <option key={range} value={range}>{range}</option>)}</select>
          {errors.ageRange ? <p className="field-error">{errors.ageRange}</p> : null}
        </div>
        {field("email", "Email", { type: "email", autoComplete: "email" })}
        {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
      </div>
    </fieldset>
    <fieldset>
      <legend>Postal address</legend>
      <div className="form-grid">
        {field("addressLine1", "Address line 1", { autoComplete: "address-line1" })}
        {field("addressLine2", "Address line 2", { autoComplete: "address-line2", optional: true })}
        {field("city", "Town or city", { autoComplete: "address-level2" })}
        {field("region", "State or region", { autoComplete: "address-level1", optional: true })}
        {field("postalCode", "Postal code", { autoComplete: "postal-code" })}
        {field("country", "Country", { autoComplete: "country-name" })}
      </div>
    </fieldset>
    <fieldset>
      <legend>Your situation</legend>
      <div className="form-field">
        <label htmlFor="app-situation">Tell us briefly why you are applying</label>
        <textarea id="app-situation" rows={6} maxLength={1500} value={values.situation} onChange={set("situation")} aria-invalid={errors.situation ? true : undefined} />
        <p className="field-hint">Please do not include bank details, ID numbers or passwords here.</p>
        {errors.situation ? <p className="field-error">{errors.situation}</p> : null}
      </div>
    </fieldset>
    {mutation.isError ? <div className="form-alert" role="alert">{mutation.error instanceof Error ? mutation.error.message : "We could not save your application."}</div> : null}
    {justSaved ? <div className="form-saved-note" role="status"><CircleCheck size={19} aria-hidden="true" /><span>Your application has been saved.</span></div> : null}
    <button type="submit" className="button button-primary" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : saved ? "Update application" : "Submit application"}</button>
  </form>;
}
