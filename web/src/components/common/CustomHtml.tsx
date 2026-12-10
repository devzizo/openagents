import * as React from "react";
import * as Setting from "@/lib/setting";

interface CustomHtmlProps {
  html?: string | null;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renders application-supplied HTML. <script> tags inserted through innerHTML are
 * never executed by the browser, so they are re-created here, as the antd
 * Setting.RenderCustomHtml() did.
 */
export function CustomHtml({html, className, style}: CustomHtmlProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    // Tailwind's preflight sets `img { height: auto }`, which overrides a height="30"
    // attribute and lets wide logos render at full size; honour the attribute again.
    container.querySelectorAll<HTMLImageElement>("img[height]").forEach((img) => {
      const height = parseFloat(img.getAttribute("height") || "");
      if (height > 0 && !img.style.height) {
        img.style.height = `${height}px`;
        img.style.width = "auto";
      }
    });
    container.querySelectorAll("script").forEach((oldScript) => {
      const script = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) => script.setAttribute(attr.name, attr.value));
      script.textContent = oldScript.textContent;
      oldScript.parentNode?.replaceChild(script, oldScript);
    });
  }, [html]);

  if (!html) {
    return null;
  }

  return <div ref={containerRef} className={className} style={style} dangerouslySetInnerHTML={{__html: html}} />;
}

/** A `customCss` / `formCss` value, injected as a stylesheet. */
export function CustomStyle({css}: {css?: string | null}) {
  const inner = Setting.getStyleInnerCss(css);
  if (!inner || inner.trim() === "") {
    return null;
  }
  return <style dangerouslySetInnerHTML={{__html: inner}} />;
}
