import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Instituto Valentim — Painel do professor" },
      {
        name: "description",
        content: "Agenda, presença, evolução dos alunos e lembretes pelo WhatsApp.",
      },
      { property: "og:title", content: "Instituto Valentim — Painel do professor" },
      {
        property: "og:description",
        content: "Agenda, presença, evolução dos alunos e lembretes pelo WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/painel" });
  },
});
