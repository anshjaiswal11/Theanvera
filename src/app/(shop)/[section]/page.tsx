import { notFound } from "next/navigation";
import { Orders } from "../Orders";
import { policies, Policy } from "../Policies";

const views = {
  login: "Sign in", signup: "Create an account", account: "My account",
  tracking: "Order tracking", refund: "Request a refund", staff: "Manage orders",
};

type Props = { params: { section: string }; searchParams: { order?: string; placed?: string } };
export function generateMetadata({ params }: Props) {
  const key = params.section;
  if (Object.hasOwn(policies, key)) return { title: policies[key].title + " | Anvéra Nails", alternates: { canonical: "/" + key } };
  return { title: (views[key as keyof typeof views] || "Shop") + " | Anvéra Nails", robots: { index: false, follow: false } };
}

export default function Section({ params, searchParams }: Props) {
  const key = params.section;
  if (Object.hasOwn(policies, key)) return <Policy section={key} />;
  if (!Object.hasOwn(views, key)) notFound();
  return <Orders view={key as keyof typeof views} selected={searchParams.order || searchParams.placed} placed={key === "tracking" && !!searchParams.placed} />;
}
