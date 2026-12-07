import type { Metadata } from "next";
import { Suspense } from "react";
import { Configurator } from "@/components/configurator/Configurator";
import interior from "@/components/ui/interior.module.css";
import { decodeConfig } from "@/lib/options";

export const metadata: Metadata = {
  title: "طراح سه‌بعدی عینک",
  description: "عینک اختصاصی‌ات را سه‌بعدی طراحی کن: فرم فریم، جنس، رنگ و عدسی را انتخاب کن و همان را سفارش بده.",
};

async function ConfiguratorFromParams({ searchParams }: Pick<PageProps<"/configurator">, "searchParams">) {
  return <Configurator initial={decodeConfig(await searchParams)} />;
}

export default function ConfiguratorPage({ searchParams }: PageProps<"/configurator">) {
  return (
    <div className={interior.page}>
      <Suspense fallback={<div className={`${interior.shell} ${interior.placeholder}`} role="status" aria-label="در حال بارگذاری طراح عینک" />}>
        <ConfiguratorFromParams searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
