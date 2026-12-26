import { COMPANY } from "@/lib/site";

/** Registered company details from lib/site.ts (single source). */
export default function CompanyDetails({ className = "", linkClassName = "" }: { className?: string; linkClassName?: string }) {
  return (
    <dl className={className}>
      <div>
        <dt className="inline font-semibold">Registered name: </dt>
        <dd className="inline">{COMPANY.registeredName}</dd>
      </div>
      <div>
        <dt className="inline font-semibold">Company number: </dt>
        <dd className="inline">{COMPANY.companyNumber}</dd>
      </div>
      <div>
        <dt className="inline font-semibold">Registered in: </dt>
        <dd className="inline">{COMPANY.registeredIn}</dd>
      </div>
      <div>
        <dt className="inline font-semibold">Registered office: </dt>
        <dd className="inline">{COMPANY.registeredOffice}</dd>
      </div>
      <div>
        <dt className="inline font-semibold">Email: </dt>
        <dd className="inline">
          <a href={`mailto:${COMPANY.email}`} className={linkClassName}>
            {COMPANY.email}
          </a>
        </dd>
      </div>
    </dl>
  );
}
