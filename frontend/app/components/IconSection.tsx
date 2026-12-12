import { Section } from "~/components/Sections";

/** A section row with a leading icon, used across the dashboard. */
export function IconSection({ children, image, iconColor }: { children: React.ReactNode, image: string, iconColor?: string }) {
  return (
    <Section>
      <div className="grid grid-cols-2 gap-4 grid-cols-[50px_1fr]">
        <div>
          {iconColor ? (
            <span
              role="img"
              aria-label="Overview"
              className={`block w-12 h-12 bg-current [mask-position:center] [mask-size:contain] [mask-repeat:no-repeat] ${iconColor}`}
              style={{ maskImage: `url("${image}")` }}
            />
          ) : (
            <img
              src={image}
              alt="Overview"
              className="w-12 h-12 dark:invert"
            />
          )}
        </div>
        {children}
      </div>
    </Section>
  );
}

export default IconSection;