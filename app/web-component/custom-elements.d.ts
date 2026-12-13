import type { DetailedHTMLProps, HTMLAttributes } from "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "datacommons-line": DetailedHTMLProps<
        HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        header?: string;
        place?: string;
        variables?: string;
        colors?: string;
      };
    }
  }
}
