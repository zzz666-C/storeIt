"use client";
// 客户端组件，启用浏览器事件与本地状态
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { cn, convertFileToUrl, getFileType } from "@/lib/utils";
import Image from "next/image";
import Thumbnail from "@/components/Thumbnail";
import { MAX_FILE_SIZE } from "@/constants";
import { useToast } from "@/hooks/use-toast";
import { uploadFile } from "@/lib/actions/file.actions";
import { usePathname } from "next/navigation";
// 组件入参：上传者信息与可选样式
interface Props {
    // 文件拥有者的用户 ID（用于 files.owner 字段）
    ownerId: string;
    // Supabase 账户 ID（用于生成存储路径）
    accountId: string;
    // 可选类名，定制上传按钮样式
    className?: string;
}
// 上传组件：提供拖拽/点击上传与本地预览
const FileUploader = ({ ownerId, accountId, className }: Props) => {
    // 当前路由路径，用于上传后触发缓存刷新
    const path = usePathname();
    // 全局提示，用于错误或状态反馈
    const { toast } = useToast();
    // 正在上传的文件列表（用于预览显示）
    const [files, setFiles] = useState<File[]>([]);
    // 拖拽/选择文件后执行的上传逻辑
    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        // 记录待上传文件，驱动预览列表
        setFiles(acceptedFiles);
        // 并发上传多个文件
        const uploadPromises = acceptedFiles.map(async (file) => {
            // 超出大小限制则提示并移除
            if (file.size > MAX_FILE_SIZE) {
                setFiles((prevFiles) => prevFiles.filter((f) => f.name !== file.name));
                return toast({
                    description: (
                      <p className="body-2 text-white">
                        <span className="font-semibold">{file.name}</span> 文件过大，最大支持 50MB。
                      </p>
                    ),
                    className: "error-toast",
                });
            }
            // 触发服务端上传并在成功后从预览移除
            return uploadFile({ file, ownerId, accountId, path }).then((uploadedFile) => {
                if (uploadedFile) {
                    setFiles((prevFiles) => prevFiles.filter((f) => f.name !== file.name));
                }
            });
        });
        await Promise.all(uploadPromises);
    }, [ownerId, accountId, path]);
    // 绑定拖拽容器与隐藏的文件选择输入
    const { getRootProps, getInputProps } = useDropzone({ onDrop });
    // 从预览列表移除单个文件
    const handleRemoveFile = (e: React.MouseEvent<HTMLImageElement, MouseEvent>, fileName: string) => {
        e.stopPropagation();
        setFiles((prevFiles) => prevFiles.filter((file) => file.name !== fileName));
    };
    return (
      // 容器：承载拖拽区域、上传按钮与预览列表
      <div {...getRootProps()} className="cursor-pointer">
        
      {/* 隐藏的文件选择 input，用于点击上传 */}
      <input {...getInputProps()}/>
        
        
      {/* 上传按钮：点击打开系统文件选择 */}
      <Button type="button" className={cn("uploader-button", className)}>
        
        <Image src="/assets/icons/upload.svg" alt="upload" width={24} height={24}/>{" "}
        <p>上传</p>
      </Button>
        
        
      {/* 预览正在上传的文件列表 */}
      {files.length > 0 && (<ul className="uploader-preview-list">
          
          {/* 列表标题 */}
          <h4 className="h4 text-light-100">正在上传</h4>

          
          {files.map((file, index) => {
                const { type, extension } = getFileType(file.name);
                return (<li key={`${file.name}-${index}`} className="uploader-preview-item">
                
                <div className="flex items-center gap-3">
                  
                  {/* 缩略图：根据文件类型与临时 URL 显示 */}
                  <Thumbnail type={type} extension={extension} url={convertFileToUrl(file)}/>

                  
                  <div className="preview-item-name">
                    
                    {file.name}
                    
                    
                    {/* 进度指示 GIF，占位加载效果 */}
                    <Image src="/assets/icons/file-loader.gif" width={80} height={26} alt="Loader"/>
                  </div>
                </div>

                
                {/* 从预览移除该文件 */}
                <Image src="/assets/icons/remove.svg" width={24} height={24} alt="Remove" onClick={(e) => handleRemoveFile(e, file.name)}/>
              </li>);
            })}
        </ul>)}
    </div>
    );
};
export default FileUploader;
