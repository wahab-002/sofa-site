import Link from "next/link";
import PolicyLayout, { policyMetadata } from "@/components/PolicyLayout";
import { COMPANY, whatsappLink } from "@/lib/site";

// DRAFT — pending solicitor review. Keep the [TODO: amount] placeholder visible until the
// collection charge is confirmed.
export const metadata = policyMetadata(
  "Returns & Cancellations",
  "Cancel within 14 days of receiving your sofa. Your rights under the Consumer Rights Act 2015. Contact us on WhatsApp or email.",
);

export default function ReturnsPage() {
  return (
    <PolicyLayout
      eyebrow="Help"
      title="Returns & cancellations"
      intro="Changed your mind, or something not right? Here is how cancellations and returns work."
      sections={[
        {
          heading: "Changed your mind?",
          body: (
            <>
              <p>
                You can cancel your order at any time up to 14 days after the day you receive it. Tell us by{" "}
                <a
                  href={whatsappLink("Hi, I'd like to cancel my order.")}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="font-medium text-forest hover:underline"
                >
                  WhatsApp
                </a>{" "}
                or{" "}
                <a href={`mailto:${COMPANY.email}`} className="font-medium text-forest hover:underline">
                  email
                </a>
                . You then have 14 days to return the sofa or make it available for collection. The collection charge
                is [TODO: amount]. We refund you within 14 days of receiving the sofa back, or proof that you have sent
                it. We may reduce the refund if the sofa has been used or handled more than needed to check it.
              </p>
            </>
          ),
        },
        {
          heading: "Faulty, damaged or not as described?",
          body: (
            <>
              <p>
                Contact us as soon as you can with photos. You have legal rights under the Consumer Rights Act 2015,
                including a right to reject faulty goods within 30 days. Nothing on this page limits your statutory
                rights.
              </p>
              <p className="mt-3">
                See also our <Link href="/terms" className="font-medium text-forest hover:underline">terms</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
