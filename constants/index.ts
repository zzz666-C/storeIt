export const navItems = [
    {
        name: "仪表盘",
        icon: "/assets/icons/dashboard.svg",
        url: "/",
    },
    {
        name: "文档",
        icon: "/assets/icons/documents.svg",
        url: "/documents",
    },
    {
        name: "图片",
        icon: "/assets/icons/images.svg",
        url: "/images",
    },
    {
        name: "媒体",
        icon: "/assets/icons/video.svg",
        url: "/media",
    },
    {
        name: "其他",
        icon: "/assets/icons/others.svg",
        url: "/others",
    },
];
export const actionsDropdownItems = [
    {
        label: "重命名",
        icon: "/assets/icons/edit.svg",
        value: "rename",
    },
    {
        label: "详情",
        icon: "/assets/icons/info.svg",
        value: "details",
    },
    {
        label: "分享",
        icon: "/assets/icons/share.svg",
        value: "share",
    },
    {
        label: "下载",
        icon: "/assets/icons/download.svg",
        value: "download",
    },
    {
        label: "删除",
        icon: "/assets/icons/delete.svg",
        value: "delete",
    },
];
export const sortTypes = [
    {
        label: "创建时间（最新）",
        value: "$createdAt-desc",
    },
    {
        label: "创建时间（最早）",
        value: "$createdAt-asc",
    },
    {
        label: "名称（A-Z）",
        value: "name-asc",
    },
    {
        label: "名称（Z-A）",
        value: "name-desc",
    },
    {
        label: "大小（最大）",
        value: "size-desc",
    },
    {
        label: "大小（最小）",
        value: "size-asc",
    },
];
export const avatarPlaceholderUrl = "https://img.freepik.com/free-psd/3d-illustration-person-with-sunglasses_23-2149436188.jpg";
export const MAX_FILE_SIZE = 50 * 1024 * 1024;
