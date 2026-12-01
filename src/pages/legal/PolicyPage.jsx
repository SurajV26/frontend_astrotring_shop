import DOMPurify from "dompurify";
import { useParams } from "react-router-dom";
import { useGetPolicyCategoriesQuery, useGetCategoryPoliciesQuery } from "../../redux/policyApi";

export default function PolicyPage({ slug }) {
  const { policySlug } = useParams();
  const categories = useGetPolicyCategoriesQuery();
  const category = categories.data?.find((item) => item.slug === (slug ?? policySlug));
  const policies = useGetCategoryPoliciesQuery(category?.id, { skip: !category });
  const failed = categories.isError ? categories : policies.isError ? policies : null;

  if (failed) return <div className="py-16 text-center" role="alert">
    <p>Unable to load this policy.</p>
    <button className="mt-3 underline" onClick={failed.refetch}>Try again</button>
  </div>;
  if (categories.isLoading || (category && !policies.currentData)) {
    return <p className="py-16 text-center" role="status">Loading policy…</p>;
  }
  if (!category) return <p className="py-16 text-center">Policy category not found.</p>;

  return <section className="mx-auto max-w-4xl px-5 py-12 text-gray-800">
    <h1 className="mb-6 text-center text-3xl font-semibold">{category.name}</h1>
    {policies.currentData.length === 0 && <p>No policies are available in this category yet.</p>}
    {policies.currentData.map((policy) => (
      <article key={policy.id} className="mb-10">
        {policy.name !== category.name && <h2 className="text-2xl font-semibold">{policy.name}</h2>}
        {policy.date && <p className="my-4 text-center text-sm">Last updated <time dateTime={policy.date}>{policy.date}</time></p>}
        <div className="leading-relaxed [&_p]:my-3 [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-6 [&_a]:underline [&_h3]:font-semibold"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(policy.description || "", {
            ALLOWED_TAGS: ["div","span","p","br","hr","strong","b","i","em","u","h1","h2","h3","h4","h5","h6","ul","ol","li","a","blockquote","table","tbody","thead","tr","td","th","sup","sub"],
            ALLOWED_ATTR: ["href", "colspan", "rowspan"],
          }) }} />
      </article>
    ))}
  </section>;
}
