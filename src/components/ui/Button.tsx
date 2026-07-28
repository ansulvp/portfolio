import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary";

interface BaseProps {
  children: React.ReactNode;
  className?: string;
  variant?: Variant;
  tone?: "dark" | "light";
}

interface LinkProps extends BaseProps {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  download?: boolean;
  target?: string;
  rel?: string;
  type?: never;
  disabled?: never;
  "aria-label"?: string;
}

interface ActionProps extends BaseProps {
  href?: undefined;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit";
  disabled?: boolean;
  download?: never;
  target?: never;
  rel?: never;
  "aria-label"?: string;
}

type ButtonProps = LinkProps | ActionProps;

const base =
  "inline-flex items-center justify-center gap-2 border px-6 py-3 " +
  "font-sans text-sm font-semibold uppercase tracking-[0.12em] " +
  "transition-colors duration-200 min-h-[44px] cursor-pointer " +
  "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--projector)]";

const styles: Record<Variant, Record<"dark" | "light", string>> = {
  primary: {
    dark: "border-projector bg-projector text-ink hover:bg-transparent hover:text-projector",
    light: "border-ink bg-ink text-screen hover:bg-transparent hover:text-ink",
  },
  secondary: {
    // Full strength fog measures 5.1:1 on ink. fog/60 was 2.6:1, under the 3:1
    // that 1.4.11 asks of the only boundary identifying the control.
    dark: "border-fog bg-transparent text-screen hover:border-projector hover:text-projector",
    light: "border-ink/40 bg-transparent text-ink hover:border-velvet hover:text-velvet",
  },
};

export default function Button(props: ButtonProps) {
  const { children, className, variant = "primary", tone = "dark" } = props;
  const classes = cn(base, styles[variant][tone], className);

  if (props.href !== undefined) {
    const { href, onClick, download, target, rel } = props;
    return (
      <a
        href={href}
        onClick={onClick}
        download={download}
        target={target}
        rel={rel}
        aria-label={props["aria-label"]}
        className={classes}
      >
        {children}
      </a>
    );
  }

  const { onClick, type = "button", disabled } = props;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={props["aria-label"]}
      className={classes}
    >
      {children}
    </button>
  );
}
