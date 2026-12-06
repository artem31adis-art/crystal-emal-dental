function casePhoto(caseId: string, stage: 'before' | 'after') {
  return (
    <img
      className="clinical-photo"
      src={new URL(`../assets/${caseId}-${stage}.jpg`, import.meta.url).href}
      width={764}
      height={336}
      alt=""
      loading="lazy"
      draggable={false}
    />
  );
}

export function renderCaseVisualPair(caseId: string) {
  return {
    before: casePhoto(caseId, 'before'),
    after: casePhoto(caseId, 'after'),
  };
}
