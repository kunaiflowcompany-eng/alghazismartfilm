import { redirect } from "next/navigation";
import { frostOf } from "@/components/crm/Glass";
import { LoginForm, SignOutBox } from "@/components/crm/LoginForm";
import { currentMember } from "@/lib/crm/db";

export default async function LoginPage() {
  const me = await currentMember();
  if (me && me !== "denied") redirect("/admin");
  return (
    <main className="login">
      <div className="view" aria-hidden>{[1, 3, 5, 6].map((i) => <i key={i} style={frostOf(i)} />)}</div>
      {me === "denied" ? <SignOutBox /> : <LoginForm />}
    </main>
  );
}
