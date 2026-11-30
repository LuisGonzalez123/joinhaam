import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description:
    "Terms that govern your use of the haam mobile app and this website.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="legal-article">
      <h1>Terms of Use</h1>
      <p className="meta">Effective November 13, 2026</p>
      <p>
        These terms govern your use of the haam mobile app and this website. By
        creating an account or continuing to use haam, you agree to them and to
        the <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>The service</h2>
      <p>
        haam helps you follow legislation and record where you stand. It is
        general information, not legal, financial, or civic advice, and it is
        not an official government service. Bill text, votes, and other public
        data can be incomplete or delayed.
      </p>

      <h2>Your account</h2>
      <p>
        You need an account to use the app. Keep your password private and use
        an email you control. You are responsible for activity on your account.
        We may suspend an account that breaks these terms or harms the service.
      </p>

      <h2>Your content</h2>
      <p>
        Votes, feedback, and anything else you submit stay yours. You give haam
        permission to store and display that content so the app can work,
        including showing votes in the product. Do not submit anything you do
        not have the right to share.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>
          Do not break the law, harass others, or attempt to access accounts or
          systems that are not yours.
        </li>
        <li>
          Do not scrape, overload, or interfere with the app or its API.
        </li>
        <li>Do not misrepresent who you are.</li>
      </ul>

      <h2>Availability</h2>
      <p>
        We may change, pause, or stop parts of haam. The app is provided “as
        is,” without a promise that it will always be available or error-free.
      </p>

      <h2>Liability</h2>
      <p>
        To the fullest extent the law allows, haam is not liable for indirect or
        consequential damages, or for decisions you make based on information in
        the app.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms by posting a new version on this page.
        Continuing to use haam after that update means you accept the new terms.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms:{" "}
        <a href={`mailto:${siteConfig.contactEmail}`}>
          {siteConfig.contactEmail}
        </a>
      </p>
    </article>
  );
}
