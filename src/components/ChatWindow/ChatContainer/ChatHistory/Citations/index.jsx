import { memo, useMemo } from "react";
import { Link } from "@phosphor-icons/react";
import { dedupeChips, buildEmbedDocHref } from "@/utils/citations";
import { embedderSettings } from "@/main";

function resolveHref(chip) {
  if (chip.href) return chip.href;
  if (chip.docId) {
    return buildEmbedDocHref({
      baseApiUrl: embedderSettings.settings.baseApiUrl,
      embedId: embedderSettings.settings.embedId,
      docId: chip.docId,
    });
  }
  return null;
}

function Citations({ sources = [] }) {
  const chips = useMemo(() => dedupeChips(sources), [sources]);
  if (chips.length === 0) return null;

  return (
    <div className="allm-flex allm-flex-wrap allm-gap-1.5 allm-mt-2 allm-ml-[54px] allm-mr-6">
      {chips.map((c, i) => {
        const href = resolveHref(c);
        if (!href) return null;
        return (
          <a
            key={`${href}-${i}`}
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            title={c.label}
            className="allm-inline-flex allm-items-center allm-gap-1 allm-px-2 allm-py-1 allm-rounded-full allm-bg-gray-100 hover:allm-bg-gray-200 allm-text-[11px] allm-text-gray-700 allm-no-underline allm-font-sans allm-max-w-[220px]"
          >
            <Link size={12} weight="bold" />
            <span className="allm-truncate">{c.label}</span>
          </a>
        );
      })}
    </div>
  );
}

export default memo(Citations);
