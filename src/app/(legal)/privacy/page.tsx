import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How haam handles information when you use the haam mobile app and this website.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <article className="legal-article">
      <h1>Privacy Policy</h1>
      <p className="meta">Effective November 13, 2026</p>
      <p>
        This policy describes how haam (“we”, “us”) handles information when you
        use the haam mobile app and this website.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Account.</strong> Email address and password when you create
          an account, plus the one-time code we send to verify that email.
        </li>
        <li>
          <strong>Activity in the app.</strong> Votes and other choices you make
          on bills and related content, and profile details you choose to add.
        </li>
        <li>
          <strong>Feedback.</strong> A rating, the message you write, and a
          contact email if you include one.
        </li>
        <li>
          <strong>Technical data.</strong> Basic device and app information
          needed to run the service, keep you signed in, and fix errors.
        </li>
      </ul>
      <p>
        We do not ask you to sell personal information, and we do not use your
        data to sell ads.
      </p>

      <h2>How we use it</h2>
      <ul>
        <li>Create and secure your account.</li>
        <li>Show your votes and the rest of the app.</li>
        <li>Read and reply to feedback.</li>
        <li>Keep the service reliable and protect it from abuse.</li>
      </ul>

      <h2>Sharing</h2>
      <p>
        We share information only with service providers that host the app, send
        verification email, or help us operate haam, and when the law requires
        it. We do not sell your personal information.
      </p>

      <h2>Retention</h2>
      <p>
        We keep account and activity data for as long as your account is open,
        and for a limited time afterward if we need it for security, disputes,
        or legal duties. Feedback is kept long enough to review and act on it.
      </p>

      <h2>Your choices</h2>
      <p>
        You can update account details in the app and you can ask us to delete
        your account. Email the address below and we will process that request.
      </p>

      <h2>Children</h2>
      <p>
        haam is not directed at children under 13, and we do not knowingly
        collect their personal information.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes, we will post the new version on this page and
        update the effective date.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy:{" "}
        <a href={`mailto:${siteConfig.contactEmail}`}>
          {siteConfig.contactEmail}
        </a>
      </p>
    </article>
  );
}
