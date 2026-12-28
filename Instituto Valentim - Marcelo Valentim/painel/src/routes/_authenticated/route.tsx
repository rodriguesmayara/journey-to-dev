import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getMyRole } from "@/lib/data";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const role = await getMyRole();
    if (!role) {
      await supabase.auth.signOut();
      throw redirect({ to: "/auth" });
    }
    const isAlunoRoute = location.pathname.startsWith("/aluno");
    if (role === "aluno" && !isAlunoRoute) {
      throw redirect({ to: "/aluno" });
    }
    return { user: data.user, role };
  },
  component: () => <Outlet />,
});
