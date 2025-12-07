"use client";
import { Sheet, SheetContent, SheetTitle, SheetTrigger, } from "@/components/ui/sheet";
import Image from "next/image";
import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Separator } from "@radix-ui/react-separator";
import { navItems } from "@/constants";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import FileUploader from "@/components/FileUploader";
import { signOutUser } from "@/lib/actions/user.actions";
// 组件入参：当前用户的基础信息
interface Props {
    // 用户表主键 ID（作为文件拥有者）
    $id: string;
    // Supabase 账户 ID（用于上传路径）
    accountId: string;
    // 用户姓名
    fullName: string;
    // 头像 URL
    avatar: string;
    // 邮箱
    email: string;
}
// 移动端导航：抽屉包含分类导航、上传与登出
const MobileNavigation = ({ $id: ownerId, accountId, fullName, avatar, email, }: Props) => {
    // 抽屉开关状态
    const [open, setOpen] = useState(false);
    // 当前路径，用于高亮激活的导航项
    const pathname = usePathname();
    return (<>
      
      <header className="mobile-header">
        
        
        
        <Image src="/assets/icons/logo-full-brand.svg" alt="logo" width={120} height={52} className="h-auto"/>
        

        
        {/* Radix Sheet：移动端抽屉容器 */}
        <Sheet open={open} onOpenChange={setOpen}>
          
          
          
          {/* 打开抽屉的触发按钮 */}
          <SheetTrigger>
            <Image src="/assets/icons/menu.svg" alt="Search" width={30} height={30}/>
          </SheetTrigger>
          
          
          
          {/* 抽屉内容：用户信息、导航、上传与登出 */}
          <SheetContent className="shad-sheet h-screen px-3">
            
            
            
            <SheetTitle>
              <div className="header-user">
                
                <Image src={avatar} alt="avatar" width={44} height={44} className="header-user-avatar"/>
                
                
                
                <div className="sm:hidden lg:block">
                  <p className="subtitle-2 capitalize">{fullName}</p>
                  <p className="caption">{email}</p>
                </div>
                
              </div>
              
              
              <Separator className="mb-4 bg-light-200/20"/>
              
            </SheetTitle>

            
            {/* 分类导航列表 */}
            <nav className="mobile-nav">
              <ul className="mobile-nav-list">
                
                {/* 遍历导航常量生成链接项 */}
                {navItems.map(({ url, name, icon }) => (<Link key={name} href={url} className="lg:w-full">
                    
                    
                    <li className={cn("mobile-nav-item", pathname === url && "shad-active")}>
                      
                      
                      
                      <Image src={icon} alt={name} width={24} height={24} className={cn("nav-icon", pathname === url && "nav-icon-active")}/>
                      
                      
                      
                      <p>{name}</p>
                      
                    </li>
                  </Link>))}
                
              </ul>
            </nav>

            
            <Separator className="my-5 bg-light-200/20"/>
            

            
            <div className="flex flex-col justify-between gap-5 pb-5">
              
              
              
              {/* 上传入口（移动端） */}
              <FileUploader ownerId={ownerId} accountId={accountId}/>
              
              
              
              {/* 退出登录按钮：调用服务器方法 */}
              <Button type="submit" className="mobile-sign-out-button" onClick={async () => await signOutUser()}>
                
                
                
                <Image src="/assets/icons/logout.svg" alt="logo" width={24} height={24}/>
                
                
                
                <p>退出登录</p>
                
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </header>
    </>);
};
export default MobileNavigation;
