// The two halves of a playable stage: the world, and the words beside it.

/** World on top and text below, or side by side on a phone held sideways. */
export const Split = ({ world, children }: { world: React.ReactNode; children: React.ReactNode }) => (
  <div className="flex h-full flex-col short:flex-row">
    <div className="min-h-[240px] flex-1 short:min-h-0 short:min-w-0">{world}</div>
    <div className="max-h-[58%] overflow-y-auto bg-pale short:max-h-none short:w-1/2"><div className="mx-auto max-w-[1240px] px-4 py-4 sm:px-6">{children}</div></div>
  </div>
);
