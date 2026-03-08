declare module "next" {
  export interface Metadata {
    title?: string | { default: string; template?: string };
    description?: string;
    metadataBase?: URL;
    alternates?: object;
    openGraph?: object;
    twitter?: object;
    robots?: object;
    icons?: object;
    manifest?: string;
    verification?: object;
    category?: string;
    classification?: string;
    other?: Record<string, unknown>;
  }

  export interface ResolvingMetadata {
    (props: unknown): Promise<Metadata> | Metadata;
  }

  export interface ResolvingViewport {
    (props: unknown): unknown;
  }
}
