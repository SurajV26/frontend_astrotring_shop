import DOMPurify from "dompurify";
import { useParams } from "react-router-dom";
import { useGetPolicyCategoriesQuery, useGetCategoryPoliciesQuery } from "../../redux/policyApi";
import "./PolicyPage.css";

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function PolicyDate({ date }) {
  if (!date) return null;

  const parsedDate = new Date(date);
  const label = Number.isNaN(parsedDate.getTime()) ? date : dateFormatter.format(parsedDate);

  return (
    <p className="mt-2 text-xs text-stone-500">
      Last Updated: <time dateTime={date}>{label}</time>
    </p>
  );
}

export default function PolicyPage({ slug }) {
  const { policySlug } = useParams();
  const categories = useGetPolicyCategoriesQuery();
  const category = categories.data?.find((item) => item.slug === (slug ?? policySlug));
  const policies = useGetCategoryPoliciesQuery(category?.id, { skip: !category });
  const failed = categories.isError ? categories : policies.isError ? policies : null;

  if (failed) return <div className="min-h-screen bg-white py-16 text-center" role="alert">
    <p>Unable to load this policy.</p>
    <button className="mt-3 underline" onClick={failed.refetch}>Try again</button>
  </div>;
  if (categories.isLoading || (category && !policies.currentData)) {
    return <p className="min-h-screen bg-white py-16 text-center" role="status">Loading policy…</p>;
  }
  if (!category) return <p className="min-h-screen bg-white py-16 text-center">Policy category not found.</p>;

  const entries = policies.currentData;
  const singlePolicy = entries.length === 1 ? entries[0] : null;

  return (
    <section className="min-h-screen bg-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-6 text-center">
          <h1 className="text-2xl font-semibold uppercase text-stone-900">
            {singlePolicy?.name?.trim() || category.name}
          </h1>
          <PolicyDate date={singlePolicy?.date} />
          <div className="mx-auto mt-3 h-px w-16 bg-stone-200" />
        </header>

        {entries.length === 0 && (
          <p className="text-center text-sm text-stone-600">No policies are available in this category yet.</p>
        )}
        <div className="space-y-12">
          {entries.map((policy) => (
            <article key={policy.id}>
              {!singlePolicy && (
                <header className="mb-6 text-center">
                  <h2 className="text-xl font-semibold text-stone-900">{policy.name}</h2>
                  <PolicyDate date={policy.date} />
                </header>
              )}
              <div
                className="policy-content text-sm leading-relaxed text-stone-600"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(policy.description || "", {
                  ALLOWED_TAGS: ["div","span","p","br","hr","strong","b","i","em","u","h1","h2","h3","h4","h5","h6","ul","ol","li","a","blockquote","table","tbody","thead","tr","td","th","sup","sub"],
                  ALLOWED_ATTR: ["href", "colspan", "rowspan"],
                }) }}
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
