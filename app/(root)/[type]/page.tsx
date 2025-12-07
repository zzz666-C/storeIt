import Card from "@/components/Card";
import Sort from "@/components/Sort";
import { getFiles, getTotalSpaceUsed } from "@/lib/actions/file.actions";
import { convertFileSize, getFileTypesParams } from "@/lib/utils";
import React from "react";
const Page = async ({ searchParams, params }: SearchParamProps) => {
    const type = ((await params)?.type as string) || "";
    const searchText = ((await searchParams)?.query as string) || "";
    const sort = ((await searchParams)?.sort as string) || "";
    const types = getFileTypesParams(type) as FileType[];
    const files = await getFiles({ types, searchText, sort });
    return (<>
    <div className="page-container">
      {<section className="w-full">
        
        <h1 className="h1 capitalize">{type}</h1>

        
        <div className="total-size-section">
          
          <p className="body-1">合计：<span className="h5">0 MB</span></p>

          
          <div className="sort-container">
            
            <p className="body-1 hidden text-light-200 sm:block">排序方式：</p>
            
            
            <Sort />
          </div>
        </div>
      </section>}
      {files.total > 0 ? (<>
        <section className="file-list">
          
          {files.documents.map((file: FileDoc) => (<React.Fragment key={file.$id}>
            <Card file={file}/>
            </React.Fragment>))}
        </section></>) : (<>
        <p className="empty-list">暂无文件</p>
        </>)}
    </div>
    </>);
};
export default Page;
