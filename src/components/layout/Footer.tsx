import { ArrowUp, FileText, Linkedin, Mail } from "lucide-react";
import MarginNote from "@/components/ui/MarginNote";

// TODO: Ansul: replace with real address
const CONTACT_MAILTO = "mailto:ansul.patel@example.com";
const CONTACT_LABEL = "ansul.patel@example.com";
// TODO: Ansul: placeholder profile, swap in the real LinkedIn URL
const LINKEDIN_URL = "https://www.linkedin.com/in/ansulpatel";

const creditLabel =
  "font-sans text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-fog";
const creditLink =
  "inline-flex min-h-[44px] items-center gap-2 font-sans text-base text-screen underline decoration-fog/40 underline-offset-[6px] transition-colors duration-200 hover:text-projector hover:decoration-projector";

/**
 * End credits. Roles in fog small caps, the name or destination underneath,
 * the way a print card lists a crew. Deliberately quiet after the intermission.
 */
export default function Footer() {
  return (
    /*
     * role is stated rather than inferred. A footer only maps to contentinfo
     * when it is not inside main, and the back cover is a leaf of the book,
     * which lives in main. Without this the end credits stop being a landmark.
     */
    <footer
      id="credits"
      role="contentinfo"
      className="relative flex h-full flex-col justify-center bg-ink text-screen"
    >
      <div className="absolute inset-x-0 top-0 sprocket-divider" aria-hidden="true" />

      <div className="mx-auto w-full max-w-6xl px-5 pt-5 pb-6 @@2xl:px-8 @@2xl:pt-6 @@2xl:pb-7 @2xl:px-10">
        <h2 className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.35em] text-fog">
          End credits
        </h2>

        <p className="mt-4 max-w-[65ch] font-serif text-xl leading-snug @xl:mt-5 @xl:text-3xl @2xl:text-4xl">
          Written, produced, and lived by ANSUL PATEL.
        </p>

        <dl className="mt-5 grid gap-2 border-t border-fog/20 pt-4 @xl:mt-8 @xl:grid-cols-3 @xl:gap-8 @xl:pt-7 @2xl:mt-10">
          <div>
            <dt className={creditLabel}>Distribution</dt>
            <dd className="mt-2">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noreferrer noopener"
                className={creditLink}
              >
                <FooterIcon>
                  <Linkedin size={16} strokeWidth={1.75} aria-hidden="true" />
                </FooterIcon>
                LinkedIn
              </a>
            </dd>
          </div>

          <div>
            <dt className={creditLabel}>Correspondence</dt>
            <dd className="mt-2">
              <a href={CONTACT_MAILTO} className={creditLink}>
                <FooterIcon>
                  <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
                </FooterIcon>
                <span className="break-all">{CONTACT_LABEL}</span>
              </a>
            </dd>
          </div>

          <div>
            <dt className={creditLabel}>Press kit</dt>
            <dd className="mt-2">
              <a href="/resume.pdf" className={creditLink}>
                <FooterIcon>
                  <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
                </FooterIcon>
                Resume (PDF)
              </a>
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-col gap-3 border-t border-fog/20 pt-4 @xl:mt-8 @xl:flex-row @xl:items-end @xl:justify-between @xl:gap-5 @xl:pt-7 @2xl:mt-10">
          <div>
            <p className="font-serif text-lg italic leading-snug @xl:text-xl">
              Shot on location in Kennesaw, Georgia.
            </p>
            <p className="mt-2 font-sans text-sm text-fog">
              Copyright MMXXVI, Ansul Patel. Still shooting.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <MarginNote rotate={-4}>no post-credits scene</MarginNote>
            <a
              href="#hero"
              className="inline-flex min-h-[44px] items-center gap-2 font-sans text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-projector transition-colors duration-200 hover:text-screen"
            >
              <ArrowUp size={14} strokeWidth={2} aria-hidden="true" />
              Back to the cover
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/** Keeps the small lucide glyphs on the type baseline instead of floating. */
function FooterIcon({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className="text-projector">
      {children}
    </span>
  );
}
