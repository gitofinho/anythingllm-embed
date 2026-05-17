import { embedderSettings } from "@/main";
import { hljsCss, customCss } from "@/styles/widgetCss";

export default function Head() {
  return (
    <head>
      <style>{hljsCss}</style>
      <style>{customCss}</style>
      <link rel="stylesheet" href={embedderSettings.stylesSrc} />
    </head>
  );
}
