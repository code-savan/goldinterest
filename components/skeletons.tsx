const BLOCK = "animate-pulse bg-stone motion-reduce:animate-none";
const Status = () => <span role="status" className="sr-only">Loading</span>;

function Grid({ n = 8 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div className={`aspect-[4/5] ${BLOCK}`} />
          <div className={`mt-3 h-4 w-3/4 ${BLOCK}`} />
          <div className={`mt-2 h-4 w-16 ${BLOCK}`} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonHome() {
  return (
    <div>
      <Status />
      <div className={`h-[70svh] ${BLOCK}`} />
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10"><Grid /></div>
    </div>
  );
}

export function SkeletonShop() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-10 sm:px-6 lg:px-10">
      <Status />
      <div className={`h-10 w-64 max-w-full ${BLOCK}`} />
      <div className={`mb-8 mt-4 h-5 w-96 max-w-full ${BLOCK}`} />
      <Grid n={12} />
    </div>
  );
}

export function SkeletonProductDetail() {
  return (
    <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-10">
      <Status />
      <div className={`aspect-[4/5] ${BLOCK}`} />
      <div>
        <div className={`h-9 w-4/5 ${BLOCK}`} />
        <div className={`mt-4 h-6 w-24 ${BLOCK}`} />
        <div className={`mt-10 h-12 w-full ${BLOCK}`} />
        <div className={`mt-4 h-14 w-full ${BLOCK}`} />
      </div>
    </div>
  );
}

function TwoColumn() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-10 sm:px-6">
      <Status />
      <div className={`h-9 w-48 ${BLOCK}`} />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className={`h-96 ${BLOCK}`} />
        <div className={`h-72 ${BLOCK}`} />
      </div>
    </div>
  );
}

export const SkeletonCart = TwoColumn;
export const SkeletonCheckout = TwoColumn;

export function SkeletonAdminTable({ rows = 6 }: { rows?: number }) {
  return (
    <div>
      <Status />
      <div className={`mb-6 h-9 w-56 ${BLOCK}`} />
      <div className="divide-y divide-border border border-border bg-white">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className={`h-14 w-12 shrink-0 ${BLOCK}`} />
            <div className={`h-4 flex-1 ${BLOCK}`} />
            <div className={`h-8 w-16 ${BLOCK}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
