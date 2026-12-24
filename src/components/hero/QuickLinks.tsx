import { Github, Linkedin, Mail, FileText } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { profile, socialLink } from "@/data/profile";
import { publicFile } from "@/lib/publicFile";
import "./QuickLinks.css";

type QuickLink = {
  label: string;
  href: string;
  icon: LucideIcon;
  primary?: boolean;
};

/** The email button is called "Contact" in the hero, and "Email" where the heading already says Contact. */
export function QuickLinks({ emailLabel = "Contact" }: { emailLabel?: string }) {
  const github = socialLink("GitHub");
  const linkedin = socialLink("LinkedIn");

  // Resume is the primary action, so it comes first and gets the solid orange style.
  const links: QuickLink[] = [
    profile.cv && { label: "Resume", href: publicFile(profile.cv), icon: FileText, primary: true },
    profile.email && { label: emailLabel, href: `mailto:${profile.email}`, icon: Mail },
    linkedin && { label: "LinkedIn", href: linkedin, icon: Linkedin },
    github && { label: "GitHub", href: github, icon: Github },
  ].filter((link): link is QuickLink => Boolean(link));

  return (
    <div className="homeQuickLinks">
      {links.map(({ label, href, icon: Icon, primary }) => (
        <a
          key={label}
          href={href}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
          rel={href.startsWith("mailto:") ? undefined : "noreferrer"}
          className={primary ? "homeQuickLinkBtn is-primary" : "homeQuickLinkBtn"}
        >
          <Icon size={16} strokeWidth={2} aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </div>
  );
}
