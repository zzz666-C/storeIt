import React from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Search from "@/components/Search";
import FileUploader from "@/components/FileUploader";
import { signOutUser } from "@/lib/actions/user.actions";
// 组件入参：当前登录用户标识
interface HeaderProps {
    // 用户表 ID（作为文件拥有者）
    userId: string;
    // Supabase 账户 ID（用于上传路径）
    accountId: string;
}
// 顶部栏：包含搜索、上传入口与登出按钮
const Header = ({ userId, accountId, }: HeaderProps) => {
    return (<>
      
      
      <header className="header">
        
        
        
        {/* 搜索组件：关键字查询文件并跳转 */}
        <Search />
        
        
        
        <div className="header-wrapper">
          
          
          
          {/* 上传组件：点击/拖拽上传文件 */}
          <FileUploader ownerId={userId} accountId={accountId}/>
          
          
          
          {/* 服务器动作：提交后执行登出并重定向 */}
          <form action={async () => {
            "use server";
            await signOutUser();
        }}>
            
            
            {/* 登出按钮 */}
            <Button type="submit" className="sign-out-button">
              
              <Image src="/assets/icons/logout.svg" alt="logout" width={24} height={24} className="w-6"/>
            </Button>
          </form>
        </div>
      </header>
    </>);
};
export default Header;
