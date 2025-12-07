"use server";
// 文件相关的服务端动作：与 Supabase 存储与数据库交互
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getFileType, parseStringify } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/actions/user.actions";
// 统一错误记录与抛出
const handleError = (error: unknown, message: string) => {
    console.log(error, message);
    throw error;
};
export const uploadFile = async ({ file, ownerId, accountId, path, }: UploadFileProps) => {
    const admin = createSupabaseAdminClient();
    try {
        // 原始文件名与扩展名
        const originalName = file.name || `file`;
        const ext = getFileType(originalName).extension || "bin";
        // 随机后缀，避免命名冲突
        const rand = Math.random().toString(36).slice(2, 8);
        // 对象存储路径：按账户分区
        const objectPath = `${accountId}/${Date.now()}-${rand}.${ext}`;
        // 上传到 Supabase 存储
        const { error: upErr } = await admin.storage
            .from(process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "files")
            .upload(objectPath, file, { upsert: false, contentType: (file as any).type || undefined });
        if (upErr) throw upErr;
        // 获取公开访问 URL
        const { data: publicUrlData } = admin.storage
            .from(process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "files")
            .getPublicUrl(objectPath);
        // 解析类型与扩展名，插入文件元数据
        const { type, extension } = getFileType(originalName);
        const { error: insErr } = await admin.from("files").insert({
            type,
            name: originalName,
            url: publicUrlData.publicUrl,
            extension,
            size: file.size,
            owner: ownerId,
            account_id: accountId,
            users: [],
            path: objectPath,
        });
        if (insErr) throw insErr;
        // 刷新页面缓存，立即显示新文件
        revalidatePath(path);
        return parseStringify(true);
    } catch (error) {
        handleError(error, "Failed to upload file");
    }
};
// 构建排序条件
const buildSort = (query: any, sort: string) => {
    if (!sort) return query;
    const [sortBy, orderBy] = sort.split("-");
    return query.order(sortBy, { ascending: orderBy === "asc" });
};
// 查询文件列表：支持类型筛选、名称搜索与排序
export const getFiles = async ({ types = [], searchText = "", sort = "$createdAt-desc", limit, }: GetFilesProps) => {
    const supabase = await createSupabaseServerClient();
    try {
        // 当前用户（用于权限过滤）
        const currentUser = await getCurrentUser();
        if (!currentUser) throw new Error("User not found");
        // 基础查询：本人拥有或与我共享
        let q = supabase
            .from("files")
            .select("$id:id,name,type,extension,size,url,bucketFileId:path,users,$createdAt:created_at,$updatedAt:updated_at,owner:users(id,full_name,email,account_id)")
            .or(`owner.eq.${currentUser.$id},users.cs.{${currentUser.email}}`);
        if (types.length > 0) q = q.in("type", types);
        if (searchText) q = q.ilike("name", `%${searchText}%`);
        if (limit) q = q.limit(limit);
        // 应用排序
        q = buildSort(q, sort.replace("$createdAt", "created_at"));
        const { data, error } = await q;
        if (error) throw error;
        // 返回总数与文档列表
        return parseStringify({ total: data?.length || 0, documents: data || [] });
    } catch (error) {
        handleError(error, "Failed to get files");
    }
};
// 重命名文件
export const renameFile = async ({ fileId, name, extension, path, }: RenameFileProps) => {
    const admin = createSupabaseAdminClient();
    try {
        const newName = `${name}.${extension}`;
        const { error } = await admin.from("files").update({ name: newName }).eq("id", fileId);
        if (error) throw error;
        // 刷新页面缓存
        revalidatePath(path);
        return parseStringify(true);
    } catch (error) {
        handleError(error, "Failed to rename file");
    }
};
// 更新共享用户列表
export const updateFileUsers = async ({ fileId, emails, path, }: UpdateFileUsersProps) => {
    const admin = createSupabaseAdminClient();
    try {
        const { error } = await admin.from("files").update({ users: emails }).eq("id", fileId);
        if (error) throw error;
        // 刷新页面缓存
        revalidatePath(path);
        return parseStringify(true);
    } catch (error) {
        handleError(error, "Failed to update file users");
    }
};
// 删除文件：数据库与存储对象
export const deleteFile = async ({ fileId, bucketFileId, path, }: DeleteFileProps) => {
    const admin = createSupabaseAdminClient();
    try {
        // 删除数据库记录
        const { error: delErr } = await admin.from("files").delete().eq("id", fileId);
        if (delErr) throw delErr;
        // 删除对象存储文件
        await admin.storage
            .from(process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "files")
            .remove([bucketFileId]);
        // 刷新页面缓存
        revalidatePath(path);
        return parseStringify({ status: "success" });
    } catch (error) {
        handleError(error, "Failed to delete file");
    }
};
// 统计当前用户总空间使用量与各类型最新时间
export async function getTotalSpaceUsed() {
    try {
        const supabase = await createSupabaseServerClient();
        const currentUser = await getCurrentUser();
        if (!currentUser) throw new Error("User is not authenticated.");
        const { data, error } = await supabase
            .from("files")
            .select("size,type,$updatedAt:updated_at")
            .eq("owner", currentUser.$id);
        if (error) throw error;
        // 初始化各类型空间统计
        const totalSpace = {
            image: { size: 0, latestDate: "" },
            document: { size: 0, latestDate: "" },
            video: { size: 0, latestDate: "" },
            audio: { size: 0, latestDate: "" },
            other: { size: 0, latestDate: "" },
            used: 0,
            all: 2 * 1024 * 1024 * 1024,
        } as any;
        (data || []).forEach((file: any) => {
            const fileType = file.type as FileType;
            totalSpace[fileType].size += file.size;
            totalSpace.used += file.size;
            if (
                !totalSpace[fileType].latestDate ||
                new Date(file.$updatedAt) > new Date(totalSpace[fileType].latestDate)
            ) {
                totalSpace[fileType].latestDate = file.$updatedAt;
            }
        });
        return parseStringify(totalSpace);
    } catch (error) {
        handleError(error, "Error calculating total space used");
    }
}
