import { FC } from "react";

interface HeadProps {
  title: string;
  description: string;
  keywords: string;
}

/**
 * Kept so existing pages compile. Page titles, descriptions and social tags now
 * come from each route's `metadata` (see app/layout.tsx and the route layouts),
 * which Next.js puts in <head> on the server. Rendering <title>/<meta> here put
 * duplicate tags in <body>, which search engines ignore or flag.
 */
const Heading: FC<HeadProps> = () => null;

export default Heading;
