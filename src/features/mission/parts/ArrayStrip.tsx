type Props = { values: (number | string)[]; mark?: number[]; faded?: number[]; onPick?: (i: number) => void };

/** The array as boxes with their indexes. Clickable when onPick is given. */
export default function ArrayStrip({ values, mark = [], faded = [], onPick }: Props) {
  return (
    <div className="overflow-x-auto pb-1">
      <ol className="flex w-max gap-1">
        {values.map((v, i) => {
          const body = (
            <>
              <span className={`flex h-12 w-12 items-center justify-center rounded-lg font-title text-2xl ${mark.includes(i) ? "bg-ember text-white" : "bg-nile text-white"}`}>{v}</span>
              <span className="mt-0.5 block text-center text-[14px]">{i}</span>
            </>
          );
          return <li key={i} className={faded.includes(i) ? "opacity-40" : ""}>{onPick ? <button id={`cell-${i}`} className="block cursor-pointer" aria-label={`Go to index ${i}`} onClick={() => onPick(i)}>{body}</button> : body}</li>;
        })}
      </ol>
    </div>
  );
}
