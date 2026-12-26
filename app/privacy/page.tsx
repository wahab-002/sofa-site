import PolicyLayout, { policyMetadata } from "@/components/PolicyLayout";
import { COMPANY } from "@/lib/site";

export const metadata = policyMetadata(
  "Privacy Policy",
  "How The Sofa Hub collects and uses your personal information, and how analytics cookies work, when you browse or order via WhatsApp.",
);

const mail = (
  <a href={`mailto:${COMPANY.email}`} className="font-medium text-forest hover:underline">
    {COMPANY.email}
  </a>
);

export default function PrivacyPage() {
  return (
    <PolicyLayout
      eyebrow="Legal"
      title="Privacy policy"
      intro="We keep things simple. We only collect what we need to answer your messages and deliver your order."
      sections={[
        {
          heading: "Who We Are",
          body: (
            <>
              <p>
                The Sofa Hub is a trading name of {COMPANY.registeredName} (company number {COMPANY.companyNumber},
                registered in {COMPANY.registeredIn}), registered office: {COMPANY.registeredOffice}. We are responsible
                for the personal data described on this page. You can contact us at {mail}.
              </p>
            </>
          ),
        },
        {
          heading: "Information We Collect",
          body: (
            <>
              <p>
                The Sofa Hub operates on an enquiry-to-delivery model primarily conducted through WhatsApp and our website. We only collect the minimal personal data necessary to quote, confirm, schedule, and complete the delivery of your sofa.
              </p>
              <p className="mt-3">
                This includes: your name, telephone/mobile number, delivery address (including postcode), order specifications (sofa model, layout, colour, and optional extras), and delivery access notes.
              </p>
            </>
          ),
        },
        {
          heading: "Cookies & Google Analytics (GA4)",
          body: (
            <>
              <p>
                When you first visit our website we show a cookie banner with two equal choices: <strong>Accept</strong>{" "}
                and <strong>Reject</strong>. No analytics scripts or analytics cookies are loaded unless you click
                Accept.
              </p>
              <p className="mt-3">
                If you accept, we use Google Analytics 4 (GA4), provided by Google, to understand how visitors use the
                site, for example which pages are viewed and when an &ldquo;Order on WhatsApp&rdquo; button is clicked
                (including the sofa, configuration and colour selected). GA4 sets cookies such as <code>_ga</code> and{" "}
                <code>_ga_*</code> and collects information such as pages visited, approximate location, device and
                browser type, and referring website. We do not use this information to identify you personally or for
                advertising.
              </p>
              <p className="mt-3">
                If you reject, GA4 is not loaded. We store your choice in your browser (local storage) so we don&apos;t
                ask again on every page. You can change your choice at any time using the &ldquo;Cookie settings&rdquo;
                link in the website footer.
              </p>
            </>
          ),
        },
        {
          heading: "How We Use Your Personal Data",
          body: (
            <>
              <p>
                We use your information exclusively to:
              </p>
              <ul className="mt-2 list-disc pl-5 space-y-1">
                <li>Respond to product enquiries and provide sizing recommendations.</li>
                <li>Process your sofa order and arrange your delivery.</li>
                <li>Communicate delivery updates and driver ETA calls on your delivery date.</li>
                <li>Handle after-sales questions, cancellations, returns and your statutory rights.</li>
                <li>If you accepted analytics cookies, measure and improve how our website works.</li>
              </ul>
              <p className="mt-3">
                We never sell, rent, or trade your personal information to third-party marketing brokers under any circumstances.
              </p>
            </>
          ),
        },
        {
          heading: "Third-Party Service Providers & Delivery Partners",
          body: (
            <>
              <p>
                Your contact details and delivery address are shared only with our delivery teams so they can deliver
                your order. Conversations conducted over WhatsApp are encrypted in transit and subject to Meta&apos;s
                privacy infrastructure. If you accept analytics cookies, website usage data is processed by Google as
                described above.
              </p>
            </>
          ),
        },
        {
          heading: "Your UK GDPR Rights & Contact",
          body: (
            <>
              <p>
                Under UK Data Protection legislation and the UK GDPR, you maintain full rights to access the personal data we hold about you, request corrections to inaccurate records, or request complete erasure of your data following delivery completion.
              </p>
              <p className="mt-3">
                To submit a data access or deletion request, send a message to our team on WhatsApp or email us at{" "}
                {mail}.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
