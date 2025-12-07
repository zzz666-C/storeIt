import React from "react";
import Image from "next/image";
const Layout = ({ children }: {
    children: React.ReactNode;
}) => {
    return (<div className="flex min-h-screen">
      <section className="hidden w-2/5 items-center justify-center bg-authLeft sb-auth-left text-white p-10 lg:flex xl:w-2/5 ">
        <div className="flex max-h-[800px] max-w-[430px] flex-col justify-center space-y-12">
          <Image src="/assets/icons/logo-full.svg" alt="logo" width={224} height={82} className="h-auto"/>

          <div className="space-y-5 text-white">
            <h1 className="h1">管理你的文件</h1>
            <p className="body-1">
              极致性价比管理你的文件.
            </p>
          </div>
          <Image src="/supabase-logo.svg" alt="Supabase" width={180} height={180} className="transition-all hover:rotate-2 hover:scale-105"/>
        </div>
      </section>

      <section className="flex flex-1 flex-col items-center bg-authRight sb-surface text-white p-4 py-10 lg:justify-center lg:p-10 lg:py-0">
        <div className="mb-16 lg:hidden">
          <Image src="/assets/icons/logo-full-brand.svg" alt="logo" width={224} height={82} className="h-auto w-[200px] lg:w-[250px]"/>
        </div>

        {children}
      </section>
    </div>);
};
export default Layout;
